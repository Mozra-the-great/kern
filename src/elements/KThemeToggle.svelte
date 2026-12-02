<svelte:options
	customElement={{
		props: {
			themes: { type: 'Array' },
			value: { type: 'String', reflect: true },
			target: { type: 'String' },
			persist: { type: 'String' },
			followSystem: { type: 'Boolean', attribute: 'follow-system' },
			label: { type: 'String' },
			seasonal: { type: 'String' }
		}
	}}
/>

<script lang="ts">
	/**
	 * @prop themes {readonly ThemeOption[]}
	 * @prop seasonal seasonal="false" leaves out the season button (shown while window.kern.season.set made a set active).
	 * @event change {string} Id of the theme the user picked.
	 * @event decorations {boolean} The user flipped the decorations switch of the season card (true = show).
	 */
	import ThemeToggle from '../lib/components/ThemeToggle.svelte';
	import { emit } from './form.js';
	/* themes: JSON list of {id,label}; default = light/dark pair of the current brand.
	 * target: CSS selector of the element whose data-theme is switched (default <html>). */
	let { themes, value = $bindable(), target, persist, followSystem = false, label, seasonal } = $props();
	const host = $host();
	const offerSeason = $derived(seasonal !== false && seasonal !== 'false');
</script>

<ThemeToggle
	{themes}
	bind:value
	{target}
	{persist}
	{followSystem}
	{label}
	seasonal={offerSeason}
	onchange={(id: string) => emit(host, 'change', id)}
	ondecorations={(visible: boolean) => emit(host, 'decorations', visible)}
/>
