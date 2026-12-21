//! Keeps the helper's temporary re-routing from sticking in WirePlumber.
//!
//! WirePlumber remembers the sink of every playback stream that gets moved
//! (`pactl move-sink-input`) and sends that app's later streams there too. It keys this
//! by the first property present among media.role, application.id, application.name,
//! media.name and node.name. Left alone, isolating the relay (a browser stream) would send
//! every later stream of that browser to the silent sink whenever the helper runs.
//!
//! The saved value can only be changed through a live stream with the same key, so after
//! moving streams we open a short silent "decoy" stream with that key and point its target
//! back at whatever was saved before.

use crate::pulse::{pactl_json, OUR_SINK_PREFIX};
use anyhow::{bail, Context, Result};
use serde_json::Value;
use std::collections::HashMap;
use std::fs::File;
use std::path::PathBuf;
use std::process::{Child, Command, Stdio};
use std::time::{Duration, Instant};
use tracing::warn;

/// (property, value) that WirePlumber keys a stream's saved state by.
pub type StateKey = (String, String);

const KEY_PROPS: &[&str] = &[
    "media.role",
    "application.id",
    "application.name",
    "media.name",
    "node.name",
];

/// Keys a decoy can reproduce: pacat always sets application.name and media.name itself,
/// so a key on media.name or node.name cannot be matched.
const DECOY_PROPS: &[&str] = &["media.role", "application.id", "application.name"];

/// The key WirePlumber uses for a stream with these properties.
pub fn key_of(props: &Value) -> Option<StateKey> {
    KEY_PROPS.iter().find_map(|prop| {
        props
            .get(*prop)
            .and_then(Value::as_str)
            .map(|value| (prop.to_string(), value.to_string()))
    })
}

/// The target WirePlumber has saved for this key. Our own sinks are never a real choice,
/// so a target pointing at one of them counts as none.
pub fn saved_target(key: &StateKey) -> Option<String> {
    saved_targets()
        .into_iter()
        .find(|(k, _)| k == key)
        .map(|(_, target)| target)
        .filter(|target| !target.starts_with(OUR_SINK_PREFIX))
}

/// Keys whose saved target points at one of our sinks: left over from an older version of
/// the helper or from a crash.
pub fn stale_keys() -> Vec<StateKey> {
    saved_targets()
        .into_iter()
        .filter(|(_, target)| target.starts_with(OUR_SINK_PREFIX))
        .map(|(key, _)| key)
        .collect()
}

/// Sets the saved target of each key (None: follow the default output).
pub fn restore(entries: &[(StateKey, Option<String>)]) {
    if entries.is_empty() {
        return;
    }
    if let Err(err) = restore_with_decoys(entries) {
        warn!("could not restore saved stream targets: {err}");
    }
}

fn restore_with_decoys(entries: &[(StateKey, Option<String>)]) -> Result<()> {
    let marker_base = std::process::id();
    let mut decoys: Vec<(usize, Child)> = Vec::new();
    for (i, ((prop, value), _)) in entries.iter().enumerate() {
        if !DECOY_PROPS.contains(&prop.as_str()) {
            warn!("cannot restore the saved target for {prop}={value}");
            continue;
        }
        let child = Command::new("pacat")
            .args([
                "--playback",
                "--raw",
                "--format=s16le",
                "--rate=48000",
                "--channels=2",
                "--stream-name=meet123-decoy",
                &format!("--property={prop}={value}"),
                &format!("--property=meet123.decoy={marker_base}.{i}"),
            ])
            .stdin(Stdio::from(File::open("/dev/zero")?))
            .stdout(Stdio::null())
            .stderr(Stdio::null())
            .spawn()
            .context("failed to spawn pacat")?;
        decoys.push((i, child));
    }
    let result = point_decoys(entries, &decoys, marker_base);
    for (_, mut child) in decoys {
        let _ = child.kill();
        let _ = child.wait();
    }
    result
}

fn point_decoys(
    entries: &[(StateKey, Option<String>)],
    decoys: &[(usize, Child)],
    marker_base: u32,
) -> Result<()> {
    if decoys.is_empty() {
        return Ok(());
    }
    // Wait for the decoys to show up; WirePlumber addresses them by PipeWire object id.
    let mut ids: HashMap<usize, String> = HashMap::new();
    let deadline = Instant::now() + Duration::from_millis(1500);
    while ids.len() < decoys.len() {
        if Instant::now() >= deadline {
            bail!(
                "only {} of {} decoy streams appeared",
                ids.len(),
                decoys.len()
            );
        }
        std::thread::sleep(Duration::from_millis(50));
        let inputs = pactl_json(&["list", "sink-inputs"])?;
        for input in inputs.as_array().into_iter().flatten() {
            let props = input.get("properties").unwrap_or(&Value::Null);
            let marker = props.get("meet123.decoy").and_then(Value::as_str);
            let Some(i) = marker
                .and_then(|m| m.strip_prefix(&format!("{marker_base}.")))
                .and_then(|i| i.parse::<usize>().ok())
            else {
                continue;
            };
            if let Some(id) = props.get("object.id").and_then(Value::as_str) {
                ids.insert(i, id.to_string());
            }
        }
    }

    let serials = sink_serials()?;
    for (i, _) in decoys {
        let target = entries[*i]
            .1
            .as_ref()
            .and_then(|name| serials.get(name))
            .map(String::as_str)
            .unwrap_or("-1");
        let out = Command::new("pw-metadata")
            .args([
                "-n",
                "default",
                "--",
                &ids[i],
                "target.object",
                target,
                "Spa:Id",
            ])
            .output()
            .context("failed to run pw-metadata")?;
        if !out.status.success() {
            bail!(
                "pw-metadata failed: {}",
                String::from_utf8_lossy(&out.stderr)
            );
        }
    }
    // Give WirePlumber a moment to store the new value before the decoys go away.
    std::thread::sleep(Duration::from_millis(300));
    Ok(())
}

fn sink_serials() -> Result<HashMap<String, String>> {
    let sinks = pactl_json(&["list", "sinks"])?;
    Ok(sinks
        .as_array()
        .into_iter()
        .flatten()
        .filter_map(|sink| {
            let name = sink.get("name")?.as_str()?.to_string();
            let serial = sink
                .get("properties")?
                .get("object.serial")?
                .as_str()?
                .to_string();
            Some((name, serial))
        })
        .collect())
}

fn state_file() -> Option<PathBuf> {
    let base = std::env::var_os("XDG_STATE_HOME")
        .filter(|dir| !dir.is_empty())
        .map(PathBuf::from)
        .or_else(|| {
            std::env::var_os("HOME").map(|home| PathBuf::from(home).join(".local/state"))
        })?;
    Some(base.join("wireplumber/stream-properties"))
}

/// Saved playback targets (key, sink name) from WirePlumber's state file.
fn saved_targets() -> Vec<(StateKey, String)> {
    let Some(text) = state_file().and_then(|path| std::fs::read_to_string(path).ok()) else {
        return Vec::new();
    };
    text.lines().filter_map(parse_target_line).collect()
}

fn parse_target_line(line: &str) -> Option<(StateKey, String)> {
    // Escaped keys never contain a literal '=', so the first one ends the key.
    let (key, json) = line.split_once('=')?;
    let (prop, value) = key.strip_prefix("Output/Audio:")?.split_once(':')?;
    let target = serde_json::from_str::<Value>(json)
        .ok()?
        .get("target")?
        .as_str()?
        .to_string();
    Some(((unescape(prop), unescape(value)), target))
}

/// Reverses WirePlumber's key escaping (\s space, \e '=', \o '[', \c ']', \\ backslash).
fn unescape(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    let mut chars = text.chars();
    while let Some(c) = chars.next() {
        if c != '\\' {
            out.push(c);
            continue;
        }
        match chars.next() {
            Some('s') => out.push(' '),
            Some('e') => out.push('='),
            Some('o') => out.push('['),
            Some('c') => out.push(']'),
            Some(other) => out.push(other),
            None => out.push('\\'),
        }
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_state_lines() {
        let line = r#"Output/Audio:application.name:ALSA\splug-in\s\opython3\c={"volume":1.0, "mute":false, "target":"meet123_capture"}"#;
        assert_eq!(
            parse_target_line(line),
            Some((
                (
                    "application.name".to_string(),
                    "ALSA plug-in [python3]".to_string()
                ),
                "meet123_capture".to_string()
            ))
        );
        assert_eq!(
            parse_target_line(r#"Output/Audio:media.role:music={"volume":1.0}"#),
            None
        );
        assert_eq!(
            parse_target_line(r#"Input/Audio:application.name:x={"target":"a"}"#),
            None
        );
    }

    #[test]
    fn picks_the_first_key_property() {
        let props = serde_json::json!({
            "application.name": "spotify",
            "media.role": "music",
            "media.name": "Spotify"
        });
        assert_eq!(
            key_of(&props),
            Some(("media.role".to_string(), "music".to_string()))
        );
        let props = serde_json::json!({ "application.name": "Vivaldi", "media.name": "Playback" });
        assert_eq!(
            key_of(&props),
            Some(("application.name".to_string(), "Vivaldi".to_string()))
        );
    }
}
