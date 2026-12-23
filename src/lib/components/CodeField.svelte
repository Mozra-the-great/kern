<script lang="ts">
	import { on } from 'svelte/events';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import Field from './Field.svelte';
	import { codeBreaks, codeDigits, codeLength } from './code-field.js';
	import { joinIds } from './data-utils.js';

	interface Props extends Omit<
		HTMLInputAttributes,
		'value' | 'onchange' | 'type' | 'maxlength' | 'minlength' | 'placeholder' | 'size' | 'class'
	> {
		label?: string | undefined;
		hint?: string | undefined;
		error?: string | undefined;
		/** Announce the error as `role="alert"` (the default); turn off when the page announces it itself. */
		announce?: boolean | undefined;
		/** Show the hint under the error instead of hiding it (both are referenced, the error first). */
		keepHint?: boolean | undefined;
		/** The digits, without separators. Other characters in a value set from outside are not shown. */
		value?: string | undefined;
		/** Number of digits, 1 to 32. */
		length?: number | undefined;
		/**
		 * Sizes of the groups, e.g. `[3, 3]` for `000-000`; the separator is decoration. They must be positive whole
		 * numbers with the sum `length`, otherwise (and by default) all cells form one group.
		 */
		groups?: readonly number[] | undefined;
		/** Keyboard of a phone. */
		inputmode?: HTMLInputAttributes['inputmode'];
		/** Autofill hint. */
		autocomplete?: HTMLInputAttributes['autocomplete'];
		/** Native constraint of the field. Default: exactly `length` digits, so a partly filled code is invalid. */
		pattern?: string | null | undefined;
		class?: string | undefined;
		/** Called when the digits change by user input. */
		onchange?: ((value: string) => void) | undefined;
		/** Called when user input fills the last cell (again after a change of a full code), after `onchange` and only if `value` is still that code. */
		oncomplete?: ((value: string) => void) | undefined;
	}
	let {
		label,
		hint,
		error,
		announce,
		keepHint,
		value = $bindable(),
		length,
		groups,
		inputmode = 'numeric',
		autocomplete = 'one-time-code',
		pattern,
		id,
		required,
		class: cls = '',
		onchange,
		oncomplete,
		'aria-describedby': ownDescribedby,
		'aria-invalid': ownInvalid,
		...rest
	}: Props = $props();

	const uid = $props.id();
	const inputId = $derived(id ?? `${uid}-code`);
	const count = $derived(codeLength(length));
	const breaks = $derived(codeBreaks(groups, count));
	const digits = $derived(codeDigits(value, count));

	let input: HTMLInputElement | null | undefined = $state();
	let field: HTMLElement | null | undefined = $state();
	/** Digits of a running IME composition whose text is not clean yet; the input itself is left alone until it ends. */
	let draft: string | undefined = $state();
	const shown = $derived(draft ?? digits);
	/** Selection of the focused input, counted in digits. */
	let range: { start: number; end: number } | undefined = $state.raw();
	/** The cell that takes the next digit; after the last digit the last cell. */
	const active = $derived(range && range.start === range.end ? Math.min(range.start, count - 1) : -1);

	function focused(el: HTMLInputElement): boolean {
		return (el.getRootNode() as Document | ShadowRoot).activeElement === el;
	}
	/** Reads the selection of the real input, the only place it is kept. */
	function readSelection(el: HTMLInputElement) {
		if (!focused(el)) {
			range = undefined;
			return;
		}
		const at = (index: number | null): number => codeDigits(el.value.slice(0, index ?? 0), count).length;
		const start = at(el.selectionStart);
		const end = at(el.selectionEnd);
		if (range?.start !== start || range.end !== end) range = { start, end };
	}
	/** Writes the input only when its text differs, and keeps the caret (moving it would take the focus in Safari). */
	function write(el: HTMLInputElement, text: string, caret: number) {
		if (el.value === text) return;
		el.value = text;
		if (focused(el)) el.setSelectionRange(caret, caret);
	}
	/** Takes over what the browser put into the input. */
	function commit(el: HTMLInputElement, composing = false) {
		const next = codeDigits(el.value, count);
		if (composing && next !== el.value) {
			draft = next;
			readSelection(el);
			return;
		}
		draft = undefined;
		const caret = codeDigits(el.value.slice(0, el.selectionStart ?? el.value.length), count).length;
		write(el, next, caret);
		if (next !== digits) {
			value = next;
			onchange?.(next);
			// `onchange` may have cleared or replaced the value.
			if (next.length === count && digits === next) oncomplete?.(next);
		}
		// A bound value may refuse the change.
		write(el, digits, caret);
		readSelection(el);
	}

	/**
	 * Cleans typed and pasted text before it reaches the input. The clean text is inserted as an edit of the browser,
	 * so undo still works; text that is clean and fits is not touched. What does not come this way (autofill, IME, drop)
	 * is cleaned afterwards in `commit`.
	 */
	function onbeforeinput(e: InputEvent, el: HTMLInputElement) {
		if (e.defaultPrevented || e.isComposing || !e.cancelable) return;
		if (e.inputType !== 'insertText' && e.inputType !== 'insertFromPaste') return;
		const data = e.data ?? e.dataTransfer?.getData('text/plain');
		if (!data) return;
		const clean = codeDigits(data);
		let start = el.selectionStart ?? el.value.length;
		let end = el.selectionEnd ?? start;
		let text = clean;
		// A whole code replaces what is there, wherever the caret is.
		if (clean.length > 1 && clean.length >= count) {
			start = 0;
			end = el.value.length;
			text = clean.slice(0, count);
		} else if (start + clean.length + el.value.length - end > count) {
			// Too long: the digits after the caret move on and the last ones drop out.
			text = (clean + el.value.slice(end)).slice(0, count - start);
			end = el.value.length;
		}
		if (text === data && start === el.selectionStart && end === el.selectionEnd) return;
		e.preventDefault();
		if (!clean || !text) return;
		el.setSelectionRange(start, end);
		// Deprecated, but the only way to edit a field that keeps the undo history of the browser.
		// eslint-disable-next-line @typescript-eslint/no-deprecated
		if (!el.ownerDocument.execCommand?.('insertText', false, text)) {
			el.setRangeText(text, start, end, 'end');
			commit(el);
		}
		const caret = Math.min(start + clean.length, count);
		el.setSelectionRange(caret, caret);
		readSelection(el);
	}

	/** Index of the cell nearest to a point, by row first (a long code wraps). */
	function cellAt(x: number, y: number): { index: number; end: boolean } {
		let index = 0;
		let best = Infinity;
		let end = false;
		for (const [i, cell] of [...(field?.querySelectorAll('.cell') ?? [])].entries()) {
			const r = cell.getBoundingClientRect();
			const distance = Math.max(r.top - y, 0, y - r.bottom) * 10_000 + Math.max(r.left - x, 0, x - r.right);
			if (distance >= best) continue;
			best = distance;
			index = i;
			end = i === count - 1 && x > r.left + r.width / 2;
		}
		return { index, end };
	}
	/** Caret position for a click: before the digit of that cell, after the last digit when the cell is empty. */
	function caretAt(el: HTMLInputElement, x: number, y: number): number {
		const { index, end } = cellAt(x, y);
		return Math.min(end ? index + 1 : index, el.value.length);
	}

	let stopDrag: (() => void) | undefined;
	/**
	 * The text of the input is not drawn and does not line up with the cells, so the mouse places the caret by cell.
	 * Touch keeps the browser's own handling (keyboard, long press, handles); a tap is corrected in `onclick`.
	 */
	function onmousedown(e: MouseEvent, el: HTMLInputElement) {
		if (e.defaultPrevented || el.disabled || e.button === 1) return;
		e.preventDefault();
		el.focus({ preventScroll: true });
		stopDrag?.();
		const from = el.selectionStart ?? 0;
		const to = el.selectionEnd ?? from;
		// The context menu acts on the selection, if there is one.
		if (e.button !== 0 && from !== to) return;
		const caret = caretAt(el, e.clientX, e.clientY);
		if (e.button !== 0) {
			el.setSelectionRange(caret, caret);
			return;
		}
		if (e.detail > 1) {
			el.select();
			return;
		}
		const anchor = e.shiftKey ? (el.selectionDirection === 'backward' ? to : from) : caret;
		/** Selects from the anchor up to and including the cell under the pointer. */
		const extend = (x: number, y: number) => {
			const cell = cellAt(x, y).index;
			if (cell < anchor) el.setSelectionRange(cell, anchor, 'backward');
			else el.setSelectionRange(anchor, Math.min(cell + 1, el.value.length), 'forward');
			readSelection(el);
		};
		if (e.shiftKey) extend(e.clientX, e.clientY);
		else el.setSelectionRange(caret, caret);
		readSelection(el);
		const start = cellAt(e.clientX, e.clientY).index;
		let moved = e.shiftKey;
		const offs = [
			on(window, 'mousemove', (m) => {
				if (!(m.buttons & 1)) {
					stopDrag?.();
					return;
				}
				moved ||= cellAt(m.clientX, m.clientY).index !== start;
				if (moved) extend(m.clientX, m.clientY);
			}),
			on(window, 'mouseup', () => stopDrag?.())
		];
		stopDrag = () => {
			for (const off of offs) off();
			stopDrag = undefined;
		};
	}

	$effect(() => {
		const el = input;
		if (!el) return;
		const doc = el.ownerDocument;
		const read = () => readSelection(el);
		let touch = false;
		const offs = [
			on(el, 'beforeinput', (e) => onbeforeinput(e, el)),
			on(el, 'input', (e) => commit(el, (e as InputEvent).isComposing)),
			on(el, 'compositionend', () => commit(el)),
			on(el, 'pointerdown', (e) => (touch = e.pointerType !== 'mouse')),
			on(el, 'mousedown', (e) => {
				if (!touch) onmousedown(e, el);
			}),
			on(el, 'click', (e) => {
				if (!touch || el.selectionStart !== el.selectionEnd) return;
				const caret = caretAt(el, e.clientX, e.clientY);
				el.setSelectionRange(caret, caret);
				read();
			}),
			// Where `selectionchange` fires (input or document) differs between browsers; the others cover both.
			on(el, 'selectionchange', read),
			on(doc, 'selectionchange', read),
			on(el, 'select', read),
			on(el, 'keyup', read),
			on(el, 'focus', read),
			on(el, 'blur', () => {
				// A composition that ends with the focus may not report it.
				if (draft !== undefined) commit(el);
				range = undefined;
			}),
			on(doc, 'reset', (e) => {
				if (!el.form || e.target !== el.form) return;
				queueMicrotask(() => {
					if (e.defaultPrevented) return;
					draft = undefined;
					value = codeDigits(el.defaultValue, count);
				});
			})
		];
		return () => {
			stopDrag?.();
			for (const off of offs) off();
		};
	});
	// Focus before mount, a value or length from outside: the caret may have moved without an event.
	$effect(() => {
		void shown;
		if (input) readSelection(input);
	});
</script>

<Field {label} {hint} {error} {announce} {keepHint} {required} for={inputId} class={cls}>
	{#snippet children({ describedby, invalid })}
		<div class="k-code-field" class:long={count > 10} translate="no" bind:this={field}>
			<input
				{...rest}
				bind:this={input}
				id={inputId}
				type="text"
				maxlength={undefined}
				placeholder={undefined}
				{inputmode}
				{autocomplete}
				pattern={pattern ?? `[0-9]{${count}}`}
				{required}
				value={digits}
				aria-invalid={ownInvalid ?? (invalid || undefined)}
				aria-describedby={joinIds(describedby, ownDescribedby)}
			/>
			<!-- Neighbours of the input, so its state styles them; hidden, the input says it all. -->
			{#each { length: count } as _, i (i)}
				{#if breaks.includes(i)}<span class="sep" aria-hidden="true">-</span>{/if}
				<span
					class="cell"
					aria-hidden="true"
					class:filled={i < shown.length}
					class:active={i === active}
					class:after={i === active && range?.start === count}
					class:selected={range !== undefined && i >= range.start && i < range.end}
				>
					{shown[i] ?? ''}
				</span>
			{/each}
		</div>
	{/snippet}
</Field>

<style>
	.k-code-field {
		--gap: var(--k-space-2);
		position: relative;
		display: flex;
		direction: ltr;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--gap);
		min-width: 0;
		user-select: none;
		font-family: var(--k-font-mono);
		font-size: var(--k-text-lg);
		font-variant-numeric: tabular-nums;
	}
	/*
	 * The real input lies over the cells and takes every click. Nothing of it is painted: the mask also hides what a
	 * browser forces on it (autofill colours, forced colours), without `opacity: 0`, which password managers skip.
	 */
	input {
		position: absolute;
		z-index: 2;
		inset: 0;
		box-sizing: border-box;
		width: 100%;
		height: 100%;
		margin: 0;
		/* roughly under the cells, for the browser's own selection handles on touch screens */
		padding: 0 0 0 calc((var(--k-control-h) - 1ch) / 2);
		border: 0;
		outline: 0;
		background: transparent;
		color: transparent;
		-webkit-text-fill-color: transparent;
		caret-color: transparent;
		font: inherit;
		letter-spacing: calc(var(--k-control-h) + var(--gap) - 1ch);
		/* digits run left to right, so the arrow keys follow the cells in a right-to-left page too */
		direction: ltr;
		text-align: left;
		cursor: text;
		forced-color-adjust: none;
		-webkit-mask-image: linear-gradient(transparent, transparent);
		mask-image: linear-gradient(transparent, transparent);
	}
	.k-code-field:dir(rtl) {
		justify-content: flex-end;
	}
	.cell {
		position: relative;
		display: grid;
		/* Basis 0 + max-width: the cells shrink to the width of a digit before the row wraps. */
		flex: 1 1 0;
		box-sizing: border-box;
		place-items: center;
		min-width: calc(1ch + 2 * var(--k-border-w) + 4px);
		max-width: var(--k-control-h);
		min-height: var(--k-control-h);
		border: var(--k-border-w) solid var(--k-border);
		border-radius: var(--k-radius-field);
		background: var(--k-bg-raised);
		color: var(--k-fg);
		line-height: 1.2;
		transition: border-color var(--k-dur) var(--k-ease);
	}
	/* A long code wraps: cells of one width in every row. */
	.long .cell {
		flex: none;
		width: 1.8em;
	}
	.sep {
		flex: none;
		color: var(--k-fg-muted);
		line-height: 1.2;
	}
	.cell.filled {
		border-color: var(--k-fg);
	}
	input:hover:not(:disabled, [aria-invalid='true']) ~ .cell:not(.filled) {
		border-color: var(--k-field-hover-border);
	}
	input[aria-invalid='true'] ~ .cell {
		border-color: var(--k-danger);
	}
	.cell.selected {
		background: var(--k-fg);
		color: var(--k-bg-raised);
	}
	input:focus-visible ~ :is(.active, .selected) {
		z-index: 1;
		outline: var(--k-focus-w) solid var(--k-focus);
		outline-offset: var(--k-focus-offset);
	}
	/* The caret: in the middle of an empty cell, before the digit of a filled one, after the last digit of a full code. */
	input:focus-visible:not(:read-only) ~ .active::after {
		content: '';
		position: absolute;
		inset-block: 22%;
		left: 50%;
		margin-left: -1px;
		border-left: 2px solid var(--k-accent-mark);
	}
	input:focus-visible ~ .active.filled::after {
		left: 12%;
		margin-left: 0;
	}
	input:focus-visible ~ .active.after::after {
		right: 12%;
		left: auto;
	}
	input:disabled {
		cursor: not-allowed;
	}
	input:disabled ~ :is(.cell, .sep) {
		opacity: var(--k-field-disabled-opacity);
	}
	@media (max-width: 360px) {
		.k-code-field {
			--gap: var(--k-space-1);
		}
	}
	@media (forced-colors: active) {
		.cell.selected {
			forced-color-adjust: none;
			border-color: Highlight;
			background: Highlight;
			color: HighlightText;
		}
		input:focus-visible ~ .active {
			border-color: Highlight;
		}
		input:focus-visible:not(:read-only) ~ .active::after {
			border-color: CanvasText;
		}
		/* Invalid: a double edge as well as the red one (which is dropped). */
		input[aria-invalid='true'] ~ .cell {
			border-style: double;
			border-width: 3px;
		}
		input:disabled ~ .cell {
			border-color: GrayText;
			color: GrayText;
		}
		input:disabled ~ .sep {
			color: GrayText;
		}
	}
</style>
