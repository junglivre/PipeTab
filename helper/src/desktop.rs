use crate::lang::Lang;

pub fn desktop_name() -> String {
    std::env::var("XDG_CURRENT_DESKTOP").unwrap_or_default()
}

pub fn session_type() -> String {
    std::env::var("XDG_SESSION_TYPE").unwrap_or_default()
}

pub fn tips(desktop: &str, lang: Lang) -> Vec<String> {
    let mut tips: Vec<String> = vec![
        lang.pick(
            "Dual monitors: put the relay page full screen on the screen you are not sharing, and capture the other screen or a window, so this page does not end up in the capture.",
            "双屏：中转页放在不共享的那块屏并全屏，捕获另一块屏或窗口，避免把本页采进去。",
        )
        .into(),
        lang.pick(
            "Meet → Present now → A tab → turn on “Also share tab audio”. Do not pick a whole screen or window to carry system audio.",
            "Meet → 立即展示 → 一个标签页 → 勾选共享标签页音频。不要选整屏/窗口来带系统音频。",
        )
        .into(),
        lang.pick(
            "Turn on “Optimize for video and motion” in Meet. Meet re-encodes the stream, so viewers usually will not get the 120 fps you set.",
            "Meet 里打开「优化动态视频」。对端会再编码，通常到不了你设的 120fps。",
        )
        .into(),
        lang.pick(
            "The screen picker comes from your desktop's xdg-desktop-portal; this program is not tied to niri or KWin.",
            "画面选择器由当前桌面的 xdg-desktop-portal 提供，本程序不绑定 niri 或 KWin。",
        )
        .into(),
    ];
    let desktop = desktop.to_ascii_lowercase();
    if desktop.contains("niri") {
        tips.push(
            lang.pick(
                "niri: the relay window must sit on an output that is being displayed. On a hidden workspace or outside the viewport, niri refreshes it at about 1 Hz and Meet gets very choppy. It can sit unfocused on another monitor, just do not hide it in the background.",
                "niri：中转窗口必须落在一块「正在显示」的输出上。划到看不见的 workspace / 视口外时，niri 大约只给 1Hz 刷新，Meet 会非常卡。可以放在另一块显示器上不聚焦，但不要藏进后台。",
            )
            .into(),
        );
        tips.push(
            lang.pick(
                "niri (optional): pick Dynamic Cast Target when capturing, then switch window/monitor with niri binds. This program never edits config.kdl.",
                "niri 可选：捕获时选 Dynamic Cast Target，再用 niri 快捷键切换窗口/显示器。本程序不会改 config.kdl。",
            )
            .into(),
        );
        tips.push(
            lang.pick(
                "niri (optional): a window-rule with block-out-from \"screencast\" can hide Meet or password windows.",
                "niri 可选：window-rule 使用 block-out-from \"screencast\" 可挡住 Meet/密码窗口。",
            )
            .into(),
        );
    }
    if desktop.contains("kde") || desktop.contains("plasma") {
        tips.push(
            lang.pick(
                "KDE: switching virtual desktops is usually smoother than hiding a window on niri (the overview still wants thumbnails). Do not minimize the relay window; Chrome may also drop frames when it is fully covered.",
                "KDE：换虚拟桌面通常比 niri 藏窗口更顺（概览还要缩略图）。不要最小化中转窗口；被完全挡住时 Chrome 也可能掉帧。",
            )
            .into(),
        );
        tips.push(
            lang.pick(
                "KDE: the system screen/window dialog is enough; it needs xdg-desktop-portal-kde. This program never edits kwinrc.",
                "KDE：用系统自带的屏幕/窗口对话框即可，需要 xdg-desktop-portal-kde。本程序不会改 kwinrc。",
            )
            .into(),
        );
    }
    if desktop.contains("gnome") && !desktop.contains("niri") {
        tips.push(
            lang.pick(
                "GNOME: choose a monitor or window in the system screen-sharing dialog.",
                "GNOME：在系统屏幕共享对话框里选择显示器或窗口。",
            )
            .into(),
        );
    }
    if session_type().eq_ignore_ascii_case("wayland") {
        tips.push(
            lang.pick(
                "Wayland: if the browser only offers tabs and no whole screen, make sure Chrome runs on Wayland (Ozone) and the portal backend is running.",
                "Wayland：若浏览器只能看到标签页、看不到整屏，确认 Chrome 走 Wayland（Ozone）且 portal 后端在跑。",
            )
            .into(),
        );
    }
    tips
}
