import { loadSetting, saveSetting } from './settings';

export type Locale = 'en' | 'pt' | 'es' | 'ru' | 'zh';

export const LOCALES: { id: Locale; label: string; htmlLang: string }[] = [
	{ id: 'en', label: 'English', htmlLang: 'en' },
	{ id: 'pt', label: 'Português (BR)', htmlLang: 'pt-BR' },
	{ id: 'es', label: 'Español', htmlLang: 'es-ES' },
	{ id: 'ru', label: 'Русский', htmlLang: 'ru-RU' },
	{ id: 'zh', label: '中文', htmlLang: 'zh-CN' }
];

const zh = {
	'app.title': 'PipeTab',
	'app.tagline': '把屏幕和系统音频送进一个标签页，在任何网页通话应用里共享',
	'app.language': '语言',
	'app.clean': '简洁',

	'stage.empty': '先捕获一块<strong>不会放这个标签页</strong>的屏幕或窗口。',
	'stage.emptyHint': '然后在通话应用（Meet、Teams、VDO.Ninja…）里共享本标签页，并勾选标签页音频。',
	'stage.presentHint': '按 F 回到设置',
	'stage.hiddenWarn':
		'窗口当前不可见。niri 对看不见的窗口大约 1fps；请放到另一块仍在显示的屏幕上，不要藏进后台 workspace。',

	'video.title': '1. 画面',
	'video.preset': '质量预设',
	'video.custom': '自定义',
	'video.width': '宽',
	'video.height': '高',
	'video.fit': '画面适配',
	'video.fitContain': '完整显示',
	'video.fitCover': '铺满裁切',
	'video.capture': '捕获屏幕 / 窗口',
	'video.stop': '停止画面',
	'video.actual': '实际 {width}×{height} @ {fps}fps',

	'audio.title': '2. 电脑音频',
	'audio.helperDown': '助手未连接：{error}。请先运行 ',
	'audio.helperDownEnd': '。',
	'audio.helperInfo': '桌面 {desktop} · 会话 {session} · 静音槽 {sink}',
	'audio.unknown': '未知',
	'audio.sinkReady': '已就绪',
	'audio.sinkNotReady': '未就绪',
	'audio.source': '监听源（默认＝你正在听的输出）',
	'audio.sourceShort': '监听源',
	'audio.defaultSuffix': '（默认）',
	'audio.appsSummary': '只共享某些应用（可选）',
	'audio.appsHint': '勾选后只采集这些应用，并临时把它们改到中转用虚拟槽。',
	'audio.browserTag': '浏览器',
	'audio.noApps': '当前没有可列出的播放流。',
	'audio.excludeSummary': '排除某些应用（可选）',
	'audio.excludeHint':
		'勾选的应用照常在本机播放，但不会进入共享；同一应用之后新开的音频流也会被排除。其余声音照常共享。选择会被记住。',
	'audio.excludeIgnored': '“只共享某些应用”里有勾选时，这里的排除不生效。',
	'audio.notPlaying': '未在播放',
	'audio.excludeBrowser': '排除浏览器自身（隔离失败时的回授兜底）',
	'audio.excludeBrowserShort': '排除浏览器自身',
	'audio.start': '开始注入系统音频',
	'audio.stop': '停止音频',
	'audio.refresh': '刷新设备',
	'audio.volume': '注入音量',
	'audio.volumeReset': '恢复 100%',
	'audio.volumeHint': '只改变送进通话的音量，你本机听到的不变。超过 100% 时，大声的部分可能失真。',
	'audio.output': '播放出口：{label}',
	'audio.level': ' · 电平 {level}%',
	'audio.modeIsolated': '已隔离中转流（本机听感不变）',
	'audio.modeExcludeBrowser': '排除浏览器（本机可能多一点延迟）',
	'audio.modeApps': '指定应用',
	'audio.modeExcludeApps': '排除指定应用（其余照常共享）',
	'audio.modeExcludeAppsBrowser': '排除指定应用和浏览器',
	'audio.errorIsolate': '无法隔离中转音频流',
	'audio.errorSocket': '无法连接音频助手 WebSocket',

	'share.title': '3. 在通话应用里共享',
	'share.step1':
		'把本标签页放到<strong>另一块仍在显示的屏幕</strong>上全屏（不要放进 niri 看不见的 workspace）。',
	'share.step2':
		'在通话应用里共享<strong>一个标签页</strong>，选这个标签页并勾选标签页音频（Meet：立即展示 → 一个标签页）。',
	'share.step3': '如果应用有动态/视频优化选项（Meet：「优化动态视频」），请打开，不要用优化文字。',
	'share.present': '演示布局',
	'share.fullscreen': '全屏演示',
	'share.presentNote':
		'两者都让画面铺满本标签页。按 F 回到这里；退出全屏不会退出演示布局，可以切换标签页。',

	'tips.title': '提示',
	'tips.dualScreen': '双屏：中转页在 A 屏全屏，捕获 B 屏，避免把本页采进去。',
	'tips.reencode': '通话应用会再编码，对端通常到不了你设的 120fps；源越清晰，下行越不容易糊。'
};

export type MessageKey = keyof typeof zh;

const en: Record<MessageKey, string> = {
	'app.title': 'PipeTab',
	'app.tagline': 'Screen and system audio into a tab, ready to share in any web call app',
	'app.language': 'Language',
	'app.clean': 'Clean',

	'stage.empty':
		'Start by capturing a screen or window that <strong>is not showing this tab</strong>.',
	'stage.emptyHint':
		'Then share this tab in your call app (Meet, Teams, VDO.Ninja…) with tab audio turned on.',
	'stage.presentHint': 'Press F to return to the settings',
	'stage.hiddenWarn':
		'This window is not visible right now. niri refreshes hidden windows at about 1 fps; move it to another screen that is still on, not to a background workspace.',

	'video.title': '1. Video',
	'video.preset': 'Quality preset',
	'video.custom': 'Custom',
	'video.width': 'Width',
	'video.height': 'Height',
	'video.fit': 'Fit',
	'video.fitContain': 'Show everything',
	'video.fitCover': 'Fill and crop',
	'video.capture': 'Capture screen / window',
	'video.stop': 'Stop video',
	'video.actual': 'Actual {width}×{height} @ {fps} fps',

	'audio.title': '2. Computer audio',
	'audio.helperDown': 'Helper not connected: {error}. Start it first with ',
	'audio.helperDownEnd': '.',
	'audio.helperInfo': 'Desktop {desktop} · session {session} · silent sink {sink}',
	'audio.unknown': 'unknown',
	'audio.sinkReady': 'ready',
	'audio.sinkNotReady': 'not ready',
	'audio.source': 'Source (default = the output you are listening to)',
	'audio.sourceShort': 'Source',
	'audio.defaultSuffix': ' (default)',
	'audio.appsSummary': 'Share only some apps (optional)',
	'audio.appsHint':
		'When ticked, only these apps are captured, and they are moved to the relay’s virtual sink while audio runs.',
	'audio.browserTag': 'browser',
	'audio.noApps': 'No playback streams to list right now.',
	'audio.excludeSummary': 'Exclude some apps (optional)',
	'audio.excludeHint':
		'Ticked apps keep playing for you but stay out of the share, including audio streams they open later. Everything else is shared. Your choice is remembered.',
	'audio.excludeIgnored': 'Ignored while apps are ticked under “Share only some apps”.',
	'audio.notPlaying': 'not playing',
	'audio.excludeBrowser': 'Exclude the browser itself (feedback fallback if isolation fails)',
	'audio.excludeBrowserShort': 'Exclude the browser itself',
	'audio.start': 'Start injecting system audio',
	'audio.stop': 'Stop audio',
	'audio.refresh': 'Refresh devices',
	'audio.volume': 'Injected volume',
	'audio.volumeReset': 'Reset to 100%',
	'audio.volumeHint':
		'Only changes the level the call receives; what you hear stays the same. Above 100%, loud parts may distort.',
	'audio.output': 'Playback output: {label}',
	'audio.level': ' · level {level}%',
	'audio.modeIsolated': 'Relay stream isolated (local audio unchanged)',
	'audio.modeExcludeBrowser': 'Browser excluded (local audio may lag a little)',
	'audio.modeApps': 'Selected apps',
	'audio.modeExcludeApps': 'Ticked apps excluded (everything else is shared)',
	'audio.modeExcludeAppsBrowser': 'Ticked apps and the browser excluded',
	'audio.errorIsolate': 'Could not isolate the relay audio stream',
	'audio.errorSocket': 'Could not connect to the audio helper WebSocket',

	'share.title': '3. Share in your call app',
	'share.step1':
		'Put this tab full screen on <strong>another screen that stays on</strong> (not on a niri workspace you cannot see).',
	'share.step2':
		'In the call app, share <strong>a tab</strong>, pick this one and turn on tab audio (Meet: Present now → A tab).',
	'share.step3':
		'If the app has a motion or video option (Meet: “Optimize for video and motion”), turn it on rather than text.',
	'share.present': 'Present layout',
	'share.fullscreen': 'Full screen',
	'share.presentNote':
		'Both fill this tab with the video. Press F to come back here; leaving full screen keeps the layout, so you can switch tabs.',

	'tips.title': 'Tips',
	'tips.dualScreen':
		'Dual monitors: full-screen the relay on screen A and capture screen B, so this page does not end up in the capture.',
	'tips.reencode':
		'The call app re-encodes the stream, so viewers usually will not get the 120 fps you set; the sharper the source, the less blurry it looks on their end.'
};

const pt: Record<MessageKey, string> = {
	'app.title': 'PipeTab',
	'app.tagline':
		'Tela e áudio do sistema numa guia, prontos para compartilhar em qualquer app de chamada pela web',
	'app.language': 'Idioma',
	'app.clean': 'Limpo',
	'stage.empty':
		'Comece capturando uma tela ou janela que <strong>não esteja mostrando esta guia</strong>.',
	'stage.emptyHint':
		'Depois compartilhe esta guia no app de chamada (Meet, Teams, VDO.Ninja…) com o áudio da guia ativado.',
	'stage.presentHint': 'Pressione F para voltar às configurações',
	'stage.hiddenWarn':
		'Esta janela não está visível agora. O niri atualiza janelas ocultas a cerca de 1 fps; mova-a para outra tela que continue ligada, não para um workspace em segundo plano.',
	'video.title': '1. Vídeo',
	'video.preset': 'Predefinição de qualidade',
	'video.custom': 'Personalizado',
	'video.width': 'Largura',
	'video.height': 'Altura',
	'video.fit': 'Ajuste',
	'video.fitContain': 'Mostrar tudo',
	'video.fitCover': 'Preencher e cortar',
	'video.capture': 'Capturar tela / janela',
	'video.stop': 'Parar vídeo',
	'video.actual': 'Real {width}×{height} @ {fps} fps',
	'audio.title': '2. Áudio do computador',
	'audio.helperDown': 'Helper não conectado: {error}. Inicie-o antes com ',
	'audio.helperDownEnd': '.',
	'audio.helperInfo': 'Desktop {desktop} · sessão {session} · saída muda {sink}',
	'audio.unknown': 'desconhecido',
	'audio.sinkReady': 'pronta',
	'audio.sinkNotReady': 'não pronta',
	'audio.source': 'Fonte (padrão = a saída que você está ouvindo)',
	'audio.sourceShort': 'Fonte',
	'audio.defaultSuffix': ' (padrão)',
	'audio.appsSummary': 'Compartilhar só alguns apps (opcional)',
	'audio.appsHint':
		'Quando marcados, só esses apps são capturados, e eles vão para a saída virtual do relay enquanto o áudio estiver ativo.',
	'audio.browserTag': 'navegador',
	'audio.noApps': 'Nenhum stream de reprodução para listar agora.',
	'audio.excludeSummary': 'Excluir alguns apps (opcional)',
	'audio.excludeHint':
		'Os apps marcados continuam tocando para você, mas ficam fora do compartilhamento, inclusive streams de áudio que abrirem depois. Todo o resto é compartilhado. A escolha fica salva.',
	'audio.excludeIgnored':
		'Ignorado enquanto houver apps marcados em “Compartilhar só alguns apps”.',
	'audio.notPlaying': 'não está tocando',
	'audio.excludeBrowser': 'Excluir o próprio navegador (evita microfonia se o isolamento falhar)',
	'audio.excludeBrowserShort': 'Excluir o próprio navegador',
	'audio.start': 'Iniciar injeção do áudio do sistema',
	'audio.stop': 'Parar áudio',
	'audio.refresh': 'Atualizar dispositivos',
	'audio.volume': 'Volume injetado',
	'audio.volumeReset': 'Voltar a 100%',
	'audio.volumeHint':
		'Muda só o nível que a chamada recebe; o que você ouve continua igual. Acima de 100%, as partes altas podem distorcer.',
	'audio.output': 'Saída de reprodução: {label}',
	'audio.level': ' · nível {level}%',
	'audio.modeIsolated': 'Stream do relay isolado (áudio local inalterado)',
	'audio.modeExcludeBrowser': 'Navegador excluído (o áudio local pode atrasar um pouco)',
	'audio.modeApps': 'Apps selecionados',
	'audio.modeExcludeApps': 'Apps marcados excluídos (todo o resto é compartilhado)',
	'audio.modeExcludeAppsBrowser': 'Apps marcados e o navegador excluídos',
	'audio.errorIsolate': 'Não foi possível isolar o stream de áudio do relay',
	'audio.errorSocket': 'Não foi possível conectar ao WebSocket do helper de áudio',
	'share.title': '3. Compartilhe no app de chamada',
	'share.step1':
		'Deixe esta guia em tela cheia em <strong>outra tela que continue ligada</strong> (não num workspace do niri que você não vê).',
	'share.step2':
		'No app de chamada, compartilhe <strong>uma guia</strong>, escolha esta e ative o áudio da guia (Meet: Apresentar agora → Uma guia).',
	'share.step3':
		'Se o app tiver uma opção de movimento ou vídeo (Meet: “Otimizar para vídeo e movimento”), ative-a em vez da de texto.',
	'share.present': 'Modo apresentação',
	'share.fullscreen': 'Tela cheia',
	'share.presentNote':
		'Os dois preenchem esta guia com o vídeo. Pressione F para voltar aqui; sair da tela cheia mantém o layout, então dá para trocar de guia.',
	'tips.title': 'Dicas',
	'tips.dualScreen':
		'Dois monitores: deixe o relay em tela cheia na tela A e capture a tela B, para esta página não entrar na captura.',
	'tips.reencode':
		'O app de chamada recodifica o stream, então quem assiste normalmente não recebe os 120 fps que você definiu; quanto mais nítida a fonte, menos borrado fica do lado deles.'
};

const es: Record<MessageKey, string> = {
	'app.title': 'PipeTab',
	'app.tagline':
		'Pantalla y audio del sistema en una pestaña, listos para compartir en cualquier app de llamadas web',
	'app.language': 'Idioma',
	'app.clean': 'Limpio',
	'stage.empty':
		'Empieza capturando una pantalla o ventana que <strong>no esté mostrando esta pestaña</strong>.',
	'stage.emptyHint':
		'Después comparte esta pestaña en tu app de llamadas (Meet, Teams, VDO.Ninja…) con el audio de la pestaña activado.',
	'stage.presentHint': 'Pulsa F para volver a los ajustes',
	'stage.hiddenWarn':
		'Esta ventana no está visible ahora. niri actualiza las ventanas ocultas a unos 1 fps; muévela a otra pantalla que siga encendida, no a un espacio de trabajo en segundo plano.',
	'video.title': '1. Vídeo',
	'video.preset': 'Preajuste de calidad',
	'video.custom': 'Personalizado',
	'video.width': 'Ancho',
	'video.height': 'Alto',
	'video.fit': 'Ajuste',
	'video.fitContain': 'Mostrar todo',
	'video.fitCover': 'Rellenar y recortar',
	'video.capture': 'Capturar pantalla / ventana',
	'video.stop': 'Detener vídeo',
	'video.actual': 'Real {width}×{height} @ {fps} fps',
	'audio.title': '2. Audio del ordenador',
	'audio.helperDown': 'Asistente no conectado: {error}. Inícialo primero con ',
	'audio.helperDownEnd': '.',
	'audio.helperInfo': 'Escritorio {desktop} · sesión {session} · salida silenciosa {sink}',
	'audio.unknown': 'desconocido',
	'audio.sinkReady': 'lista',
	'audio.sinkNotReady': 'no lista',
	'audio.source': 'Fuente (por defecto = la salida que estás escuchando)',
	'audio.sourceShort': 'Fuente',
	'audio.defaultSuffix': ' (por defecto)',
	'audio.appsSummary': 'Compartir solo algunas apps (opcional)',
	'audio.appsHint':
		'Si las marcas, solo se capturan esas apps, y pasan a la salida virtual del relay mientras el audio está activo.',
	'audio.browserTag': 'navegador',
	'audio.noApps': 'Ahora no hay flujos de reproducción que mostrar.',
	'audio.excludeSummary': 'Excluir algunas apps (opcional)',
	'audio.excludeHint':
		'Las apps marcadas siguen sonando para ti, pero quedan fuera de lo que se comparte, incluidos los flujos de audio que abran después. Todo lo demás se comparte. La elección se recuerda.',
	'audio.excludeIgnored': 'Se ignora mientras haya apps marcadas en «Compartir solo algunas apps».',
	'audio.notPlaying': 'sin sonar',
	'audio.excludeBrowser': 'Excluir el propio navegador (evita el acople si falla el aislamiento)',
	'audio.excludeBrowserShort': 'Excluir el propio navegador',
	'audio.start': 'Empezar a inyectar el audio del sistema',
	'audio.stop': 'Detener audio',
	'audio.refresh': 'Actualizar dispositivos',
	'audio.volume': 'Volumen inyectado',
	'audio.volumeReset': 'Volver al 100%',
	'audio.volumeHint':
		'Solo cambia el nivel que recibe la llamada; lo que tú oyes no cambia. Por encima del 100%, las partes fuertes pueden distorsionar.',
	'audio.output': 'Salida de reproducción: {label}',
	'audio.level': ' · nivel {level}%',
	'audio.modeIsolated': 'Flujo del relay aislado (audio local sin cambios)',
	'audio.modeExcludeBrowser': 'Navegador excluido (el audio local puede ir un poco retrasado)',
	'audio.modeApps': 'Apps seleccionadas',
	'audio.modeExcludeApps': 'Apps marcadas excluidas (todo lo demás se comparte)',
	'audio.modeExcludeAppsBrowser': 'Apps marcadas y navegador excluidos',
	'audio.errorIsolate': 'No se pudo aislar el flujo de audio del relay',
	'audio.errorSocket': 'No se pudo conectar al WebSocket del asistente de audio',
	'share.title': '3. Comparte en tu app de llamadas',
	'share.step1':
		'Pon esta pestaña a pantalla completa en <strong>otra pantalla que siga encendida</strong> (no en un espacio de trabajo de niri que no ves).',
	'share.step2':
		'En la app de llamadas, comparte <strong>una pestaña</strong>, elige esta y activa el audio de la pestaña (Meet: Presentar ahora → Una pestaña).',
	'share.step3':
		'Si la app tiene una opción de movimiento o vídeo (Meet: «Optimizar para vídeo y movimiento»), actívala en lugar de la de texto.',
	'share.present': 'Modo presentación',
	'share.fullscreen': 'Pantalla completa',
	'share.presentNote':
		'Los dos llenan esta pestaña con el vídeo. Pulsa F para volver aquí; salir de pantalla completa mantiene el diseño, así que puedes cambiar de pestaña.',
	'tips.title': 'Consejos',
	'tips.dualScreen':
		'Dos monitores: pon el relay a pantalla completa en la pantalla A y captura la pantalla B, para que esta página no salga en la captura.',
	'tips.reencode':
		'La app de llamadas vuelve a codificar el flujo, así que normalmente quien lo ve no recibe los 120 fps que pusiste; cuanto más nítida sea la fuente, menos borroso se ve en su lado.'
};

const ru: Record<MessageKey, string> = {
	'app.title': 'PipeTab',
	'app.tagline':
		'Экран и системный звук во вкладке, готовые к показу в любом веб-приложении для звонков',
	'app.language': 'Язык',
	'app.clean': 'Минимум',
	'stage.empty':
		'Сначала захватите экран или окно, <strong>на котором не видна эта вкладка</strong>.',
	'stage.emptyHint':
		'Затем покажите эту вкладку в приложении для звонков (Meet, Teams, VDO.Ninja…), включив звук вкладки.',
	'stage.presentHint': 'Нажмите F, чтобы вернуться к настройкам',
	'stage.hiddenWarn':
		'Сейчас это окно не видно. niri обновляет скрытые окна примерно раз в секунду; перенесите его на другой включённый экран, а не на фоновое рабочее пространство.',
	'video.title': '1. Видео',
	'video.preset': 'Предустановка качества',
	'video.custom': 'Своя',
	'video.width': 'Ширина',
	'video.height': 'Высота',
	'video.fit': 'Масштаб',
	'video.fitContain': 'Показать целиком',
	'video.fitCover': 'Заполнить с обрезкой',
	'video.capture': 'Захватить экран / окно',
	'video.stop': 'Остановить видео',
	'video.actual': 'Фактически {width}×{height} @ {fps} к/с',
	'audio.title': '2. Звук компьютера',
	'audio.helperDown': 'Помощник не подключён: {error}. Сначала запустите ',
	'audio.helperDownEnd': '.',
	'audio.helperInfo': 'Окружение {desktop} · сеанс {session} · беззвучный выход {sink}',
	'audio.unknown': 'неизвестно',
	'audio.sinkReady': 'готов',
	'audio.sinkNotReady': 'не готов',
	'audio.source': 'Источник (по умолчанию — выход, который вы слушаете)',
	'audio.sourceShort': 'Источник',
	'audio.defaultSuffix': ' (по умолчанию)',
	'audio.appsSummary': 'Транслировать только некоторые приложения (необязательно)',
	'audio.appsHint':
		'Если отмечены, захватываются только эти приложения; пока идёт передача звука, они переводятся на виртуальный выход ретранслятора.',
	'audio.browserTag': 'браузер',
	'audio.noApps': 'Сейчас нет потоков воспроизведения.',
	'audio.excludeSummary': 'Исключить некоторые приложения (необязательно)',
	'audio.excludeHint':
		'Отмеченные приложения продолжают звучать у вас, но не попадают в трансляцию, включая аудиопотоки, которые они откроют позже. Всё остальное транслируется. Выбор запоминается.',
	'audio.excludeIgnored':
		'Не действует, пока отмечены приложения в разделе «Транслировать только некоторые приложения».',
	'audio.notPlaying': 'не играет',
	'audio.excludeBrowser': 'Исключить сам браузер (защита от эха, если изоляция не удалась)',
	'audio.excludeBrowserShort': 'Исключить сам браузер',
	'audio.start': 'Начать передачу системного звука',
	'audio.stop': 'Остановить звук',
	'audio.refresh': 'Обновить устройства',
	'audio.volume': 'Громкость передачи',
	'audio.volumeReset': 'Сбросить до 100%',
	'audio.volumeHint':
		'Меняет только уровень, который получает звонок; то, что слышите вы, не меняется. Выше 100% громкие места могут искажаться.',
	'audio.output': 'Вывод звука: {label}',
	'audio.level': ' · уровень {level}%',
	'audio.modeIsolated': 'Поток ретранслятора изолирован (локальный звук без изменений)',
	'audio.modeExcludeBrowser': 'Браузер исключён (локальный звук может немного запаздывать)',
	'audio.modeApps': 'Выбранные приложения',
	'audio.modeExcludeApps': 'Отмеченные приложения исключены (всё остальное транслируется)',
	'audio.modeExcludeAppsBrowser': 'Исключены отмеченные приложения и браузер',
	'audio.errorIsolate': 'Не удалось изолировать аудиопоток ретранслятора',
	'audio.errorSocket': 'Не удалось подключиться к WebSocket аудиопомощника',
	'share.title': '3. Показ в приложении для звонков',
	'share.step1':
		'Разверните эту вкладку на весь экран на <strong>другом экране, который остаётся включённым</strong> (не на невидимом рабочем пространстве niri).',
	'share.step2':
		'В приложении для звонков начните показ <strong>вкладки</strong>, выберите эту и включите звук вкладки.',
	'share.step3':
		'Если в приложении есть режим для движения или видео (в Meet — оптимизация для видео), включите его вместо режима для текста.',
	'share.present': 'Режим показа',
	'share.fullscreen': 'Полный экран',
	'share.presentNote':
		'Оба варианта заполняют вкладку видео. Нажмите F, чтобы вернуться сюда; выход из полного экрана сохраняет режим показа, так что можно переключать вкладки.',
	'tips.title': 'Советы',
	'tips.dualScreen':
		'Два монитора: разверните ретранслятор на экране A и захватывайте экран B, чтобы эта страница не попала в захват.',
	'tips.reencode':
		'Приложение для звонков перекодирует поток, поэтому зрители обычно не получат выставленные вами 120 к/с; чем чётче источник, тем меньше размытия у них.'
};

const messages: Record<Locale, Record<MessageKey, string>> = { zh, en, pt, es, ru };

// The page is prerendered in English; the real choice is applied after hydration.
let current = $state<Locale>('en');

export const i18n = {
	get locale(): Locale {
		return current;
	},
	set locale(next: Locale) {
		current = next;
		saveSetting('locale', next);
	}
};

function isLocale(value: unknown): value is Locale {
	return LOCALES.some((item) => item.id === value);
}

/** Saved choice first, then the browser's preferred languages in order; English if none match. */
export function initLocale() {
	const saved = loadSetting('locale');
	if (isLocale(saved)) {
		current = saved;
		return;
	}
	const preferred = navigator.languages?.length ? navigator.languages : [navigator.language];
	for (const lang of preferred) {
		const base = lang?.toLowerCase().split('-')[0];
		if (isLocale(base)) {
			current = base;
			return;
		}
	}
	current = 'en';
}

export function htmlLang(locale: Locale = current): string {
	return LOCALES.find((item) => item.id === locale)?.htmlLang ?? 'en';
}

export function t(key: MessageKey, params?: Record<string, string | number>): string {
	let text = messages[current][key] ?? messages.en[key] ?? key;
	if (params) {
		for (const [name, value] of Object.entries(params)) {
			text = text.replaceAll(`{${name}}`, String(value));
		}
	}
	return text;
}
