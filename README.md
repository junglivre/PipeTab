# PipeTab

On Linux, browser call apps (Google Meet, Microsoft Teams, VDO.Ninja and others) can share a browser tab with its audio, but sharing a whole screen or window together with system audio usually does not work. **PipeTab** fills that gap with a local relay.

It captures a monitor or window into a dedicated Chromium tab and plays the audio your computer is already playing inside that tab. You then share that tab in the call app with tab audio turned on. Capture uses your session's xdg-desktop-portal (niri, KDE Plasma, GNOME and other portals each supply their own picker). Audio uses PipeWire or PulseAudio. It needs no root, and the helper does not write compositor config such as niri `config.kdl` or KDE `kwinrc`.

The call app still re-encodes the stream. You can capture at 1440p and 60–120 fps; remote viewers usually get something closer to 1080p and 15–30 fps. Do not capture the same screen that shows the relay tab, or you get a hall of mirrors. With two monitors, put the relay on screen A and capture screen B.

PipeTab is a fork of [NailFec/Meet-123](https://github.com/NailFec/Meet-123). See [What this fork changes](#what-this-fork-changes).

## Requirements

- Linux (Wayland preferred; X11 can still capture through Chrome)
- A Chromium-based browser: Chrome, Chromium, Microsoft Edge, Vivaldi or Brave
- PipeWire (typical) or PulseAudio, with `pactl` and `parec` (often in `libpulse` / `pulseaudio-utils`)
- A working screen-share portal: `xdg-desktop-portal-kde` on KDE, `xdg-desktop-portal-gnome` on niri and GNOME
- To build: Node.js (npm) and a Rust toolchain (`cargo`, `rustc`)

## Usage

### First build

From the repository root:

```bash
make run
```

This installs the web dependencies, builds the static page, compiles the helper and starts it. The helper creates a silent sink named `PipeTabSilent`, may show a tray icon (optional), and opens a Chromium-based browser on `http://127.0.0.1:17373`.

### Later runs

After a successful build you do not need `make run` again:

```bash
./helper/target/release/pipetab
```

Rebuild with `make run` (or `make web` / `make helper`) only after changing the code. Keep the helper running while you share; stopping it stops the system audio in the tab.

### Share in a call app

1. Put the relay tab on a screen you will not share.
2. Choose a quality preset, then **Capture screen / window**. In the desktop picker, select the other monitor or a window.
3. **Start injecting system audio**. The default source is whatever you are hearing. Options:
   - **Share only some apps**: capture just the ticked apps.
   - **Exclude some apps**: share everything except the ticked apps (for example, keep Discord out). The choice is remembered and also covers streams those apps open later.
   - **Exclude the browser itself**: a fallback if isolating the relay stream fails.
   - **Injected volume**: 0–200% of what the call receives, without changing what you hear.
4. In the call app, share **a tab**, pick the relay tab and turn on tab audio. In Meet: Present now → A tab → “Also share tab audio”.
5. If the app has a motion/video option (Meet: “Optimize for video and motion”), turn it on.

To avoid hearing the relay twice on your own speakers, mute the relay **tab** in the browser (right-click the tab → mute). The call still receives the audio. Do not mute the whole browser in the system mixer: PipeWire remembers that mute for the app and the browser stays silent afterwards.

**Present layout** (button or `F`) hides the panel so the video fills the tab, without going full screen, so you can still switch tabs or move the window. **Full screen** does the same plus browser full screen; leaving full screen keeps the layout. Press `F` again to bring the settings back.

**Clean** (next to the language selector) hides the hints, tips and sharing steps and leaves only the controls. It is remembered.

Switching away from the relay tab once the call app is sharing it is fine. On niri, invisible windows only get about 1 Hz frame callbacks, so the shared video gets very choppy. KDE is usually smoother on another virtual desktop because the overview still wants thumbnails; do not minimize the window.

If the video is choppy on niri:

- It may not happen at all; try the normal way first.
- Keep at least 1 px of the browser page visible on a screen.
- Let PipeTab open the browser: it passes flags that stop background throttling.
- Use another browser, opened by PipeTab.

### Helper flags

```bash
./helper/target/release/pipetab --listen 127.0.0.1:17373
./helper/target/release/pipetab --browser vivaldi
./helper/target/release/pipetab --no-open
./helper/target/release/pipetab --no-tray
```

`--browser` also reads `PIPETAB_BROWSER` (the old `MEET123_BROWSER` still works). If unset, the helper prefers Chrome/Chromium, then Vivaldi, then Brave, then Edge (not Chrome Unstable).

### Desktop notes

Optional tips, not extra dependencies:

- **Any desktop:** use the system screen/window dialog that the browser opens.
- **niri:** keep the relay window on a live output (the unused monitor). Off-screen workspaces refresh at about 1 Hz. You can pick Dynamic Cast Target and change the source with niri binds; `block-out-from "screencast"` can hide call or password windows. PipeTab never edits `config.kdl`.
- **KDE Plasma:** another virtual desktop is usually fine; minimized windows often stutter. Use the portal-kde picker. PipeTab never edits `kwinrc`.

## What this fork changes

Compared with Meet-123:

- New name and generic wording: it is not tied to Google Meet.
- Interface in English, Português (Brasil), Español, Русский and 中文, with a language selector. The first visit follows the browser language; the helper's tips and tray menu follow the page and the system language.
- **Exclude some apps** from the shared audio.
- **Injected volume** control.
- **Present layout** no longer depends on full screen, plus a separate **Full screen** button.
- **Clean** mode.
- Fix: moving streams no longer sticks in WirePlumber. Before, the browser could stay routed to the silent sink, or muted, even after closing the helper. On start, PipeTab clears targets left behind by older versions.
- Fix: the relay stream is tracked by its own stream instead of by browser name, and it goes to the silent sink in every mode, so the audio is no longer heard twice.

Settings saved by Meet-123 (language, excluded apps, volume) are read on the first run.

## Development

Layout:

- [`web/`](web/): SvelteKit static relay page
- [`helper/`](helper/): user-session helper (PipeWire/Pulse capture, WebSocket PCM, tray, browser launch)

Frontend and helper together:

```bash
# terminal 1
cd helper && cargo run -- --no-open

# terminal 2
cd web && npm run dev
```

Vite proxies `/api` and `/ws` to `127.0.0.1:17373`. Check the page with `cd web && npm run check`, and the helper with `cd helper && cargo test`.

The changes in this fork were written with AI assistance (Claude Code).

## License

GNU General Public License v3.0 (GPLv3). See [LICENSE](LICENSE) for the full text.

```
Copyright (C) 2026 NailFec
Modifications Copyright (C) 2026 junglivre

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.
```
