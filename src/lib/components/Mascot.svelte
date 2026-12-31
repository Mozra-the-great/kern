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
	import { seasonArtUrl, seasonSrc } from './season-art.js';
	import { season } from './season.svelte.js';
	import { accessoryBox, SEASON_ART } from './seasons.js';

	interface Props {
		/** Shipped art: a mascot name (`stuffy`), an alias (`axo`) or a path under `assets/code/` (`mascots/axo`). Gives the pixel grid, and the URL together with `base`. */
		name?: MascotArt | undefined;
		/**
		 * URL of the SVG file (same origin, a file, not a `data:` URI). Wins over `base`. A picture of your own under the name
		 * of a mascot, with `cols` and `rows` that are not those of the shipped one, never dresses for the season.
		 */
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
		 * Dress for the active season set (#184) when one of the nine mascots is drawn and `setSeason` made a set
		 * active: Stuffy shows his costume of the set (#283, a larger picture, so the box grows with it), the other
		 * eight wear its accessory (Santa hat, bunny ears …). Default `true`; nothing changes before `setSeason` is
		 * called or after the visitor switched the decorations off. `false` keeps the plain art.
		 */
		seasonal?: boolean | undefined;
		/**
		 * Stand on the stage (#194): paint `--k-bg-stage` behind the art and draw the theme's outline
		 * (`--k-stage-outline`, `--k-stage-outline-w`; Code: 2px white) around its silhouette, costume or season
		 * accessory included. Default `false`.
		 */
		stage?: boolean | undefined;
		class?: string | undefined;
	}

	let {
		name,
		src,
		base,
		cols,
		rows,
		scale = 8,
		compactScale,
		animated = true,
		label,
		seasonal = true,
		stage,
		class: cls = ''
	}: Props = $props();

	const path = $derived(name === undefined ? undefined : artPath(name));
	/** `data-mascot`: the canonical name for a mascot or an alias, the given path otherwise. */
	const mark = $derived(name === undefined ? undefined : (resolveMascotName(name) ?? name));
	const plainUrl = $derived(src ?? (base !== undefined && path !== undefined ? artUrl(base, path) : undefined));
	const shipped = $derived(path === undefined ? undefined : CODE_ART[path]);
	/** Another picture than the shipped one: its own file with its own grid. Costume and hat are drawn for the shipped one. */
	const own = $derived(src !== undefined && ((cols ?? shipped?.cols) !== shipped?.cols || (rows ?? shipped?.rows) !== shipped?.rows));

	// The season (#184): one of the nine mascots, a set active and the decorations on. The art comes from the own `base`
	// first, else from the source given to setSeason.
	const page = $derived(season());
	const cast = $derived(name === undefined ? undefined : resolveMascotName(name));
	const set = $derived(
		// eslint-disable-next-line @typescript-eslint/no-unnecessary-boolean-literal-compare -- plain-JS callers may pass null, which keeps the default
		seasonal !== false && !own && cast !== undefined && page.decorations ? page.day?.set : undefined
	);
	const artSource = $derived(base ?? page.base);

	// Stuffy's costume (#283) replaces the picture. It has a grid of its own, larger than the plain one, so the box grows with
	// it and nothing around the mascot is covered; Stuffy stands in the middle of its lower edge. Without a picture to replace,
	// or when the source has no costume, there is none.
	const costume = $derived(cast === 'stuffy' && set !== undefined && plainUrl !== undefined ? SEASON_ART[set].outfit : undefined);
	const costumeUrl = $derived(costume === undefined ? undefined : seasonArtUrl(artSource, costume));
	const outfit = $derived(costumeUrl === undefined ? undefined : costume);

	const grid = $derived(outfit === undefined ? { cols: cols ?? shipped?.cols ?? 0, rows: rows ?? shipped?.rows ?? 0 } : CODE_ART[outfit]);
	const width = $derived(normaliseScale(grid.cols));
	const height = $derived(normaliseScale(grid.rows));
	const factor = $derived(normaliseScale(scale));
	const compactFactor = $derived(compactScale === undefined ? factor : normaliseScale(compactScale));
	// Intrinsic size: reserves the box before any CSS or image arrives (no layout shift).
	const size = $derived(mascotSize({ cols: width, rows: height }, factor));
	// eslint-disable-next-line @typescript-eslint/no-unnecessary-boolean-literal-compare -- plain-JS callers may pass null, which keeps the motion
	const moving = $derived(animated !== false);

	// The season accessory, for every mascot without a costume. Placed in art pixels; space above the art is reserved for
	// the part of it that rises over the head, so it never covers what stands above the mascot.
	const accessory = $derived(outfit === undefined && set !== undefined && cast !== undefined ? accessoryBox(cast, set) : undefined);
	const accessoryUrl = $derived(accessory === undefined ? undefined : seasonArtUrl(artSource, accessory.art));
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
	data-outfit={outfit}
	data-stage={stage === true ? '' : undefined}
>
	{#if stage === true}
		<!-- On the stage the box is the panel, and the art box inside it holds the art and its accessory, outlined
		     together, so the outline follows the shape of both and never runs between hat and head. -->
		<span class="art">{@render pictures()}</span>
	{:else}
		{@render pictures()}
	{/if}
</span>

{#snippet pictures()}
	<!-- Keyed by what the season puts on: art and accessory start their bob together and stay in step, and no picture stands
	     in the box of the next one until that is loaded. The costume has a branch of its own, because hydration keeps the
	     `src` of an image: a visitor who has switched the decorations off gets another image, not the costume of the server. -->
	{#key costumeUrl ?? accessoryUrl}
		{#if costumeUrl !== undefined}
			{@render picture(costumeUrl)}
		{:else if plainUrl !== undefined}
			{@render picture(plainUrl)}
		{/if}
		{#if accessory !== undefined && accessoryUrl !== undefined}
			<!-- svelte-ignore hydration_attribute_changed -->
			<img
				class="accessory"
				src={accessoryUrl}
				use:seasonSrc={accessoryUrl}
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
{/snippet}

{#snippet picture(url: string)}
	<!-- svelte-ignore hydration_attribute_changed -->
	<img
		src={url}
		use:seasonSrc={url}
		alt={label ?? ''}
		aria-hidden={label === undefined ? 'true' : undefined}
		width={size.width}
		height={size.height}
		decoding="async"
		draggable="false"
	/>
{/snippet}

<style>
	/* The art box: the mascot itself, or the inner .art on the stage. */
	.k-mascot,
	.art {
		position: relative;
		/* content-box: the reserved space above the art adds to the art's own size, whatever the page sets. */
		box-sizing: content-box;
		width: calc(var(--cols) * var(--scale) * 1px);
		height: calc(var(--rows) * var(--scale) * 1px);
		padding-block-start: calc(var(--lift, 0) * var(--scale) * 1px);
	}

	.k-mascot {
		display: inline-block;
		flex: none;
		vertical-align: bottom;
		line-height: 0;
	}

	/* The stage (#194): the panel around the art box, with room for the outline and, above, for the bob. The
	   outline follows the silhouette of art and accessory together: hard drop-shadows (no blur) on the art
	   box, each one shadowing the result of the one before, grow its painted pixels to every side and into
	   the corners, a square border as in the design reference (stuff.css .st). The reference's four shadows
	   of the full width copy the art only at 0 and ±width, which leaves gaps where an art pixel is narrower
	   than the outline (a 2px outline at scale 1); two steps per direction, width-1 and 1, reach every whole
	   pixel from 0 to the width (exact up to 4px). Whole pixels in, whole pixels out: crisp at every integer
	   scale, and it moves with the bob. A width of 0 (the default) draws nothing. */
	.k-mascot[data-stage] {
		width: auto;
		height: auto;
		padding: calc(var(--k-stage-pad) + var(--k-stage-outline-w));
		padding-block-start: calc(var(--k-stage-pad) + var(--k-stage-outline-w) + var(--k-mascot-bob-offset, 4px));
		border-radius: var(--k-radius-card);
		background: var(--k-bg-stage);
	}

	.art {
		--step-a: max(calc(var(--k-stage-outline-w) - 1px), 0px);
		--step-b: min(var(--k-stage-outline-w), 1px);
		display: block;
		filter: drop-shadow(var(--step-a) 0 0 var(--k-stage-outline)) drop-shadow(calc(var(--step-a) * -1) 0 0 var(--k-stage-outline))
			drop-shadow(var(--step-b) 0 0 var(--k-stage-outline)) drop-shadow(calc(var(--step-b) * -1) 0 0 var(--k-stage-outline))
			drop-shadow(0 var(--step-a) 0 var(--k-stage-outline)) drop-shadow(0 calc(var(--step-a) * -1) 0 var(--k-stage-outline))
			drop-shadow(0 var(--step-b) 0 var(--k-stage-outline)) drop-shadow(0 calc(var(--step-b) * -1) 0 var(--k-stage-outline));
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
		.k-mascot,
		.art {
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

	/* Forced colours: the accessory is season decoration and goes, like the rest of it (SeasonDecor); a
	   costume is the picture of the mascot itself and stays. The stage turns into Canvas and the art keeps
	   its colours, so the outline takes the system text colour, which always stands out from Canvas. */
	@media (forced-colors: active) {
		.accessory {
			display: none;
		}

		.k-mascot[data-stage] {
			background: Canvas;
		}

		[data-stage] .art {
			--k-stage-outline: CanvasText;
		}
	}

	/* Print: no panel and no outline (a white border means nothing on paper), and no accessory, which is season decoration; the art
	   prints as it is. */
	@media print {
		.accessory {
			display: none;
		}

		.k-mascot[data-stage] {
			background: none;
		}

		[data-stage] .art {
			filter: none;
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
