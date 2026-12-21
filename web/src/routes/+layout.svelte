<script lang="ts">
	import { onMount } from 'svelte';
	import favicon from '$lib/assets/favicon.svg';
	import { htmlLang, i18n, initLocale, t } from '$lib/i18n.svelte';
	import '../app.css';

	let { children } = $props();

	onMount(initLocale);

	$effect(() => {
		document.documentElement.lang = htmlLang(i18n.locale);
	});
</script>

<svelte:head>
	<title>{t('app.title')}</title>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
