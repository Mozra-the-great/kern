<svelte:options
	customElement={{
		props: {
			name: { type: 'String' },
			size: { type: 'String' },
			label: { type: 'String' }
		}
	}}
/>

<script lang="ts">
	/**
	 * One of kern's signs (a house, a bell, a bin) in the colour of the text around it, drawn in the style of the theme.
	 * Each sign is a small file of its own (folder chunks/), loaded when the page shows it for the first time.
	 * @prop name {IconName} The sign, e.g. search, settings or bell; an unknown name leaves the box empty.
	 * @prop size {'xs' | 'sm' | 'md' | 'lg' | number} A size of the theme (default md: in buttons and menus), or a number of CSS pixels.
	 * @prop label What the sign says, where no text beside it does; without it the sign is decoration (aria-hidden).
	 */
	import Icon from '../lib/components/Icon.svelte';
	import { ICON_LOADERS } from '../lib/icons/signs/load.js';
	import type { IconArt } from '../lib/icons/types.js';
	let { name, size, label } = $props();
	const NONE: IconArt = {};
	let icon: IconArt = $state.raw(NONE);
	$effect(() => {
		const wanted = String(name ?? '');
		const load = Object.hasOwn(ICON_LOADERS, wanted) ? ICON_LOADERS[wanted as keyof typeof ICON_LOADERS] : undefined;
		if (load === undefined) {
			icon = NONE;
			return;
		}
		// A sign that arrives after the next one was asked for is not shown; until then the last one stays.
		let asked = true;
		load().then(
			(art) => {
				if (asked) icon = art;
			},
			() => {
				if (asked) icon = NONE;
				console.warn(`kern: the sign "${wanted}" did not load. Serve the folder chunks/ of dist-elements beside the script.`);
			}
		);
		return () => (asked = false);
	});
	const NAMED = ['xs', 'sm', 'md', 'lg'] as const;
	const measure = $derived(NAMED.find((s) => s === size) ?? (Number(size) > 0 ? Number(size) : 'md'));
</script>

<Icon {icon} size={measure} label={label ?? undefined} />

<style>
	:host {
		display: inline-flex;
		flex: none;
		vertical-align: middle;
	}
</style>
