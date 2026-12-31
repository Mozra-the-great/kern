<script lang="ts">
	import { CODE_ART, type CodeArt } from './code-art.js';
	import { cssUrl, seasonArtUrl, seasonSrc } from './season-art.js';
	import { season } from './season.svelte.js';
	import { seasonArtOf } from './seasons.js';

	interface Props {
		/**
		 * Without `edge` (the backdrop): particles and the corner sprite of the active set, fixed behind the content.
		 * `top` or `bottom`: the set's strip, in the flow of the page; put one under the header (`top`) and one above
		 * the footer (`bottom`): each draws only when the set's strip belongs to that edge.
		 */
		edge?: 'top' | 'bottom' | undefined;
		/** The backdrop fills its nearest positioned ancestor instead of the viewport (a preview box). */
		contained?: boolean | undefined;
		class?: string | undefined;
	}

	let { edge, contained = false, class: cls = '' }: Props = $props();

	const page = $derived(season());
	// Off, no set today or switched off by the visitor: nothing at all.
	const active = $derived(page.day !== undefined && page.decorations ? page.day : undefined);
	const look = $derived(active === undefined ? undefined : seasonArtOf(active));
	// Each piece needs a URL: a piece the art source has no URL for is left out.
	const backdrop = $derived(edge !== 'top' && edge !== 'bottom');
	const particles = $derived(backdrop ? piece(look?.particles) : undefined);
	const corner = $derived(backdrop ? piece(look?.corner) : undefined);
	const strip = $derived(look?.strip !== undefined && look.strip.edge === edge ? piece(look.strip) : undefined);
	/** Room for the set's strip under the header, with a gap: behind a page, a corner piece starts below it (Advent's wreath below the garland). */
	const under = $derived(look?.strip?.edge === 'top' ? CODE_ART[look.strip.art].rows * look.strip.scale + 16 : 0);

	function piece<T extends { readonly art: CodeArt }>(value: T | undefined): (T & { readonly url: string }) | undefined {
		if (value === undefined) return undefined;
		const url = seasonArtUrl(page.base, value.art);
		return url === undefined ? undefined : { ...value, url };
	}
	/** The smaller particle layer moves one tile (400px) per `seconds`; the larger one (480px, 6 CSS px per art px) at the same speed. */
	const SMALL = 400;
	const LARGE = 480;
</script>

{#if active !== undefined && (particles !== undefined || corner !== undefined)}
	<div class="k-season-decor backdrop {cls}" class:contained data-season={active.set} aria-hidden="true">
		{#if particles !== undefined}
			{#each [SMALL, LARGE] as tile (tile)}
				<div
					class="layer"
					data-motion={particles.motion}
					style:--tile="{tile}px"
					style:background-image={cssUrl(particles.url)}
					style:animation-duration="{(particles.seconds * tile) / SMALL}s"
				></div>
			{/each}
		{/if}
		{#if corner !== undefined}
			<!-- svelte-ignore hydration_attribute_changed -->
			<img
				class="corner"
				data-side={corner.side}
				data-hangs={corner.hangs === true ? '' : undefined}
				style:--under={under === 0 ? undefined : `${String(under)}px`}
				src={corner.url}
				use:seasonSrc={corner.url}
				alt=""
				width={CODE_ART[corner.art].cols * corner.scale}
				height={CODE_ART[corner.art].rows * corner.scale}
				decoding="async"
				draggable="false"
			/>
		{/if}
	</div>
{:else if active !== undefined && strip !== undefined}
	{@const grid = CODE_ART[strip.art]}
	<div
		class="k-season-decor strip {cls}"
		data-season={active.set}
		data-edge={strip.edge}
		aria-hidden="true"
		style:height="{grid.rows * strip.scale}px"
		style:background-image={cssUrl(strip.url)}
		style:background-size="{grid.cols * strip.scale}px {grid.rows * strip.scale}px"
	></div>
{/if}

<style>
	/* Decoration only: no token decides a colour here (the art keeps its own), nothing takes focus or pointer
	   input, and nothing lies on top of the content. */
	.k-season-decor {
		pointer-events: none;
		user-select: none;
	}

	/* Behind the content: fixed to the viewport at z-index -1, so it sits on the page background and under
	   everything in the flow. `contained` keeps it inside a positioned box. */
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: -1;
		overflow: hidden;
	}
	.backdrop.contained {
		position: absolute;
	}

	/* A tile of particles repeated over an area one tile larger than the box, moved by one tile and back to
	   the start: a seamless loop that only animates `transform`. */
	.layer {
		position: absolute;
		inset: calc(var(--tile) * -1) 0 0 calc(var(--tile) * -1);
		background-repeat: repeat;
		background-size: var(--tile) var(--tile);
		image-rendering: pixelated;
		opacity: 0.7;
		animation-name: k-season-fall;
		animation-timing-function: linear;
		animation-iteration-count: infinite;
	}
	.layer + .layer {
		background-position: 137px 211px;
	}
	.layer[data-motion='drift'] {
		animation-name: k-season-drift;
	}
	@keyframes k-season-fall {
		to {
			transform: translate(0, var(--tile));
		}
	}
	@keyframes k-season-drift {
		to {
			transform: translate(var(--tile), var(--tile));
		}
	}

	.corner {
		position: absolute;
		top: calc(80px + var(--under, 0px));
		inset-inline-end: var(--k-space-6);
		display: block;
		image-rendering: pixelated;
	}
	.corner[data-side='start'] {
		inset-inline: var(--k-space-6) auto;
	}
	.contained .corner {
		top: var(--k-space-4);
	}
	/* On a thread: from the upper edge, behind the header if there is one. */
	.corner[data-hangs] {
		top: 0;
	}

	/* The strip is in the flow: it takes its own height and never covers what is above or below it. */
	.strip {
		display: block;
		width: 100%;
		background-repeat: repeat-x;
		image-rendering: pixelated;
	}
	.strip[data-edge='top'] {
		background-position: left top;
	}
	.strip[data-edge='bottom'] {
		background-position: left bottom;
	}

	/* Still under reduced motion (WCAG 2.3.3), decided in CSS so a change of the setting applies at once. */
	@media (prefers-reduced-motion: reduce) {
		.layer {
			animation: none;
		}
	}

	/* Forced colours: the system palette replaces the page's colours, and fixed-colour art would only add
	   noise there. The decoration goes; nothing of meaning goes with it. */
	@media (forced-colors: active) {
		.k-season-decor {
			display: none;
		}
	}

	@media print {
		.k-season-decor {
			display: none;
		}
	}
</style>
