<script lang="ts">
	import { normaliseScale } from './mascots.js';
	import { isStickerName, stickerGrid, stickerUrl, type StickerName } from './sticker-art.js';

	interface Props {
		/** The sticker: one of `STICKER_NAMES` (`qr`, `pdf-merge`). Anything else draws nothing. */
		name: StickerName;
		/** URL of the SVG file (same origin, a file, not a `data:` URI). Wins over `base`. */
		src?: string | undefined;
		/** URL where the `assets/code/` folder is served; with `name` it gives the file URL. */
		base?: string | undefined;
		/** Whole CSS pixels per art pixel (fractions are cut off, minimum 1). */
		scale?: number | undefined;
		/** Scale on phones (max-width 760px); defaults to `scale`. */
		compactScale?: number | undefined;
		/** Text alternative; leave unset for the usual decorative sticker (hidden from assistive tech). */
		label?: string | undefined;
		/**
		 * Stand on the stage (#194): paint `--k-bg-stage` behind the sticker and draw the theme's outline
		 * (`--k-stage-outline`, `--k-stage-outline-w`; Code: 2px white) around its silhouette. Default `false`.
		 */
		stage?: boolean | undefined;
		class?: string | undefined;
	}

	let { name, src, base, scale = 4, compactScale, label, stage, class: cls = '' }: Props = $props();

	// A plain-JS caller may pass a name that is not a sticker: nothing is drawn, nothing throws.
	const known = $derived(isStickerName(name));
	const grid = $derived(known ? stickerGrid(name) : undefined);
	const url = $derived(src ?? (known && base !== undefined ? stickerUrl(base, name) : undefined));
	const factor = $derived(normaliseScale(scale));
	const compactFactor = $derived(compactScale === undefined ? factor : normaliseScale(compactScale));
	const cols = $derived(grid?.cols ?? 0);
	const rows = $derived(grid?.rows ?? 0);
	const decorative = $derived(label === undefined || label === '');
</script>

<span
	class="k-sticker {cls}"
	data-sticker={known ? name : undefined}
	data-stage={stage === true ? '' : undefined}
	style:--cols={cols}
	style:--rows={rows}
	style:--scale={factor}
	style:--scale-compact={compactFactor}
>
	{#if url !== undefined && known}
		<img
			src={url}
			alt={decorative ? '' : label}
			aria-hidden={decorative ? 'true' : undefined}
			width={cols * factor}
			height={rows * factor}
			decoding="async"
			draggable="false"
		/>
	{/if}
</span>

<style>
	/* The art keeps its own colours (it is drawn for a dark panel and never follows the theme); only the
	   optional stage reads tokens. A sticker is a picture, never a control: no focus, no pointer behaviour. */
	.k-sticker {
		/* content-box: the stage's padding adds to the art's own size, whatever the page sets. */
		box-sizing: content-box;
		display: inline-block;
		flex: none;
		vertical-align: bottom;
		width: calc(var(--cols) * var(--scale) * 1px);
		height: calc(var(--rows) * var(--scale) * 1px);
		line-height: 0;
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
		image-rendering: pixelated;
		user-select: none;
	}

	/* The stage (#194): the panel behind the art, with room for the outline. The outline follows the
	   silhouette: hard drop-shadows (no blur), each one shadowing the result of the one before, grow the art
	   to every side and into the corners, a square border as in the design reference (stuff.css .st). The
	   reference's four shadows of the full width copy the art only at 0 and ±width, which leaves gaps where
	   an art pixel is narrower than the outline (a 2px outline at scale 1); two steps per direction, width-1
	   and 1, reach every whole pixel from 0 to the width (exact up to 4px). Whole pixels in, whole pixels
	   out: crisp at every integer scale. A width of 0 (the default) draws nothing. */
	.k-sticker[data-stage] {
		padding: calc(var(--k-stage-pad) + var(--k-stage-outline-w));
		border-radius: var(--k-radius-card);
		background: var(--k-bg-stage);
	}

	[data-stage] img {
		--step-a: max(calc(var(--k-stage-outline-w) - 1px), 0px);
		--step-b: min(var(--k-stage-outline-w), 1px);
		filter: drop-shadow(var(--step-a) 0 0 var(--k-stage-outline)) drop-shadow(calc(var(--step-a) * -1) 0 0 var(--k-stage-outline))
			drop-shadow(var(--step-b) 0 0 var(--k-stage-outline)) drop-shadow(calc(var(--step-b) * -1) 0 0 var(--k-stage-outline))
			drop-shadow(0 var(--step-a) 0 var(--k-stage-outline)) drop-shadow(0 calc(var(--step-a) * -1) 0 var(--k-stage-outline))
			drop-shadow(0 var(--step-b) 0 var(--k-stage-outline)) drop-shadow(0 calc(var(--step-b) * -1) 0 var(--k-stage-outline));
	}

	@media (max-width: 760px) {
		.k-sticker {
			width: calc(var(--cols) * var(--scale-compact) * 1px);
			height: calc(var(--rows) * var(--scale-compact) * 1px);
		}
	}

	/* Forced colours: the stage turns into Canvas (the user agent forces the background) and the art keeps
	   its colours, so the outline takes the system text colour, which always stands out from Canvas. */
	@media (forced-colors: active) {
		.k-sticker[data-stage] {
			background: Canvas;
		}

		[data-stage] img {
			--k-stage-outline: CanvasText;
		}
	}

	/* Print: no panel and no outline (a white border means nothing on paper); the art prints as it is. */
	@media print {
		.k-sticker[data-stage] {
			background: none;
		}

		[data-stage] img {
			filter: none;
		}
	}
</style>
