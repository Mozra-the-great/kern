<svelte:options
	customElement={{
		props: {
			edge: { type: 'String' },
			contained: { type: 'Boolean' }
		}
	}}
/>

<script lang="ts">
	/**
	 * The decoration of the active season set (#184): particles and a corner sprite fixed behind the content
	 * (without edge), or the set's strip in the flow of the page (edge="top" under the header, edge="bottom" above
	 * the footer). Draws nothing until window.kern.season.set(...) (or setSeason) turns a
	 * set on; decorative only (aria-hidden), still under reduced motion, gone under forced colours.
	 * @prop edge top or bottom: the set's strip for that edge; without it the backdrop.
	 * @prop contained The backdrop fills the nearest positioned ancestor instead of the viewport.
	 */
	import SeasonDecor from '../lib/components/SeasonDecor.svelte';
	let { edge, contained = false } = $props();
	const strip = $derived<'top' | 'bottom' | undefined>(edge === 'top' || edge === 'bottom' ? edge : undefined);
</script>

<SeasonDecor edge={strip} contained={contained === true} />

<style>
	:host {
		display: block;
		pointer-events: none;
	}
</style>
