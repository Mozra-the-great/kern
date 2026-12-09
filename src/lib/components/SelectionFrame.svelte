<script lang="ts">
	import type { Snippet } from 'svelte';
	import { createAnnouncer, sharedAnnouncer, type Announcer } from './announcer.js';
	import { fill, numberFormat } from './data-utils.js';
	import { formatLocale, strings } from './strings.svelte.js';
	import {
		SELECTION_CORNERS,
		clampRect,
		dragCorner,
		moveRect,
		stepSide,
		wholeRect,
		type SelectionCorner,
		type SelectionRatio,
		type SelectionRect
	} from './selection.js';

	interface Props {
		/**
		 * The selection in pixels of the picture. Read it with `bind:rect`, or pass it and follow `onchange`.
		 * Default: the whole picture. It is shown clamped to the picture and at least one pixel wide and high.
		 */
		rect?: SelectionRect | undefined;
		/** Width of the picture in its own pixels (not on screen): the frame is placed in % of it. At most `SELECTION_MAX_SIDE` (a million). */
		frameWidth: number;
		/** Height of the picture in its own pixels. */
		frameHeight: number;
		/** Width to height ratio kept while a corner is dragged or a key changes the size. Default: free. */
		ratio?: SelectionRatio | undefined;
		/** Whether the frame can be moved and resized. `false` only shows it. Default true. */
		editable?: boolean | undefined;
		/**
		 * The frame is a picture for the eyes only: no tab stop, no keyboard route, no announcements, hidden
		 * from assistive technology (`aria-hidden`); a pointer still drags it. For a host that pairs it with
		 * numeric fields of its own (x, y, width, height), the route that needs no dragging (WCAG 2.5.7).
		 */
		decorative?: boolean | undefined;
		/** Pixels an arrow key moves or resizes by. Default 1. */
		step?: number | undefined;
		/** Pixels Shift + arrow key moves or resizes by. Default 10. */
		largeStep?: number | undefined;
		/** Accessible name of the frame. Default: the text `selectionFrame.label` ("Selection"). */
		label?: string | undefined;
		/** How the keys work, read with the focused frame; `{step}` and `{largeStep}` are replaced. */
		hint?: string | undefined;
		/** The selection as text, described and announced; `{x}`, `{y}`, `{width}` and `{height}` are replaced. */
		valueText?: string | undefined;
		/** Number format of the announced pixels. Default: the language of the texts, else the browser's. */
		locale?: string | undefined;
		/** Live-region announcer for the changes. Default: the page-wide one behind `announce()`; without a mounted one the frame speaks itself. */
		announcer?: Announcer | undefined;
		/** Called with the new rectangle while it is dragged and after every key press that changes it. */
		onchange?: ((rect: SelectionRect) => void) | undefined;
		/** Called once when a drag ends or a key press changed the rectangle, with the rectangle it ended with. */
		ondone?: ((rect: SelectionRect) => void) | undefined;
		/** The picture (an `<img>`, `<canvas>` …). Without it the frame fills the nearest positioned ancestor. */
		children?: Snippet | undefined;
		class?: string | undefined;
	}
	let {
		rect = $bindable(),
		frameWidth,
		frameHeight,
		ratio,
		editable = true,
		decorative = false,
		step = 1,
		largeStep = 10,
		label: labelProp,
		hint: hintProp,
		valueText: valueTextProp,
		locale,
		announcer,
		onchange,
		ondone,
		children,
		class: cls = ''
	}: Props = $props();
	const label = $derived(labelProp ?? strings().selectionFrame.label);
	const hint = $derived(hintProp ?? strings().selectionFrame.hint);
	const valueText = $derived(valueTextProp ?? strings().selectionFrame.valueText);
	const uid = $props.id();

	const current = $derived(clampRect(rect ?? wholeRect(frameWidth, frameHeight), frameWidth, frameHeight));
	/** Width and height of the picture as clamping sees them (whole pixels, at least one). */
	const frame = $derived(wholeRect(frameWidth, frameHeight));
	/** The keyboard route: a focusable group that is named, described and announces its changes. */
	const keys = $derived(editable && !decorative);

	// A locale tag the browser does not know falls back to its own format instead of throwing.
	const numbers = $derived(numberFormat(formatLocale(locale), { maximumFractionDigits: 0 }));
	function describe(r: SelectionRect): string {
		return fill(valueText, {
			x: numbers.format(r.x),
			y: numbers.format(r.y),
			width: numbers.format(r.width),
			height: numbers.format(r.height)
		});
	}
	const hintText = $derived(fill(hint, { step: numbers.format(step), largeStep: numbers.format(largeStep) }));

	/* Announcements go to the page's live region; without a mounted one the frame has a region of its own,
	 * filled by a private announcer (same timing: an equal text is cleared and set again, and removed later). */
	const source = $derived(announcer ?? sharedAnnouncer());
	const own = createAnnouncer();
	let hosts = $state(0);
	let ownText = $state('');
	$effect(() => {
		const a = source;
		return a.subscribe(() => {
			hosts = a.hosts;
		});
	});
	$effect(() => {
		const stop = own.subscribe(() => {
			ownText = own.polite;
		});
		return () => {
			stop();
			own.clear();
		};
	});
	function say(r: SelectionRect): void {
		if (!keys) return;
		(source.hosts > 0 ? source : own).announce(describe(r));
	}

	function same(a: SelectionRect, b: SelectionRect): boolean {
		return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
	}
	/** Takes `next` as the selection; false when nothing changed. */
	function apply(next: SelectionRect): boolean {
		if (same(next, current)) return false;
		rect = next;
		onchange?.(next);
		return true;
	}

	function onkeydown(e: KeyboardEvent): void {
		if (!keys || e.ctrlKey || e.metaKey) return;
		let dx = 0;
		let dy = 0;
		switch (e.key) {
			case 'ArrowLeft':
				dx = -1;
				break;
			case 'ArrowRight':
				dx = 1;
				break;
			case 'ArrowUp':
				dy = -1;
				break;
			case 'ArrowDown':
				dy = 1;
				break;
			default:
				return;
		}
		e.preventDefault();
		const by = e.shiftKey ? largeStep : step;
		const from = current;
		const next = e.altKey
			? stepSide(from, dx === 0 ? 'height' : 'width', (dx + dy) * by, frame.width, frame.height, ratio)
			: moveRect(from, dx * by, dy * by, frame.width, frame.height);
		if (apply(next)) ondone?.(next);
		// Also at an edge, where nothing moved: the same text again tells that the selection stays.
		say(next);
	}

	/** `bind:this` sets this to `null` on unmount: guard with `== null`. */
	let layer: HTMLElement | null | undefined = $state();
	let box: HTMLElement | null | undefined = $state();
	interface Drag {
		readonly pointer: number;
		/** The element that holds the pointer capture: the frame or a handle. */
		readonly target: HTMLElement;
		/** The corner held, or `undefined` when the frame is moved. */
		readonly corner: SelectionCorner | undefined;
		readonly startX: number;
		readonly startY: number;
		/** The rectangle at pointer-down; every move is computed from it, so nothing drifts. */
		readonly from: SelectionRect;
		latest: SelectionRect;
		moved: boolean;
	}
	let drag: Drag | undefined;
	let dragging = $state(false);

	function start(e: PointerEvent, corner: SelectionCorner | undefined): void {
		if (!editable || drag !== undefined || (e.pointerType === 'mouse' && e.button !== 0)) return;
		e.preventDefault();
		e.stopPropagation();
		if (keys) box?.focus({ preventScroll: true });
		const target = e.currentTarget as HTMLElement;
		target.setPointerCapture(e.pointerId);
		drag = { pointer: e.pointerId, target, corner, startX: e.clientX, startY: e.clientY, from: current, latest: current, moved: false };
		dragging = true;
	}
	function move(e: PointerEvent): void {
		if (!editable) return;
		if (drag?.pointer !== e.pointerId || layer == null) return;
		const area = layer.getBoundingClientRect();
		if (area.width <= 0 || area.height <= 0) return;
		// Pixels of the picture per pixel of the screen.
		const sx = frame.width / area.width;
		const sy = frame.height / area.height;
		const next =
			drag.corner === undefined
				? moveRect(drag.from, (e.clientX - drag.startX) * sx, (e.clientY - drag.startY) * sy, frame.width, frame.height)
				: dragCorner(drag.from, drag.corner, (e.clientX - area.left) * sx, (e.clientY - area.top) * sy, frame.width, frame.height, ratio);
		drag.latest = next;
		if (apply(next)) drag.moved = true;
	}
	function end(e: PointerEvent): void {
		if (drag?.pointer !== e.pointerId) return;
		const finished = drag;
		drag = undefined;
		dragging = false;
		if (!finished.moved) return;
		ondone?.(finished.latest);
		say(finished.latest);
	}

	/*
	 * A frame that stops being editable during a drag drops it: no more changes, no `ondone` (the user did not let go).
	 * A handle that held the capture leaves the DOM with `editable`, so its `pointerup` would never arrive.
	 */
	function cancel(): void {
		const stopped = drag;
		if (stopped === undefined) return;
		drag = undefined;
		dragging = false;
		if (stopped.target.isConnected && stopped.target.hasPointerCapture(stopped.pointer))
			stopped.target.releasePointerCapture(stopped.pointer);
	}
	$effect(() => {
		if (!editable) cancel();
	});

	const left = $derived((current.x / frame.width) * 100);
	const top = $derived((current.y / frame.height) * 100);
	const width = $derived((current.width / frame.width) * 100);
	const height = $derived((current.height / frame.height) * 100);
</script>

<!--
  A frame over a picture: drag inside to move it, drag a corner to resize it. The keyboard route (#233,
  WCAG 2.5.7) is the frame itself, a focusable group: arrow keys move it, Alt + arrow keys resize it, and
  the result is announced. The area outside is shaded with a large shadow that the layer clips.
-->
<div class="k-selection-frame {cls}" class:overlay={!children} class:dragging>
	{#if children}
		<div class="picture">{@render children()}</div>
	{/if}
	<div class="layer" aria-hidden={decorative ? 'true' : undefined} bind:this={layer}>
		<!-- A focusable group is the keyboard route of the frame (a widget svelte does not know); the handles are for pointers only. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div
			class="box"
			class:editable
			bind:this={box}
			role={decorative ? undefined : keys ? 'group' : 'img'}
			tabindex={keys ? 0 : undefined}
			aria-label={decorative ? undefined : keys ? label : `${label}: ${describe(current)}`}
			aria-describedby={keys ? `${uid}-value ${uid}-hint` : undefined}
			style:left="{left}%"
			style:top="{top}%"
			style:width="{width}%"
			style:height="{height}%"
			{onkeydown}
			onpointerdown={(e) => start(e, undefined)}
			onpointermove={move}
			onpointerup={end}
			onpointercancel={end}
			onlostpointercapture={end}
		>
			{#if editable}
				{#each SELECTION_CORNERS as corner (corner)}
					<span class="handle {corner}" aria-hidden="true" data-corner={corner} onpointerdown={(e) => start(e, corner)}></span>
				{/each}
			{/if}
		</div>
	</div>
	{#if keys}
		<span id="{uid}-value" hidden>{describe(current)}</span>
		<span id="{uid}-hint" hidden>{hintText}</span>
		{#if hosts === 0}
			<span class="live" role="status">{ownText}</span>
		{/if}
	{/if}
</div>

<style>
	.k-selection-frame {
		position: relative;
		display: block;
		min-width: 0;
		height: 100%;
	}
	/* Without a picture of its own the frame lies over the nearest positioned ancestor. */
	.k-selection-frame.overlay {
		position: absolute;
		inset: 0;
		height: auto;
	}
	.k-selection-frame.dragging {
		user-select: none;
		-webkit-user-select: none;
	}
	/* A flex box makes an inline picture a block, so no gap for descenders is left under it. */
	.picture {
		display: flex;
	}
	.layer {
		position: absolute;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
	}
	/*
	 * Two lines, accent outside and background inside, so one of them keeps 3:1 against any picture
	 * (WCAG 1.4.11). Both lie inside the box, so the layer never clips them at the picture's edge.
	 */
	.box {
		position: absolute;
		box-sizing: border-box;
		border: var(--k-border-w) solid var(--k-accent);
		box-shadow:
			inset 0 0 0 var(--k-border-w) var(--k-bg),
			0 0 0 100vmax var(--k-backdrop);
		outline: none;
	}
	.box.editable {
		cursor: move;
		pointer-events: auto;
		touch-action: none;
	}
	/* The ring lies inside the two lines: at the picture's edge the layer would clip one outside. */
	.box:focus-visible {
		outline: var(--k-focus-w) solid var(--k-focus);
		outline-offset: calc(var(--k-border-w) * -2 - var(--k-focus-w) - 2px);
	}
	/*
	 * A corner handle: a hit area of the tap target (at least 24px, WCAG 2.5.8) inside the corner, at most a
	 * third of the frame so the middle stays free for moving, and a small square at the corner itself.
	 */
	.handle {
		position: absolute;
		display: flex;
		width: min(max(24px, var(--k-tap-target)), 34%);
		height: min(max(24px, var(--k-tap-target)), 34%);
		pointer-events: auto;
		touch-action: none;
	}
	.handle::after {
		content: '';
		width: var(--k-space-3);
		height: var(--k-space-3);
		max-width: 100%;
		max-height: 100%;
		flex: none;
		box-sizing: border-box;
		background: var(--k-accent);
		border: var(--k-border-w) solid var(--k-bg);
	}
	.top-left {
		top: 0;
		left: 0;
		align-items: flex-start;
		justify-content: flex-start;
		cursor: nwse-resize;
	}
	.top-right {
		top: 0;
		right: 0;
		align-items: flex-start;
		justify-content: flex-end;
		cursor: nesw-resize;
	}
	.bottom-left {
		bottom: 0;
		left: 0;
		align-items: flex-end;
		justify-content: flex-start;
		cursor: nesw-resize;
	}
	.bottom-right {
		right: 0;
		bottom: 0;
		align-items: flex-end;
		justify-content: flex-end;
		cursor: nwse-resize;
	}
	/* The frame's own live region, used only when the page has no LiveAnnouncer: read, never painted. */
	.live {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
		border: 0;
	}
	/* Nothing here animates: the frame follows the pointer and the keys at once, so reduced motion needs no rule of its own. */
	@media (forced-colors: active) {
		/* Shadows are dropped in forced colours: draw the two lines and the handles in system colours, without the shade. */
		.box {
			forced-color-adjust: none;
			border-color: Highlight;
			box-shadow: inset 0 0 0 var(--k-border-w) Canvas;
		}
		.box:focus-visible {
			outline-color: CanvasText;
		}
		.handle::after {
			forced-color-adjust: none;
			background: Highlight;
			border-color: Canvas;
		}
	}
</style>
