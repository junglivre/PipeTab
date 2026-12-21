use crate::lang::{Lang, Tr};

pub fn desktop_name() -> String {
    std::env::var("XDG_CURRENT_DESKTOP").unwrap_or_default()
}

pub fn session_type() -> String {
    std::env::var("XDG_SESSION_TYPE").unwrap_or_default()
}

const DUAL_SCREEN: Tr = Tr {
    en: "Dual monitors: put the relay page full screen on the screen you are not sharing, and capture the other screen or a window, so this page does not end up in the capture.",
    pt: "Dois monitores: deixe a página do relay em tela cheia na tela que você não vai compartilhar e capture a outra tela ou uma janela, para esta página não entrar na captura.",
    es: "Dos monitores: pon la página del relay a pantalla completa en la pantalla que no vas a compartir y captura la otra pantalla o una ventana, para que esta página no salga en la captura.",
    ru: "Два монитора: разверните страницу ретранслятора на весь экран на мониторе, который вы не показываете, и захватывайте другой монитор или окно, чтобы эта страница не попала в захват.",
    zh: "双屏：中转页放在不共享的那块屏并全屏，捕获另一块屏或窗口，避免把本页采进去。",
};

const SHARE_TAB: Tr = Tr {
    en: "In your call app, share a tab, pick this one and turn on tab audio (Meet: Present now → A tab). Sharing a whole screen or window does not carry system audio.",
    pt: "No app de chamada, compartilhe uma guia, escolha esta e ative o áudio da guia (Meet: Apresentar agora → Uma guia). Compartilhar a tela ou uma janela inteira não leva o áudio do sistema.",
    es: "En la app de llamadas, comparte una pestaña, elige esta y activa el audio de la pestaña (Meet: Presentar ahora → Una pestaña). Compartir una pantalla o ventana completa no lleva el audio del sistema.",
    ru: "В приложении для звонков начните показ вкладки, выберите эту и включите звук вкладки. Показ всего экрана или окна не передаёт системный звук.",
    zh: "在通话应用里共享标签页，选这个标签页并勾选标签页音频（Meet：立即展示 → 一个标签页）。共享整屏/窗口带不了系统音频。",
};

const MOTION: Tr = Tr {
    en: "If the app has a motion or video option (Meet: “Optimize for video and motion”), turn it on. The app re-encodes the stream, so viewers usually will not get the 120 fps you set.",
    pt: "Se o app tiver uma opção de movimento ou vídeo (Meet: “Otimizar para vídeo e movimento”), ative-a. O app recodifica o stream, então quem assiste normalmente não recebe os 120 fps que você definiu.",
    es: "Si la app tiene una opción de movimiento o vídeo (Meet: «Optimizar para vídeo y movimiento»), actívala. La app vuelve a codificar el flujo, así que normalmente quien lo ve no recibe los 120 fps que pusiste.",
    ru: "Если в приложении есть режим для движения или видео (в Meet — оптимизация для видео), включите его. Приложение перекодирует поток, поэтому зрители обычно не получат выставленные 120 к/с.",
    zh: "如果应用有动态/视频优化选项（Meet：「优化动态视频」），请打开。应用会再编码，对端通常到不了你设的 120fps。",
};

const PORTAL: Tr = Tr {
    en: "The screen picker comes from your desktop's xdg-desktop-portal; this program is not tied to niri or KWin.",
    pt: "O seletor de tela vem do xdg-desktop-portal do seu desktop; este programa não depende do niri nem do KWin.",
    es: "El selector de pantalla lo da el xdg-desktop-portal de tu escritorio; este programa no depende de niri ni de KWin.",
    ru: "Окно выбора экрана предоставляет xdg-desktop-portal вашего окружения; программа не привязана к niri или KWin.",
    zh: "画面选择器由当前桌面的 xdg-desktop-portal 提供，本程序不绑定 niri 或 KWin。",
};

const NIRI_OUTPUT: Tr = Tr {
    en: "niri: the relay window must sit on an output that is being displayed. On a hidden workspace or outside the viewport, niri refreshes it at about 1 Hz and the shared video gets very choppy. It can sit unfocused on another monitor, just do not hide it in the background.",
    pt: "niri: a janela do relay precisa ficar numa saída que esteja sendo exibida. Num workspace oculto ou fora da área visível, o niri a atualiza a cerca de 1 Hz e o vídeo compartilhado fica muito travado. Ela pode ficar sem foco em outro monitor, só não a esconda em segundo plano.",
    es: "niri: la ventana del relay tiene que estar en una salida que se esté mostrando. En un espacio de trabajo oculto o fuera de la vista, niri la actualiza a unos 1 Hz y el vídeo compartido va muy a saltos. Puede estar sin foco en otro monitor, pero no la escondas en segundo plano.",
    ru: "niri: окно ретранслятора должно находиться на выходе, который сейчас отображается. На скрытом рабочем пространстве или за пределами видимой области niri обновляет его примерно раз в секунду, и показываемое видео сильно дёргается. Окно может быть без фокуса на другом мониторе, только не прячьте его в фон.",
    zh: "niri：中转窗口必须落在一块「正在显示」的输出上。划到看不见的 workspace / 视口外时，niri 大约只给 1Hz 刷新，共享画面会非常卡。可以放在另一块显示器上不聚焦，但不要藏进后台。",
};

const NIRI_DYNAMIC: Tr = Tr {
    en: "niri (optional): pick Dynamic Cast Target when capturing, then switch window/monitor with niri binds. This program never edits config.kdl.",
    pt: "niri (opcional): escolha Dynamic Cast Target ao capturar e troque de janela/monitor com os atalhos do niri. Este programa nunca edita o config.kdl.",
    es: "niri (opcional): elige Dynamic Cast Target al capturar y cambia de ventana/monitor con los atajos de niri. Este programa nunca edita config.kdl.",
    ru: "niri (необязательно): при захвате выберите Dynamic Cast Target и переключайте окно/монитор горячими клавишами niri. Программа никогда не меняет config.kdl.",
    zh: "niri 可选：捕获时选 Dynamic Cast Target，再用 niri 快捷键切换窗口/显示器。本程序不会改 config.kdl。",
};

const NIRI_BLOCK_OUT: Tr = Tr {
    en: "niri (optional): a window-rule with block-out-from \"screencast\" can hide call or password windows.",
    pt: "niri (opcional): uma window-rule com block-out-from \"screencast\" pode esconder janelas de chamada ou de senha.",
    es: "niri (opcional): una window-rule con block-out-from \"screencast\" puede ocultar ventanas de llamadas o de contraseñas.",
    ru: "niri (необязательно): window-rule с block-out-from \"screencast\" может скрыть окна звонков или паролей.",
    zh: "niri 可选：window-rule 使用 block-out-from \"screencast\" 可挡住通话/密码窗口。",
};

const KDE_DESKTOPS: Tr = Tr {
    en: "KDE: switching virtual desktops is usually smoother than hiding a window on niri (the overview still wants thumbnails). Do not minimize the relay window; Chrome may also drop frames when it is fully covered.",
    pt: "KDE: trocar de área de trabalho virtual costuma ser mais fluido do que esconder uma janela no niri (a visão geral ainda pede miniaturas). Não minimize a janela do relay; o Chrome também pode perder quadros quando ela está totalmente coberta.",
    es: "KDE: cambiar de escritorio virtual suele ir más fluido que ocultar una ventana en niri (la vista general sigue pidiendo miniaturas). No minimices la ventana del relay; Chrome también puede perder fotogramas cuando está totalmente tapada.",
    ru: "KDE: переключение виртуальных рабочих столов обычно плавнее, чем скрытие окна в niri (обзору всё равно нужны миниатюры). Не сворачивайте окно ретранслятора; Chrome также может терять кадры, когда оно полностью перекрыто.",
    zh: "KDE：换虚拟桌面通常比 niri 藏窗口更顺（概览还要缩略图）。不要最小化中转窗口；被完全挡住时 Chrome 也可能掉帧。",
};

const KDE_DIALOG: Tr = Tr {
    en: "KDE: the system screen/window dialog is enough; it needs xdg-desktop-portal-kde. This program never edits kwinrc.",
    pt: "KDE: o diálogo de tela/janela do sistema basta; ele precisa do xdg-desktop-portal-kde. Este programa nunca edita o kwinrc.",
    es: "KDE: basta con el diálogo de pantalla/ventana del sistema; necesita xdg-desktop-portal-kde. Este programa nunca edita kwinrc.",
    ru: "KDE: достаточно системного диалога выбора экрана/окна; нужен xdg-desktop-portal-kde. Программа никогда не меняет kwinrc.",
    zh: "KDE：用系统自带的屏幕/窗口对话框即可，需要 xdg-desktop-portal-kde。本程序不会改 kwinrc。",
};

const GNOME_DIALOG: Tr = Tr {
    en: "GNOME: choose a monitor or window in the system screen-sharing dialog.",
    pt: "GNOME: escolha um monitor ou janela no diálogo de compartilhamento de tela do sistema.",
    es: "GNOME: elige un monitor o una ventana en el diálogo de compartir pantalla del sistema.",
    ru: "GNOME: выберите монитор или окно в системном диалоге демонстрации экрана.",
    zh: "GNOME：在系统屏幕共享对话框里选择显示器或窗口。",
};

const WAYLAND: Tr = Tr {
    en: "Wayland: if the browser only offers tabs and no whole screen, make sure Chrome runs on Wayland (Ozone) and the portal backend is running.",
    pt: "Wayland: se o navegador só oferecer guias e não a tela inteira, confira se o Chrome roda em Wayland (Ozone) e se o backend do portal está rodando.",
    es: "Wayland: si el navegador solo ofrece pestañas y no la pantalla completa, comprueba que Chrome se ejecuta en Wayland (Ozone) y que el backend del portal está en marcha.",
    ru: "Wayland: если браузер предлагает только вкладки, а не весь экран, убедитесь, что Chrome работает на Wayland (Ozone) и бэкенд портала запущен.",
    zh: "Wayland：若浏览器只能看到标签页、看不到整屏，确认 Chrome 走 Wayland（Ozone）且 portal 后端在跑。",
};

pub fn tips(desktop: &str, lang: Lang) -> Vec<String> {
    let mut tips: Vec<&Tr> = vec![&DUAL_SCREEN, &SHARE_TAB, &MOTION, &PORTAL];
    let desktop = desktop.to_ascii_lowercase();
    if desktop.contains("niri") {
        tips.extend([&NIRI_OUTPUT, &NIRI_DYNAMIC, &NIRI_BLOCK_OUT]);
    }
    if desktop.contains("kde") || desktop.contains("plasma") {
        tips.extend([&KDE_DESKTOPS, &KDE_DIALOG]);
    }
    if desktop.contains("gnome") && !desktop.contains("niri") {
        tips.push(&GNOME_DIALOG);
    }
    if session_type().eq_ignore_ascii_case("wayland") {
        tips.push(&WAYLAND);
    }
    tips.into_iter()
        .map(|tr| lang.pick(tr).to_string())
        .collect()
}

#[cfg(test)]
mod tests {
    use super::tips;
    use crate::lang::Lang;

    #[test]
    fn every_language_has_every_tip() {
        for desktop in ["KDE", "niri", "GNOME", ""] {
            let en = tips(desktop, Lang::En);
            for lang in [Lang::Pt, Lang::Es, Lang::Ru, Lang::Zh] {
                let translated = tips(desktop, lang);
                assert_eq!(translated.len(), en.len());
                for (a, b) in en.iter().zip(&translated) {
                    assert!(!b.trim().is_empty());
                    assert_ne!(a, b, "{lang:?} tip left in English");
                }
            }
        }
    }
}
