<script lang="ts">
	import Popover from './Popover.svelte';
	import { fill } from './data-utils.js';
	import { seasonArtUrl } from './season-art.js';
	import { setSeasonDecorations } from './season-state.js';
	import { season } from './season.svelte.js';
	import { seasonArtOf, type SeasonDay } from './seasons.js';
	import type { KernStrings } from './strings.js';
	import Switch from './Switch.svelte';
	import { fillThemeText } from './theme-texts.js';
	import { themeTexts } from './theme-texts.svelte.js';

	/*
	 * The season button of ThemeToggle with its card (#184). Internal and part of the season kit (season-kit.ts):
	 * ThemeToggle gets it through the slot and must not import it (#257).
	 */
	interface Props {
		/** The active set. */
		day: SeasonDay;
		/** The texts are props, read from the catalogue by ThemeToggle, so `setSeason` does not bring the whole catalogue. */
		setNames: KernStrings['themeToggle']['seasons'];
		/** Accessible name of the button, with `{name}`. */
		labelText: string;
		decorationsLabel: string;
		/** As high as a small Button (ThemeToggle `size="sm"`). */
		compact?: boolean | undefined;
		/** Called when the user flips the decorations switch (`true` = show). */
		ondecorations?: ((visible: boolean) => void) | undefined;
		class?: string | undefined;
	}
	let { day, setNames, labelText, decorationsLabel, compact = false, ondecorations, class: cls = '' }: Props = $props();

	const page = $derived(season());
	const name = $derived(setNames[day.set]);
	// The accessible name starts with the visible text (the set name), WCAG 2.5.3 Label in Name.
	const label = $derived(fill(labelText, { name }));
	const facts = $derived.by(() => {
		const { first, second } = themeTexts()[day.set];
		return [first, fillThemeText(second, { lit: day.candles, total: 4 })];
	});
	const icon = $derived(seasonArtUrl(page.base, seasonArtOf(day).icon));

	function showDecorations(visible: boolean): void {
		setSeasonDecorations(visible);
		ondecorations?.(visible);
	}
</script>

<Popover
	{label}
	placement="bottom-end"
	class="k-theme-season{compact ? ' k-theme-season-sm' : ''}{cls ? ` ${cls}` : ''}"
	triggerVariant="secondary"
>
	{#snippet trigger()}
		{#if icon !== undefined}<img class="season-icon" src={icon} alt="" width="24" height="24" draggable="false" />{/if}<span
			class="season-name"
		>
			{name}
		</span>
	{/snippet}
	<div class="season-card" data-season={day.set}>
		<p class="season-title">{name}</p>
		<ul class="season-facts">
			{#each facts as fact, i (i)}<li>{fact}</li>{/each}
		</ul>
		<Switch label={decorationsLabel} bind:checked={() => page.decorations, (v: boolean) => showDecorations(v)} />
	</div>
</Popover>

<style>
	/* The season button (#184): the set's pixel icon and name; the card holds the facts and the switch. */
	/* inline-flex, not Popover's inline-block: the wrapper then is exactly as high as the trigger, whatever the font's line box. */
	:global(div.k-popover.k-theme-season) {
		display: inline-flex;
		max-width: 100%;
		vertical-align: middle;
	}
	/* Never below the touch target (Popover's own height is --k-control-h); a long set name wraps instead of overflowing 320 px. */
	:global(.k-popover.k-theme-season > .trigger) {
		min-height: max(var(--k-control-h), var(--k-tap-target));
		max-width: 100%;
		padding-block: var(--k-space-1);
	}
	:global(.k-popover.k-theme-season.k-theme-season-sm > .trigger) {
		min-height: max(var(--k-control-h-sm), var(--k-tap-target));
		padding-inline: var(--k-space-3);
	}
	.season-icon {
		flex: none;
		width: 24px;
		height: 24px;
		object-fit: contain;
		image-rendering: pixelated;
	}
	.season-name {
		overflow-wrap: anywhere;
		text-align: start;
	}
	.season-card {
		display: flex;
		flex-direction: column;
		gap: var(--k-space-3);
		max-width: 320px;
	}
	.season-title {
		margin: 0;
		font-family: var(--k-font-sans);
		font-size: var(--k-text-md);
		font-weight: var(--k-weight-heading);
		color: var(--k-fg);
	}
	.season-facts {
		display: flex;
		flex-direction: column;
		gap: var(--k-space-2);
		margin: 0;
		padding-inline-start: var(--k-space-5);
		color: var(--k-fg);
		line-height: 1.5;
	}
</style>
