<svelte:options
	customElement={{
		props: {
			themes: { type: 'Array' },
			value: { type: 'String', reflect: true },
			target: { type: 'String' },
			persist: { type: 'String' },
			followSystem: { type: 'Boolean', attribute: 'follow-system' },
			label: { type: 'String' },
			seasonal: { type: 'String' },
			themeControl: { type: 'String', attribute: 'theme-control' },
			size: { type: 'String' }
		}
	}}
/>

<script lang="ts">
	/**
	 * @prop themes {readonly ThemeOption[]}
	 * @prop seasonal seasonal="false" leaves out the season button (shown while window.kern.season.set made a set active).
	 * @prop themeControl theme-control="false" shows only the season button: no toggle, no menu, and data-theme and the persist key are left alone. Nothing renders while no set is active.
	 * @prop size size="sm" makes the toggle, the menu and the season button as high as a small k-button (default md).
	 * @event change {string} Id of the theme the user picked.
	 * @event decorations {boolean} The user flipped the decorations switch of the season card (true = show).
	 */
	import ThemeToggle from '../lib/components/ThemeToggle.svelte';
	import { emit } from './form.js';
	/* themes: JSON list of {id,label}; default = light/dark pair of the current brand.
	 * target: CSS selector of the element whose data-theme is switched (default <html>). */
	let { themes, value = $bindable(), target, persist, followSystem = false, label, seasonal, themeControl, size } = $props();
	const host = $host();
	const offerSeason = $derived(seasonal !== false && seasonal !== 'false');
	const showControl = $derived(themeControl !== false && themeControl !== 'false');
</script>

<ThemeToggle
	{themes}
	bind:value
	{target}
	{persist}
	{followSystem}
	{label}
	seasonal={offerSeason}
	themeControl={showControl}
	size={size === 'sm' ? 'sm' : 'md'}
	onchange={(id: string) => emit(host, 'change', id)}
	ondecorations={(visible: boolean) => emit(host, 'decorations', visible)}
/>
