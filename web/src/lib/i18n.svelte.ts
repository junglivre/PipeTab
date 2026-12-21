import { loadSetting, saveSetting } from './settings';

export type Locale = 'en' | 'zh';

export const LOCALES: { id: Locale; label: string; htmlLang: string }[] = [
	{ id: 'en', label: 'English', htmlLang: 'en' },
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

const messages: Record<Locale, Record<MessageKey, string>> = { zh, en };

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
	return value === 'en' || value === 'zh';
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
