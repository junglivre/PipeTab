mod browser;
mod desktop;
mod lang;
mod pulse;
mod server;
mod tray;
mod wpstate;

use anyhow::Result;
use clap::Parser;
use pulse::Pulse;
use std::net::SocketAddr;
use std::sync::Arc;
use tokio::sync::{Mutex, Notify};
use tracing::{info, warn};

#[derive(Parser, Debug)]
#[command(
    name = "pipetab",
    about = "Screen and system audio into a browser tab, for any web call app"
)]
struct Args {
    /// HTTP / WebSocket listen address
    #[arg(long, default_value = "127.0.0.1:17373")]
    listen: String,
    /// Chromium-based browser to open (name or path). Also: PIPETAB_BROWSER
    #[arg(long, env = "PIPETAB_BROWSER")]
    browser: Option<String>,
    /// Do not open a Chromium-based browser
    #[arg(long)]
    no_open: bool,
    /// Do not show a status-notifier tray icon
    #[arg(long)]
    no_tray: bool,
}

#[tokio::main]
async fn main() -> Result<()> {
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "pipetab=info,tower_http=info".into()),
        )
        .init();

    let args = Args::parse();
    // MEET123_BROWSER is the variable from before the rename.
    browser::set_preferred(
        args.browser
            .clone()
            .or_else(|| std::env::var("MEET123_BROWSER").ok()),
    );
    let web_root = server::find_web_root()?;
    info!("serving UI from {}", web_root.display());

    // Older versions of the helper (or a crash) could leave apps pinned to our sinks in
    // WirePlumber, which sends them to the silent sink whenever the helper runs.
    let stale = wpstate::stale_keys();
    if !stale.is_empty() {
        info!(
            "clearing {} saved stream target(s) that point at pipetab sinks",
            stale.len()
        );
        let entries: Vec<_> = stale.into_iter().map(|key| (key, None)).collect();
        wpstate::restore(&entries);
    }

    let mut pulse = Pulse::new();
    if let Err(err) = pulse.ensure_silent_sink().await {
        warn!("could not create silent sink yet: {err}");
    }

    let listen_url = format!("http://{}", args.listen);
    let state = server::AppState {
        pulse: Arc::new(Mutex::new(pulse)),
        listen_url: listen_url.clone(),
        web_root,
        follow: Arc::new(Mutex::new(None)),
    };

    let shutdown = Arc::new(Notify::new());
    let _tray_handle = if !args.no_tray {
        tray::spawn(listen_url.clone(), shutdown.clone()).await
    } else {
        None
    };

    let app = server::router(state.clone());
    let addr: SocketAddr = args.listen.parse()?;
    let listener = tokio::net::TcpListener::bind(addr).await?;
    info!("listening on {listen_url}");
    if let Some(bin) = browser::chosen_browser() {
        info!("browser {bin}");
    }

    if !args.no_open {
        match browser::open_in_chromium(&listen_url) {
            Ok(bin) => info!("opened {bin}"),
            Err(err) => warn!("could not open browser: {err}"),
        }
    }

    let server = axum::serve(listener, app).with_graceful_shutdown({
        let shutdown = shutdown.clone();
        async move {
            // SIGTERM too (logout, `kill`, the `pipetab stop` wrapper), so a helper
            // running in the background still removes its sinks and restores routing.
            let mut sigterm =
                tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate())
                    .expect("install SIGTERM handler");
            tokio::select! {
                _ = tokio::signal::ctrl_c() => {}
                _ = sigterm.recv() => {}
                _ = shutdown.notified() => {}
            }
        }
    });

    server.await?;

    {
        let mut follow = state.follow.lock().await;
        if let Some(handle) = follow.take() {
            handle.abort();
        }
    }
    let mut pulse = state.pulse.lock().await;
    pulse.shutdown().await?;
    info!("cleaned up PipeWire modules");
    Ok(())
}
