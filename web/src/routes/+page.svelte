<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import {
		engageAudio,
		fetchApps,
		fetchSources,
		fetchStatus,
		prepareAudio,
		stopAudio
	} from '$lib/api';
	import { startPcmPlayback, type AudioPlayback } from '$lib/audio';
	import { captureDisplay, PRESETS, readCaptureStats, stopStream } from '$lib/capture';
	import { onPageVisible, pageIsHidden, setWakeLock } from '$lib/keepalive';
	import { i18n, LOCALES, t, type MessageKey } from '$lib/i18n.svelte';
	import { loadSetting, saveSetting } from '$lib/settings';
	import type { AudioApp, AudioSource, CaptureStats, HelperStatus } from '$lib/types';

	const PLAYBACK_LABELS: Record<AudioPlayback['mode'], MessageKey> = {
		isolated: 'audio.modeIsolated',
		'exclude-browser': 'audio.modeExcludeBrowser',
		apps: 'audio.modeApps',
		'exclude-apps': 'audio.modeExcludeApps',
		'exclude-apps-browser': 'audio.modeExcludeAppsBrowser'
	};

	type AppKey = { name: string; binary: string };
	const MAX_VOLUME = 200;

	function clampVolume(value: number) {
		return Number.isFinite(value) ? Math.min(MAX_VOLUME, Math.max(0, Math.round(value))) : 100;
	}

	function sameApp(a: AppKey, b: AppKey) {
		return a.name === b.name && a.binary === b.binary;
	}

	function loadExcluded(): AppKey[] {
		try {
			const saved = JSON.parse(loadSetting('excludedApps') ?? '[]');
			if (!Array.isArray(saved)) return [];
			return saved
				.filter((item) => typeof item?.name === 'string' && typeof item?.binary === 'string')
				.map(({ name, binary }) => ({ name, binary }));
		} catch {
			return [];
		}
	}

	let presenting = $state(false);
	// Clean mode hides hints, tips and the sharing steps, leaving only the controls.
	let clean = $state(false);
	let helper = $state.raw<HelperStatus | null>(null);
	let helperError = $state('');
	let sources = $state.raw<AudioSource[]>([]);
	let apps = $state.raw<AudioApp[]>([]);
	let selectedSource = $state('');
	let selectedApps = $state.raw<number[]>([]);
	// Excluded apps are kept by name + binary: apps such as Discord re-create their
	// streams, so a stream index would not last. Saved between visits.
	let excludedApps = $state.raw<AppKey[]>([]);
	let excludeBrowser = $state(false);

	let presetId = $state('1440p60');
	let customWidth = $state(2560);
	let customHeight = $state(1440);
	let customFps = $state(60);
	let objectFit = $state<'contain' | 'cover'>('contain');

	let stream = $state.raw<MediaStream | null>(null);
	let stats = $state.raw<CaptureStats | null>(null);
	let captureError = $state('');

	let audioBusy = $state(false);
	let audioActive = $state(false);
	let audioError = $state('');
	let playback = $state.raw<AudioPlayback | null>(null);
	let audioLevel = $state(0);
	let stopPlayback: (() => Promise<void>) | null = null;
	let playbackVolume: ((volume: number) => void) | null = null;
	/** Percent of the captured level that goes to Meet. */
	let injectVolume = $state(100);
	let surfaceHidden = $state(false);

	const capturing = $derived(stream !== null);
	// One entry per app, plus remembered exclusions that are not playing right now.
	const excludeChoices = $derived.by(() => {
		const out: (AppKey & { browser: boolean; playing: boolean })[] = [];
		for (const app of apps) {
			if (!app.name && !app.binary) continue;
			if (out.some((item) => sameApp(item, app))) continue;
			out.push({ name: app.name, binary: app.binary, browser: app.browser, playing: true });
		}
		for (const key of excludedApps) {
			if (!out.some((item) => sameApp(item, key))) {
				out.push({ ...key, browser: false, playing: false });
			}
		}
		return out;
	});
	const keepAlive = $derived(capturing || audioActive || presenting);
	const preset = $derived(PRESETS.find((item) => item.id === presetId) ?? PRESETS[3]);
	const target = $derived({
		width: preset.width || customWidth,
		height: preset.height || customHeight,
		frameRate: preset.frameRate || customFps
	});

	surfaceHidden = pageIsHidden();

	// Runs once on load and again whenever the language changes, so the helper's tips follow it.
	$effect(() => {
		void i18n.locale;
		untrack(() => void refreshHelper());
	});

	$effect(() => {
		void setWakeLock(keepAlive);
	});

	function attachStage(node: HTMLVideoElement) {
		const current = stream;
		node.srcObject = current;
		if (current) void node.play().catch(() => {});
		if (!current) {
			stats = null;
			return () => {
				node.srcObject = null;
			};
		}
		const tick = () => {
			stats = readCaptureStats(current);
		};
		tick();
		const id = window.setInterval(tick, 500);
		return () => {
			clearInterval(id);
			node.srcObject = null;
		};
	}

	async function refreshHelper() {
		const lang = i18n.locale;
		try {
			const status = await fetchStatus(lang);
			sources = await fetchSources();
			apps = await fetchApps();
			// If the language changed mid-request, the newer request will fill in the status.
			if (lang === i18n.locale) helper = status;
			helperError = '';
			if (!selectedSource) {
				const fallback = sources.find((item) => item.is_default) ?? sources[0];
				selectedSource = fallback?.name ?? '';
			}
		} catch (error) {
			helperError = error instanceof Error ? error.message : String(error);
		}
	}

	async function startCapture() {
		captureError = '';
		try {
			const next = await captureDisplay(target);
			stopStream(stream);
			stream = next;
			const track = next.getVideoTracks()[0];
			track?.addEventListener(
				'ended',
				() => {
					stream = null;
					presenting = false;
				},
				{ once: true }
			);
		} catch (error) {
			captureError = error instanceof Error ? error.message : String(error);
		}
	}

	function endCapture() {
		stopStream(stream);
		stream = null;
		presenting = false;
	}

	onMount(() => {
		excludedApps = loadExcluded();
		const savedVolume = loadSetting('volume');
		if (savedVolume !== null) injectVolume = clampVolume(Number(savedVolume));
		clean = loadSetting('clean') === '1';
	});

	function toggleClean() {
		clean = !clean;
		saveSetting('clean', clean ? '1' : '0');
	}

	function setInjectVolume(value: number) {
		injectVolume = clampVolume(value);
		playbackVolume?.(injectVolume / 100);
		saveSetting('volume', String(injectVolume));
	}

	function toggleExcluded(key: AppKey) {
		excludedApps = excludedApps.some((item) => sameApp(item, key))
			? excludedApps.filter((item) => !sameApp(item, key))
			: [...excludedApps, { name: key.name, binary: key.binary }];
		saveSetting('excludedApps', JSON.stringify(excludedApps));
	}

	function toggleApp(index: number) {
		if (selectedApps.includes(index)) {
			selectedApps = selectedApps.filter((item) => item !== index);
		} else {
			selectedApps = [...selectedApps, index];
		}
	}

	async function startSystemAudio() {
		audioBusy = true;
		audioError = '';
		audioLevel = 0;
		try {
			await refreshHelper();
			const useApps = selectedApps.length > 0;
			const useExclude = !useApps && excludedApps.length > 0;
			const excludeList = useExclude ? excludedApps : undefined;
			const source = useApps ? undefined : selectedSource || undefined;
			await prepareAudio({
				source,
				app_indices: useApps ? selectedApps : undefined,
				exclude_apps: excludeList,
				exclude_browser: excludeBrowser || undefined,
				loopback: true
			});
			const session = await startPcmPlayback({
				onLevel: (rms) => {
					audioLevel = rms;
				},
				volume: injectVolume / 100
			});
			stopPlayback = session.stop;
			playbackVolume = session.setVolume;
			await new Promise((resolve) => window.setTimeout(resolve, 120));
			let result = await engageAudio();
			if (!result.isolated && !excludeBrowser && !useApps) {
				excludeBrowser = true;
				await prepareAudio({
					source,
					exclude_apps: excludeList,
					exclude_browser: true,
					loopback: true
				});
				result = await engageAudio();
			}
			if (!result.isolated) {
				throw new Error(t('audio.errorIsolate'));
			}
			await session.connectSocket();
			session.fadeIn();
			const mode = useApps
				? 'apps'
				: useExclude
					? excludeBrowser
						? 'exclude-apps-browser'
						: 'exclude-apps'
					: result.isolated && !excludeBrowser
						? 'isolated'
						: 'exclude-browser';
			playback = { mode };
			audioActive = true;
		} catch (error) {
			audioError = error instanceof Error ? error.message : String(error);
			if (stopPlayback) await stopPlayback().catch(() => {});
			stopPlayback = null;
			playbackVolume = null;
			playback = null;
			await stopAudio().catch(() => {});
		} finally {
			audioBusy = false;
		}
	}

	async function endSystemAudio() {
		audioBusy = true;
		try {
			if (stopPlayback) await stopPlayback();
			stopPlayback = null;
			playbackVolume = null;
			playback = null;
			audioLevel = 0;
			audioActive = false;
			await stopAudio().catch(() => {});
		} finally {
			audioBusy = false;
		}
	}

	// The present layout only hides the panel so the video fills the tab. It is not tied
	// to browser full screen: leaving full screen (a click on some desktops, Esc) keeps
	// it, so you can switch tabs or move the window. Only F brings the settings back.
	async function enterPresent(fullscreen: boolean) {
		presenting = true;
		if (!fullscreen) return;
		try {
			await document.documentElement.requestFullscreen();
		} catch {
			// Tab capture still works without OS fullscreen.
		}
	}

	async function exitPresent() {
		presenting = false;
		if (document.fullscreenElement) {
			await document.exitFullscreen().catch(() => {});
		}
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key.toLowerCase() === 'f' && !event.ctrlKey && !event.metaKey && !event.altKey) {
			const tag = (event.target as HTMLElement | null)?.tagName;
			if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
			event.preventDefault();
			if (presenting) void exitPresent();
			else void enterPresent(false);
		}
	}

	function onVisibilityChange() {
		surfaceHidden = pageIsHidden();
		if (!surfaceHidden) void onPageVisible();
	}
</script>

<svelte:window onkeydown={onKeydown} />
<svelte:document onvisibilitychange={onVisibilityChange} />

<div class={['shell', presenting && 'presenting']}>
	<section class="stage">
		{#key stream?.id ?? 'none'}
			<video {@attach attachStage} class={objectFit} autoplay playsinline muted></video>
		{/key}
		{#if !capturing}
			<div class="placeholder">
				<p>{@html t('stage.empty')}</p>
				{#if !clean}<p class="muted">{t('stage.emptyHint')}</p>{/if}
			</div>
		{/if}
		{#if presenting && !clean}
			<div class="present-hint">{t('stage.presentHint')}</div>
		{/if}
		{#if surfaceHidden && capturing}
			<div class="hidden-warn">{t('stage.hiddenWarn')}</div>
		{/if}
	</section>

	<aside class={['panel', clean && 'clean']}>
		<header>
			<div class="title-row">
				<h1>PipeTab</h1>
				<div class="header-controls">
					<button class={['toggle', clean && 'on']} aria-pressed={clean} onclick={toggleClean}
						>{t('app.clean')}</button
					>
					<select class="lang" bind:value={i18n.locale} aria-label={t('app.language')}>
						{#each LOCALES as item (item.id)}
							<option value={item.id}>{item.label}</option>
						{/each}
					</select>
				</div>
			</div>
			{#if !clean}<p>{t('app.tagline')}</p>{/if}
		</header>

		<section>
			<h2>{t('video.title')}</h2>
			<label>
				{t('video.preset')}
				<select bind:value={presetId}>
					{#each PRESETS as item (item.id)}
						<option value={item.id}>{item.id === 'custom' ? t('video.custom') : item.label}</option>
					{/each}
				</select>
			</label>
			{#if presetId === 'custom'}
				<div class="row">
					<label
						>{t('video.width')} <input type="number" min="640" bind:value={customWidth} /></label
					>
					<label
						>{t('video.height')} <input type="number" min="360" bind:value={customHeight} /></label
					>
					<label>fps <input type="number" min="1" max="240" bind:value={customFps} /></label>
				</div>
			{/if}
			<label>
				{t('video.fit')}
				<select bind:value={objectFit}>
					<option value="contain">{t('video.fitContain')}</option>
					<option value="cover">{t('video.fitCover')}</option>
				</select>
			</label>
			<div class="row">
				<button class="primary" onclick={startCapture} disabled={capturing}
					>{t('video.capture')}</button
				>
				<button onclick={endCapture} disabled={!capturing}>{t('video.stop')}</button>
			</div>
			{#if stats}
				<p class="stats">
					{t('video.actual', {
						width: stats.width,
						height: stats.height,
						fps: stats.frameRate.toFixed(1)
					})}
					{#if stats.label}<span class="muted"> · {stats.label}</span>{/if}
				</p>
			{/if}
			{#if captureError}
				<p class="error">{captureError}</p>
			{/if}
		</section>

		<section>
			<h2>{t('audio.title')}</h2>
			{#if helperError}
				<p class="error">
					{t('audio.helperDown', { error: helperError })}<code>pipetab</code>{t(
						'audio.helperDownEnd'
					)}
				</p>
			{:else if helper && !clean}
				<p class="muted">
					{t('audio.helperInfo', {
						desktop: helper.desktop || t('audio.unknown'),
						session: helper.session || '?',
						sink: helper.silent_sink_ready ? t('audio.sinkReady') : t('audio.sinkNotReady')
					})}
				</p>
			{/if}
			<label>
				{clean ? t('audio.sourceShort') : t('audio.source')}
				<select bind:value={selectedSource} disabled={audioActive}>
					{#each sources as source (source.name)}
						<option value={source.name}>
							{source.description}{source.is_default ? t('audio.defaultSuffix') : ''}
						</option>
					{/each}
				</select>
			</label>
			<details>
				<summary>{t('audio.appsSummary')}</summary>
				{#if !clean}<p class="muted">{t('audio.appsHint')}</p>{/if}
				<div class="apps">
					{#each apps as app (app.index)}
						<label class="app">
							<input
								type="checkbox"
								checked={selectedApps.includes(app.index)}
								onchange={() => toggleApp(app.index)}
								disabled={audioActive}
							/>
							<span>{app.name}{app.media ? ` · ${app.media}` : ''}</span>
							{#if app.browser}<em>{t('audio.browserTag')}</em>{/if}
						</label>
					{/each}
					{#if apps.length === 0}
						<p class="muted">{t('audio.noApps')}</p>
					{/if}
				</div>
			</details>
			<details>
				<summary>
					{t('audio.excludeSummary')}{excludedApps.length ? ` (${excludedApps.length})` : ''}
				</summary>
				{#if !clean}<p class="muted">{t('audio.excludeHint')}</p>{/if}
				{#if selectedApps.length > 0 && excludedApps.length > 0}
					<p class="warn">{t('audio.excludeIgnored')}</p>
				{/if}
				<div class="apps">
					{#each excludeChoices as item (`${item.name}\u0000${item.binary}`)}
						<label class="app">
							<input
								type="checkbox"
								checked={excludedApps.some((key) => sameApp(key, item))}
								onchange={() => toggleExcluded(item)}
								disabled={audioActive}
							/>
							<span>{item.name || item.binary}</span>
							{#if item.browser}<em>{t('audio.browserTag')}</em>{/if}
							{#if !item.playing}<em>{t('audio.notPlaying')}</em>{/if}
						</label>
					{/each}
					{#if excludeChoices.length === 0}
						<p class="muted">{t('audio.noApps')}</p>
					{/if}
				</div>
			</details>
			<label class="app">
				<input type="checkbox" bind:checked={excludeBrowser} disabled={audioActive} />
				{clean ? t('audio.excludeBrowserShort') : t('audio.excludeBrowser')}
			</label>
			<div class="row">
				<button class="primary" onclick={startSystemAudio} disabled={audioBusy || audioActive}>
					{t('audio.start')}
				</button>
				<button onclick={endSystemAudio} disabled={audioBusy || !audioActive}
					>{t('audio.stop')}</button
				>
				<button onclick={refreshHelper} disabled={audioBusy}>{t('audio.refresh')}</button>
			</div>
			<div class="volume">
				<label for="inject-volume">{t('audio.volume')}</label>
				<div class="volume-row">
					<input
						id="inject-volume"
						type="range"
						min="0"
						max={MAX_VOLUME}
						step="5"
						value={injectVolume}
						oninput={(event) => setInjectVolume(Number(event.currentTarget.value))}
					/>
					<output for="inject-volume" class={[injectVolume > 100 && 'boost']}
						>{injectVolume}%</output
					>
					<button
						class="small"
						onclick={() => setInjectVolume(100)}
						disabled={injectVolume === 100}
						title={clean ? undefined : t('audio.volumeReset')}
						aria-label={t('audio.volumeReset')}>100%</button
					>
				</div>
				{#if !clean}<p class="muted hint">{t('audio.volumeHint')}</p>{/if}
			</div>
			{#if playback}
				<p class="stats">
					{t('audio.output', { label: t(PLAYBACK_LABELS[playback.mode]) })}
					<!-- Level after the volume, i.e. what the call receives. -->
					<span class="muted"
						>{t('audio.level', { level: (audioLevel * injectVolume).toFixed(0) })}</span
					>
				</p>
			{/if}
			{#if audioError}
				<p class="error">{audioError}</p>
			{/if}
		</section>

		<!-- In clean mode only the present buttons stay (F also works). -->
		<section>
			{#if !clean}
				<h2>{t('share.title')}</h2>
				<ol>
					<li>{@html t('share.step1')}</li>
					<li>{@html t('share.step2')}</li>
					<li>{t('share.step3')}</li>
				</ol>
			{/if}
			<div class="row">
				<button class="primary" onclick={() => enterPresent(false)} disabled={!capturing}
					>{t('share.present')}</button
				>
				<button onclick={() => enterPresent(true)} disabled={!capturing}
					>{t('share.fullscreen')}</button
				>
			</div>
			{#if !clean}<p class="muted hint">{t('share.presentNote')}</p>{/if}
		</section>

		{#if !clean}
			<section>
				<h2>{t('tips.title')}</h2>
				<ul>
					{#if helper}
						{#each helper.tips as tip (tip)}
							<li>{tip}</li>
						{/each}
					{:else}
						<li>{t('tips.dualScreen')}</li>
						<li>{t('tips.reencode')}</li>
					{/if}
				</ul>
			</section>
		{/if}
	</aside>
</div>

<style>
	.shell {
		display: grid;
		grid-template-columns: 1fr 380px;
		min-height: 100vh;
	}

	.shell.presenting {
		grid-template-columns: 1fr;
		height: 100vh;
		overflow: hidden;
	}

	.shell.presenting .panel {
		display: none;
	}

	/* Pinned to the viewport, so the video is exactly the visible area and nothing
	   (a scrollbar, a rounding gap) can push its bottom edge out of view. */
	.shell.presenting .stage {
		position: fixed;
		inset: 0;
		min-height: 0;
	}

	.shell.presenting video {
		min-height: 0;
	}

	.stage {
		position: relative;
		background: var(--stage);
		min-height: 100vh;
		overflow: hidden;
	}

	video {
		/* Block, not the default inline: an inline video sits on a text line and gets a
		   descender gap below it, which made the stage taller than the screen. */
		display: block;
		width: 100%;
		height: 100%;
		min-height: 100vh;
		background: #000;
	}

	video.contain {
		object-fit: contain;
	}

	video.cover {
		object-fit: cover;
	}

	.placeholder,
	.present-hint {
		position: absolute;
		inset: auto 1.5rem 1.5rem;
		color: var(--muted);
		pointer-events: none;
	}

	.placeholder {
		top: 50%;
		transform: translateY(-50%);
		text-align: center;
		inset: auto 2rem;
	}

	.present-hint {
		opacity: 0;
		transition: opacity 0.3s;
		font-size: 0.85rem;
	}

	.hidden-warn {
		position: absolute;
		top: 1rem;
		left: 1rem;
		right: 1rem;
		padding: 0.65rem 0.85rem;
		background: #3b2f12;
		color: var(--warn);
		border-radius: 8px;
		font-size: 0.9rem;
	}

	.stage:hover .present-hint {
		opacity: 1;
	}

	.panel {
		border-left: 1px solid var(--line);
		background: var(--bg-panel);
		padding: 1.1rem 1.15rem 2rem;
		overflow: auto;
	}

	header h1 {
		margin: 0;
		font-size: 1.25rem;
	}

	.title-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
	}

	.header-controls {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}

	.lang {
		padding: 0.2rem 0.4rem;
		font-size: 0.85rem;
	}

	button.toggle {
		padding: 0.2rem 0.55rem;
		font-size: 0.85rem;
		color: var(--muted);
	}

	button.toggle.on {
		background: var(--accent-dim);
		border-color: var(--accent);
		color: var(--accent);
	}

	.panel.clean section {
		margin-top: 0.85rem;
	}

	header p,
	.muted {
		color: var(--muted);
	}

	/* Only the panel's sections: the stage is a <section> too, and this margin pushed
	   the video 17px down, cutting off its bottom in the present layout. */
	.panel section {
		margin-top: 1.15rem;
	}

	h2 {
		margin: 0 0 0.55rem;
		font-size: 0.95rem;
	}

	label {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		margin-bottom: 0.65rem;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
		margin: 0.4rem 0 0.7rem;
	}

	.stats,
	.error,
	ol,
	ul {
		font-size: 0.9rem;
	}

	.error {
		color: var(--danger);
	}

	.warn {
		color: var(--warn);
		font-size: 0.9rem;
	}

	.volume {
		margin: 0.2rem 0 0.7rem;
	}

	.volume label {
		margin-bottom: 0.25rem;
	}

	.volume-row {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}

	.volume-row input {
		flex: 1;
		min-width: 0;
		accent-color: var(--accent);
	}

	.volume-row output {
		min-width: 3.2rem;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}

	.volume-row output.boost {
		color: var(--warn);
	}

	button.small {
		padding: 0.2rem 0.5rem;
		font-size: 0.8rem;
	}

	.hint {
		margin: 0.3rem 0 0;
		font-size: 0.8rem;
	}

	ol,
	ul {
		padding-left: 1.15rem;
		margin: 0.3rem 0 0.7rem;
	}

	li + li {
		margin-top: 0.35rem;
	}

	.apps {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		max-height: 10rem;
		overflow: auto;
		margin: 0.4rem 0;
	}

	.app {
		flex-direction: row;
		align-items: center;
		gap: 0.45rem;
	}

	.app em {
		color: var(--muted);
		font-style: normal;
		font-size: 0.8rem;
	}

	details {
		margin-bottom: 0.7rem;
	}

	code {
		font-size: 0.85em;
	}

	@media (max-width: 960px) {
		.shell:not(.presenting) {
			grid-template-columns: 1fr;
		}

		.panel {
			border-left: 0;
			border-top: 1px solid var(--line);
		}

		video,
		.stage {
			min-height: 45vh;
		}
	}
</style>
