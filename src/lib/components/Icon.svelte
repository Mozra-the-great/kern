<script lang="ts">
	import type { IconArt, IconPart } from '../icons/types.js';
	import { ART_STYLES, type ArtStyle } from './art-styles.js';

	interface Props {
		/** The sign: a constant of `@mozra-the-great/kern/icons` (`iconSearch`), or one of your own in the same form. */
		icon: IconArt;
		/**
		 * A size of the theme: `xs` beside small print, `sm` in fields, `md` (default) in buttons and menus, `lg` alone (`--k-icon-xs` …
		 * `--k-icon-lg`). A number is CSS pixels, the same in every theme.
		 */
		size?: 'xs' | 'sm' | 'md' | 'lg' | number | undefined;
		/** What the sign says. Only where no text beside it does: without a label the sign is decoration and assistive technology skips it. */
		label?: string | undefined;
		/** Mirror the sign where text runs from right to left. Default: whatever the sign asks for (an arrow back does). */
		mirror?: boolean | undefined;
		class?: string | undefined;
	}
	let { icon, size = 'md', label, mirror, class: cls = '' }: Props = $props();

	/*
	 * One drawing per style, all in the same <svg>, and the theme turns on its own (`--k-icon-<style>` is a `display` value): right on the
	 * server, in a nested theme and in a shadow root, without a script that has to know the theme. A plain-JS caller may pass no sign at
	 * all: then the box stays empty and nothing throws.
	 */
	const drawings = $derived.by((): readonly (readonly [style: ArtStyle | undefined, parts: readonly IconPart[]])[] => {
		const first = ART_STYLES.find((style) => icon?.[style] !== undefined);
		const spare = first === undefined ? undefined : icon[first];
		if (spare === undefined) return [];
		if (ART_STYLES.every((style) => style === first || icon[style] === undefined)) return [[undefined, spare]];
		return ART_STYLES.map((style) => [style, icon[style] ?? spare]);
	});
	const named = $derived(typeof size === 'string' ? size : undefined);
	const pixels = $derived(typeof size === 'number' ? size : undefined);
	const decorative = $derived(label === undefined || label === '');
</script>

<svg
	class="k-icon {cls}"
	viewBox="0 0 24 24"
	width={pixels}
	height={pixels}
	data-size={named}
	data-mirror={(mirror ?? icon?.mirror) === true ? '' : undefined}
	role={decorative ? undefined : 'img'}
	aria-label={decorative ? undefined : label}
	aria-hidden={decorative ? 'true' : undefined}
>
	{#each drawings as [style, parts] (style)}{#each parts as [d, line], i (i)}<path
				{d}
				data-style={style}
				stroke-width={line || undefined}
				fill-rule={line === 0 ? 'evenodd' : undefined}
			/>{/each}{/each}
</svg>

<style>
	.k-icon {
		display: inline-block;
		flex: none;
		vertical-align: middle;
		fill: currentColor;
	}
	.k-icon[data-size='xs'] {
		width: var(--k-icon-xs);
		height: var(--k-icon-xs);
	}
	.k-icon[data-size='sm'] {
		width: var(--k-icon-sm);
		height: var(--k-icon-sm);
	}
	.k-icon[data-size='md'] {
		width: var(--k-icon-md);
		height: var(--k-icon-md);
	}
	.k-icon[data-size='lg'] {
		width: var(--k-icon-lg);
		height: var(--k-icon-lg);
	}
	/* `scale` and not `transform`: a component may turn the sign as well (the angle of an open list). */
	.k-icon[data-mirror]:dir(rtl) {
		scale: -1 1;
	}
	.k-icon > :global([stroke-width]) {
		fill: none;
		stroke: currentColor;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	/* One of the four shows: the tokens hold a `display` value, a theme turns on its own. */
	.k-icon > :global([data-style='code']) {
		display: var(--k-icon-code);
		stroke-linecap: butt;
		stroke-linejoin: miter;
		shape-rendering: crispEdges;
	}
	.k-icon > :global([data-style='pop']) {
		display: var(--k-icon-pop);
	}
	.k-icon > :global([data-style='line']) {
		display: var(--k-icon-line);
	}
	.k-icon > :global([data-style='flower']) {
		display: var(--k-icon-flower);
	}
</style>
