<script lang="ts" module>
	import type { CodeArt, MascotAlias, MascotName } from './mascots.js';

	/** Motion state on `data-motion`: `running`, `paused` (off-screen or hidden tab) or `still`. */
	export type MascotMotion = 'running' | 'paused' | 'still';
	/** A mascot name (`stuffy`), an alias (`axo`, `axolotl`) or the path of any shipped SVG (`tool-stickers/sticker-qr`). */
	export type MascotArt = MascotName | MascotAlias | CodeArt;
</script>

<script lang="ts">
	import { artPath, artUrl, mascotSize, normaliseScale, resolveMascotName, CODE_ART } from './mascots.js';
	import { observeInView } from './motion.svelte.js';
	import { seasonArtUrl } from './season.js';
	import { season } from './season.svelte.js';
	import { accessoryBox } from './seasons.js';

	interface Props {
		/** Shipped art: a mascot name (`stuffy`), an alias (`axo`) or a path under `assets/code/` (`mascots/axo`). Gives the pixel grid, and the URL together with `base`. */
		name?: MascotArt | undefined;
		/** URL of the SVG file (same origin, a file, not a `data:` URI). Wins over `base`. */
		src?: string | undefined;
		/** URL where the `assets/code/` folder is served; with `name` it gives the file URL. */
		base?: string | undefined;
		/** Art pixels across (the SVG `viewBox` width). Needed for art outside the catalogue. */
		cols?: number | undefined;
		/** Art pixels down (the SVG `viewBox` height). */
		rows?: number | undefined;
		/** Whole CSS pixels per art pixel (fractions are cut off, minimum 1). */
		scale?: number | undefined;
		/** Scale on phones (max-width 760px); defaults to `scale`. */
		compactScale?: number | undefined;
		/** `false` shows the still pose only. Reduced-motion users always get the still pose. */
		animated?: boolean | undefined;
		/** Text alternative; leave unset for the usual decorative art (hidden from assistive tech). */
		label?: string | undefined;
		/**
		 * Wear the accessory of the active season set (#184) when one of the nine mascots is drawn and `setSeason`
		 * made a set active (Santa hat, bunny ears …). Default `true`; nothing changes before `setSeason` is called
		 * or after the visitor switched the decorations off. `false` keeps the plain art.
		 */
		seasonal?: boolean | undefined;
		class?: string | undefined;
	}

	let { name, src, base, cols, rows, scale = 8, compactScale, animated = true, label, seasonal = true, class: cls = '' }: Props = $props();

	const path = $derived(name === undefined ? undefined : artPath(name));
	/** `data-mascot`: the canonical name for a mascot or an alias, the given path otherwise. */
	const mark = $derived(name === undefined ? undefined : (resolveMascotName(name) ?? name));
	const grid = $derived(path === undefined ? undefined : CODE_ART[path]);
	const width = $derived(normaliseScale(cols ?? grid?.cols ?? 0));
	const height = $derived(normaliseScale(rows ?? grid?.rows ?? 0));
	const url = $derived(src ?? (base !== undefined && path !== undefined ? artUrl(base, path) : undefined));
	const factor = $derived(normaliseScale(scale));
	const compactFactor = $derived(compactScale === undefined ? factor : normaliseScale(compactScale));
	// Intrinsic size: reserves the box before any CSS or image arrives (no layout shift).
	const size = $derived(mascotSize({ cols: width, rows: height }, factor));
	// eslint-disable-next-line @typescript-eslint/no-unnecessary-boolean-literal-compare -- plain-JS callers may pass null, which keeps the motion
	const moving = $derived(animated !== false);

	// The season accessory: one of the nine mascots, a set active, decorations on and a URL for the art (own `base`
	// first, else the one given to setSeason). Placed in art pixels; space above the art is reserved for the part of
	// it that rises over the head, so it never covers what stands above the mascot.
	const page = $derived(season());
	const cast = $derived(name === undefined ? undefined : resolveMascotName(name));
	const accessory = $derived(
		// eslint-disable-next-line @typescript-eslint/no-unnecessary-boolean-literal-compare -- plain-JS callers may pass null, which keeps the default
		seasonal !== false && cast !== undefined && page.day !== undefined && page.decorations ? accessoryBox(cast, page.day.set) : undefined
	);
	const accessoryUrl = $derived(accessory === undefined ? undefined : seasonArtUrl(base ?? page.base, accessory.art));
	const lift = $derived(
		accessory === undefined || accessoryUrl === undefined ? 0 : Math.max(0, Math.ceil(accessory.bottom + accessory.height - height))
	);

	/** `bind:this` sets this to `null` on unmount: guard with `== null`. */
	let host: HTMLSpanElement | null | undefined = $state();
	let inView = $state(true);
	let pageVisible = $state(true);

	// Hidden tab: stop the idle motion (the animation clock must not run for nobody).
	$effect(() => {
		if (!moving) return;
		const sync = (): void => {
			pageVisible = document.visibilityState !== 'hidden';
		};
		sync();
		document.addEventListener('visibilitychange', sync);
		return () => document.removeEventListener('visibilitychange', sync);
	});

	// Off-screen: one observer callback per crossing, nothing per frame. Without
	// IntersectionObserver the art simply keeps running.
	$effect(() => {
		const el = host;
		if (!moving || el == null) return;
		const stop = observeInView(el, (visible) => (inView = visible));
		return () => {
			stop();
			inView = true;
		};
	});

	const motion: MascotMotion = $derived(!moving ? 'still' : inView && pageVisible ? 'running' : 'paused');
</script>

<span
	bind:this={host}
	class="k-mascot {cls}"
	data-mascot={mark}
	data-motion={motion}
	style:--cols={width}
	style:--rows={height}
	style:--scale={factor}
	style:--scale-compact={compactFactor}
	style:--lift={lift === 0 ? undefined : lift}
	data-accessory={accessory === undefined || accessoryUrl === undefined ? undefined : accessory.art}
>
	<!-- Keyed by the accessory, so art and accessory start their bob together and stay in step. -->
	{#key accessoryUrl}
		{#if url !== undefined}
			<img
				src={url}
				alt={label ?? ''}
				aria-hidden={label === undefined ? 'true' : undefined}
				width={size.width}
				height={size.height}
				decoding="async"
				draggable="false"
			/>
		{/if}
		{#if accessory !== undefined && accessoryUrl !== undefined}
			<img
				class="accessory"
				src={accessoryUrl}
				alt=""
				aria-hidden="true"
				style:--x={accessory.x}
				style:--y={accessory.bottom}
				style:--w={accessory.width}
				style:--h={accessory.height}
				decoding="async"
				draggable="false"
			/>
		{/if}
	{/key}
</span>

<style>
	.k-mascot {
		position: relative;
		/* content-box: the reserved space above the art adds to the art's own size, whatever the page sets. */
		box-sizing: content-box;
		display: inline-block;
		flex: none;
		vertical-align: bottom;
		width: calc(var(--cols) * var(--scale) * 1px);
		height: calc(var(--rows) * var(--scale) * 1px);
		padding-block-start: calc(var(--lift, 0) * var(--scale) * 1px);
		line-height: 0;
	}

	/* The season accessory (#184), in art pixels of the mascot: on the head, bobbing with it. */
	.accessory {
		position: absolute;
		left: calc(var(--x) * var(--scale) * 1px);
		bottom: calc(var(--y) * var(--scale) * 1px);
		width: calc(var(--w) * var(--scale) * 1px);
		height: calc(var(--h) * var(--scale) * 1px);
		pointer-events: none;
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
		image-rendering: pixelated;
		user-select: none;
	}

	/* Two poses, switched in one step (stuffcloud ADR 0008). A transform animation runs without
	   layout or paint work and never moves anything else on the page. */
	[data-motion='running'] img,
	[data-motion='paused'] img {
		animation: k-mascot-bob var(--k-mascot-bob-period, 1.2s) steps(1) infinite;
	}

	[data-motion='paused'] img {
		animation-play-state: paused;
	}

	@keyframes k-mascot-bob {
		0%,
		49% {
			transform: translateY(0);
		}

		50%,
		100% {
			transform: translateY(calc(var(--k-mascot-bob-offset, 4px) * -1));
		}
	}

	@media (max-width: 760px) {
		.k-mascot {
			width: calc(var(--cols) * var(--scale-compact) * 1px);
			height: calc(var(--rows) * var(--scale-compact) * 1px);
			padding-block-start: calc(var(--lift, 0) * var(--scale-compact) * 1px);
		}
		.accessory {
			left: calc(var(--x) * var(--scale-compact) * 1px);
			bottom: calc(var(--y) * var(--scale-compact) * 1px);
			width: calc(var(--w) * var(--scale-compact) * 1px);
			height: calc(var(--h) * var(--scale-compact) * 1px);
		}
	}

	/* Forced colours: the accessory is season decoration and goes, like the rest of it (SeasonDecor). */
	@media (forced-colors: active) {
		.accessory {
			display: none;
		}
	}

	/* Everything stops under prefers-reduced-motion (WCAG 2.3.3): the still pose. Decided in CSS,
	   so it follows a change of the setting without a reload. */
	@media (prefers-reduced-motion: reduce) {
		[data-motion] img {
			animation: none;
		}
	}
</style>
