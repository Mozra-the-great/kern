<svelte:options
	customElement={{
		props: {
			rect: { type: 'Object' },
			frameWidth: { type: 'Number', attribute: 'frame-width' },
			frameHeight: { type: 'Number', attribute: 'frame-height' },
			ratio: { type: 'String' },
			readonly: { type: 'Boolean' },
			decorative: { type: 'Boolean' },
			step: { type: 'Number' },
			largeStep: { type: 'Number', attribute: 'large-step' },
			label: { type: 'String' },
			hint: { type: 'String' },
			valueText: { type: 'String', attribute: 'value-text' },
			locale: { type: 'String' }
		}
	}}
/>

<script lang="ts">
	/**
	 * A frame over a picture that the user moves (drag inside) and resizes (drag a corner), e.g. a crop box. The
	 * picture is the child of the element (`<img>`, `<canvas>` …); without one, give the element a size (for example
	 * `position: absolute; inset: 0` inside a positioned box over the picture). `frame-width` and `frame-height` are
	 * the picture's own pixels (at most a million each), and `rect` is in those pixels. Keyboard: the frame is a tab stop, arrow keys move it
	 * (`step`, Shift: `large-step`), Alt + arrow keys resize it, and the result is announced. `decorative` drops the
	 * keyboard route and hides the frame from assistive technology, for a page with its own x, y, width and height
	 * fields; `readonly` only shows the frame.
	 * @prop rect {SelectionRect} The selection in pixels of the picture: JSON attribute or property. Default: the whole picture.
	 * @prop ratio {string | SelectionRatio} Width to height ratio kept while resizing: "16:9" (also "16/9") or `{ width, height }`.
	 * @prop readonly The frame is shown and cannot be moved or resized.
	 * @event input {SelectionRect} The selection while the user drags, and after every key press that changes it.
	 * @event change {SelectionRect} The selection when a drag ends or a key press changed it.
	 */
	import SelectionFrame from '../lib/components/SelectionFrame.svelte';
	import { SELECTION_MAX_SIDE, isSelectionRect, type SelectionRatio, type SelectionRect } from '../lib/components/selection.js';
	import { emit } from './form.js';
	let {
		rect = $bindable(),
		frameWidth,
		frameHeight,
		ratio,
		readonly = false,
		decorative = false,
		step,
		largeStep,
		label,
		hint,
		valueText,
		locale
	} = $props();
	const host = $host();

	/** "16:9", "16/9", "16x9" or an object with a positive width and height; anything else is no ratio. */
	function parseRatio(value: unknown): SelectionRatio | undefined {
		if (typeof value === 'string') {
			const m = /^\s*(\d+(?:\.\d+)?)\s*[:/x]\s*(\d+(?:\.\d+)?)\s*$/.exec(value);
			return m ? parseRatio({ width: Number(m[1]), height: Number(m[2]) }) : undefined;
		}
		if (typeof value !== 'object' || value === null) return undefined;
		const { width, height } = value as Readonly<Record<string, unknown>>;
		return typeof width === 'number' && typeof height === 'number' && width > 0 && height > 0 && Number.isFinite(width + height)
			? { width, height }
			: undefined;
	}
	const keep = $derived(parseRatio(ratio));
	/** A frame side from an attribute: a positive number up to SELECTION_MAX_SIDE (a million pixels), else 1. */
	const size = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(v, SELECTION_MAX_SIDE) : 1);
</script>

<!-- The snippet reads `host`, so Svelte keeps it in the component (a hoisted snippet cannot hold a slot). -->
{#snippet picture()}
	{#if host}<slot />{/if}
{/snippet}
<SelectionFrame
	bind:rect={() => (isSelectionRect(rect) ? rect : undefined), (v: SelectionRect | undefined) => (rect = v)}
	frameWidth={size(frameWidth)}
	frameHeight={size(frameHeight)}
	ratio={keep}
	editable={!readonly}
	{decorative}
	{step}
	{largeStep}
	{label}
	{hint}
	{valueText}
	{locale}
	onchange={(r: SelectionRect) => emit(host, 'input', r)}
	ondone={(r: SelectionRect) => emit(host, 'change', r)}
	children={picture}
/>

<style>
	:host {
		display: block;
		position: relative;
		min-width: 0;
	}
</style>
