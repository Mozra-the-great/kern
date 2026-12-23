<script lang="ts">
	import { formatLocale, strings } from './strings.svelte.js';
	import { untrack } from 'svelte';
	import Field from './Field.svelte';
	import { numberText } from './number-text.js';
	import { typedText, type TextProblem } from './typed-text.svelte.js';

	interface Props {
		label?: string | undefined;
		hint?: string | undefined;
		error?: string | undefined;
		/** Announce the error as `role="alert"` (the default); turn off when the page announces it itself. */
		announce?: boolean | undefined;
		/** The number, or null when the field is empty. */
		value?: number | null | undefined;
		min?: number | undefined;
		max?: number | undefined;
		/** Amount of one arrow step; PageUp/PageDown move ten steps. */
		step?: number | undefined;
		/**
		 * Locale-aware display while the field is not focused, e.g.
		 * `{ style: 'currency', currency: 'EUR' }`. While editing, the plain number is shown.
		 */
		format?: Intl.NumberFormatOptions | undefined;
		/** BCP 47 locale for `format` and the decimal separator; default: the language chosen with `setStrings`/`setLocale`, else the browser's. */
		locale?: string | undefined;
		/** Form field name; a hidden input carries the plain number. */
		name?: string | undefined;
		required?: boolean | undefined;
		disabled?: boolean | undefined;
		readonly?: boolean | undefined;
		placeholder?: string | undefined;
		/** Accessible names of the step buttons. */
		decrementLabel?: string | undefined;
		incrementLabel?: string | undefined;
		/** The browser's message when the form is submitted while the text is not a number. */
		invalidText?: string | undefined;
		/** The same for a typed number under `min`; `{min}` is replaced. */
		minText?: string | undefined;
		/** The same for a typed number over `max`; `{max}` is replaced. */
		maxText?: string | undefined;
		id?: string | undefined;
		/** Called when the user commits a new value (blur, Enter, step keys or buttons). */
		onchange?: ((value: number | null) => void) | undefined;
		class?: string | undefined;
	}
	let {
		label,
		hint,
		error,
		announce,
		value = $bindable(),
		min,
		max,
		step = 1,
		format,
		locale: localeProp,
		name,
		required = false,
		disabled = false,
		readonly = false,
		placeholder,
		decrementLabel: decrementLabelProp,
		incrementLabel: incrementLabelProp,
		invalidText: invalidTextProp,
		minText: minTextProp,
		maxText: maxTextProp,
		id,
		onchange,
		class: cls = ''
	}: Props = $props();
	const locale = $derived(formatLocale(localeProp));
	const decrementLabel = $derived(decrementLabelProp ?? strings().numberInput.decrementLabel);
	const incrementLabel = $derived(incrementLabelProp ?? strings().numberInput.incrementLabel);

	const invalidText = $derived(invalidTextProp || strings().numberInput.invalidText);
	const minText = $derived(minTextProp || strings().numberInput.minText);
	const maxText = $derived(maxTextProp || strings().numberInput.maxText);

	const uid = $props.id();
	const inputId = $derived(id ?? `${uid}-input`);

	let text = $state('');
	let focused = $state(false);
	/** The user edited the text since the last commit. */
	let typed = $state(false);
	/*
	 * A click on the submit button first takes the focus from the field. The number that replaces the text then is on screen
	 * for the length of the click, so this one click must not submit it: the field stays invalid, with the reason, until the
	 * next action of the user, a new value or `disabled`. Not for a shorter time: without the problem the browser closes the message.
	 */
	let held = $state<TextProblem | undefined>();
	let committed: number | null = null;
	let input: HTMLInputElement | undefined = $state();
	let hidden: HTMLInputElement | undefined = $state();

	const current = $derived(typeof value === 'number' && Number.isFinite(value) ? value : null);
	const stepSize = $derived(step > 0 && Number.isFinite(step) ? step : 1);
	const lo = $derived(typeof min === 'number' && Number.isFinite(min) ? min : undefined);
	const hi = $derived(typeof max === 'number' && Number.isFinite(max) ? max : undefined);

	const loc = $derived.by(() => {
		try {
			return new Intl.NumberFormat(locale).resolvedOptions().locale;
		} catch {
			return new Intl.NumberFormat().resolvedOptions().locale;
		}
	});
	const display = $derived.by(() => {
		if (!format) return null;
		try {
			return new Intl.NumberFormat(loc, format);
		} catch {
			return null;
		}
	});

	const reader = $derived(numberText(loc, format, display));

	function decimals(n: number): number {
		if (!Number.isFinite(n)) return 0;
		const s = String(n);
		const e = /e-(\d+)$/.exec(s);
		if (e) return Number(e[1]);
		const dot = s.indexOf('.');
		return dot < 0 ? 0 : s.length - dot - 1;
	}
	function clamp(n: number): number {
		let v = n;
		if (lo !== undefined && v < lo) v = lo;
		if (hi !== undefined && v > hi) v = hi;
		return v;
	}
	/** Plain number for editing: locale decimal separator, no grouping. */
	function plain(n: number | null): string {
		if (n === null) return '';
		const s = String(n);
		return /e/i.test(s) ? s : s.replace('.', reader.decimal);
	}
	function pretty(n: number | null): string {
		if (n === null) return '';
		return display ? display.format(n) : plain(n);
	}
	/** null for empty text, undefined for text that is not a number, see number-text.ts. */
	function parse(raw: string): number | null | undefined {
		return reader.parse(raw);
	}

	let syncedValue: number | null | undefined;
	let syncedStyle: string | undefined;
	/** The last edit was a number, and `value` holds it. */
	let taken = false;
	/** The app set the value while the field had the focus: leaving the field or Enter does not touch it, also out of range. */
	let given = false;
	$effect.pre(() => {
		const style = `${loc}\u0000${JSON.stringify(format ?? null)}`;
		void current;
		void readonly;
		untrack(() => {
			follow();
			if (style === syncedStyle) return;
			syncedStyle = style;
			// Another language or format: typed text stays, unless it now says another number than the value.
			const n = typed ? parse(text) : undefined;
			if (!typed || (n !== undefined && n !== current)) write();
		});
	});
	/**
	 * Takes over what the app changed. Its value wins over the typed text, as in a native field; the number the field itself
	 * reported, written back, is no change. A field that becomes read-only shows its value. Event handlers call it first: the
	 * app may have changed something in the same task, before the flush.
	 */
	function follow() {
		if (current !== syncedValue) {
			syncedValue = committed = current;
			given = focused;
			show();
		} else if (readonly && typed) {
			// The number typed so far is the value already. The user can no longer correct it, so it has to be in range.
			if (current !== null) set(clamp(current));
			syncedValue = committed = current;
			show();
		}
	}
	/** The text of the value, in place of whatever was typed. */
	function show() {
		typed = false;
		held = undefined;
		write();
	}
	function write() {
		text = focused ? plain(current) : pretty(current);
	}

	/* ---------- validity (#252) ---------- */
	/** Why `n`, as `parse()` returned it, cannot be taken as it is: leaving the field or Enter puts another number in its place. */
	function check(n: number | null | undefined): TextProblem | undefined {
		if (n === undefined) return { flag: 'badInput', message: invalidText };
		if (n === null || clamp(n) === n) return undefined;
		return clamp(n) > n
			? { flag: 'rangeUnderflow', message: minText.replaceAll('{min}', pretty(clamp(n))) }
			: { flag: 'rangeOverflow', message: maxText.replaceAll('{max}', pretty(clamp(n))) };
	}
	/** The mouse button goes down right now: a blur in this task comes from it. */
	let pressing = false;
	/** What the blur of the current press replaced. */
	let replaced: TextProblem | undefined;
	/** The held click was blocked. Until then the message must not be cleared, the browser would close it. */
	let blocked = false;
	const problem = $derived(readonly ? undefined : (held ?? (typed ? check(parse(text)) : undefined)));
	const mark = typedText(
		{
			get problem(): TextProblem | undefined {
				return problem;
			},
			get sent() {
				return String(current ?? '');
			},
			edit() {
				// The edit is newer than a value the app set just now.
				if (current !== syncedValue) syncedValue = committed = current;
				const n = parse(text);
				typed = true;
				given = false;
				taken = n !== undefined;
				if (n === undefined) return;
				set(n);
				// A function binding refused or changed it.
				if (current !== n) show();
			},
			// The value follows every keystroke, there is nothing to take over.
			commit() {
				return !!problem;
			},
			discard() {
				// A value from outside is not an edit.
				if (typed && syncedValue === current) set(committed);
				syncedValue = committed = current;
				show();
				mark();
				return text;
			},
			blocked() {
				blocked = true;
			}
		},
		() => input,
		() => hidden
	);
	$effect.pre(() => {
		if (disabled || readonly) held = undefined;
	});
	function release() {
		if (!held) return;
		held = undefined;
		mark();
	}
	function onWindowDown() {
		replaced = undefined;
		release();
		if (!focused) return;
		pressing = true;
		setTimeout(() => (pressing = false));
	}
	function onWindowClick(e: MouseEvent) {
		release();
		// A click without a press (keyboard, assistive technology, script) has no detail.
		if (!replaced || !e.detail) return;
		held = replaced;
		replaced = undefined;
		blocked = false;
		mark();
		setTimeout(() => {
			if (!blocked) release();
		});
	}

	function set(n: number | null) {
		syncedValue = n;
		value = n;
		// A function binding may keep another number, or take this one only later: then it arrives like a value of the app.
		syncedValue = current;
	}
	function commit() {
		typed = false;
		mark();
		if (current !== committed) {
			committed = current;
			onchange?.(current);
		}
	}
	function stepBy(count: number) {
		if (disabled || readonly) return;
		follow();
		given = false;
		const base = current ?? clamp(0);
		const places = Math.max(decimals(stepSize), decimals(base));
		const next = clamp(Number((base + count * stepSize).toFixed(Math.min(places, 20))));
		set(next);
		write();
		commit();
	}
	function toEdge(edge: number | undefined) {
		if (edge === undefined || disabled || readonly) return;
		follow();
		given = false;
		set(edge);
		write();
		commit();
	}

	function onfocus() {
		focused = true;
		// Text a script put in without the focus stays, the browser may focus the field to show what is wrong with it.
		if (!typed) text = plain(current);
	}
	function onblur() {
		follow();
		focused = false;
		const why = settle();
		if (pressing) replaced = why;
		given = false;
		commit();
	}
	/**
	 * The field is left or Enter was pressed: invalid text falls back to the last valid number, valid numbers are clamped.
	 * Returns why another number took the place of the text.
	 */
	function settle(): TextProblem | undefined {
		let why: TextProblem | undefined;
		if (!readonly && !given) {
			// The value followed every key. The text is not read again: the language may have changed since, before the flush.
			const n = typed && !taken ? undefined : current;
			why = check(n);
			set(n === undefined ? current : n === null ? null : clamp(n));
		}
		write();
		return why;
	}
	function onkeydown(e: KeyboardEvent) {
		switch (e.key) {
			case 'ArrowUp':
				e.preventDefault();
				stepBy(1);
				break;
			case 'ArrowDown':
				e.preventDefault();
				stepBy(-1);
				break;
			case 'PageUp':
				e.preventDefault();
				stepBy(10);
				break;
			case 'PageDown':
				e.preventDefault();
				stepBy(-10);
				break;
			case 'Home':
				if (lo !== undefined) {
					e.preventDefault();
					toEdge(lo);
				}
				break;
			case 'End':
				if (hi !== undefined) {
					e.preventDefault();
					toEdge(hi);
				}
				break;
			case 'Enter': {
				follow();
				// Another number takes the place of the text: the user sees it before the next Enter submits the form. The repeat of
				// a held Enter is not the next one.
				if (settle() || e.repeat) e.preventDefault();
				commit();
				break;
			}
		}
	}

	const atMin = $derived(lo !== undefined && current !== null && current <= lo);
	const atMax = $derived(hi !== undefined && current !== null && current >= hi);
	const valueText = $derived(current === null ? undefined : display ? display.format(current) : undefined);
</script>

<svelte:window onmousedowncapture={onWindowDown} onkeydowncapture={release} onclickcapture={onWindowClick} />

<Field {label} {hint} {error} {announce} {required} for={inputId} class={cls}>
	{#snippet children({ describedby, invalid })}
		<div class="k-number" class:invalid class:disabled>
			<button
				type="button"
				class="step"
				tabindex="-1"
				aria-label={decrementLabel}
				aria-controls={inputId}
				disabled={disabled || readonly || atMin}
				onmousedown={(e) => e.preventDefault()}
				onclick={() => stepBy(-1)}
			>
				<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9" stroke="currentColor" stroke-width="2" /></svg>
			</button>
			<input
				bind:this={input}
				id={inputId}
				type="text"
				inputmode="decimal"
				role="spinbutton"
				autocomplete="off"
				spellcheck="false"
				aria-valuenow={current ?? undefined}
				aria-valuemin={lo}
				aria-valuemax={hi}
				aria-valuetext={valueText}
				aria-invalid={invalid || undefined}
				aria-describedby={describedby}
				bind:value={text}
				{placeholder}
				{required}
				{disabled}
				{readonly}
				{onfocus}
				{onblur}
				{onkeydown}
			/>
			<button
				type="button"
				class="step"
				tabindex="-1"
				aria-label={incrementLabel}
				aria-controls={inputId}
				disabled={disabled || readonly || atMax}
				onmousedown={(e) => e.preventDefault()}
				onclick={() => stepBy(1)}
			>
				<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9M8 3.5v9" stroke="currentColor" stroke-width="2" /></svg>
			</button>
			{#if name}<input bind:this={hidden} type="hidden" {name} {disabled} value={current ?? ''} />{/if}
		</div>
	{/snippet}
</Field>

<style>
	.k-number {
		display: flex;
		align-items: center;
		gap: var(--k-space-1);
		min-height: var(--k-control-h);
		padding: 0 var(--k-space-1);
		box-sizing: border-box;
		border: var(--k-border-w) solid var(--k-border);
		border-radius: var(--k-radius-field);
		background: var(--k-bg-raised);
		color: var(--k-fg);
		transition: border-color var(--k-dur) var(--k-ease);
	}
	.k-number:hover {
		border-color: var(--k-fg-muted);
	}
	.k-number:focus-within {
		outline: var(--k-focus-w) solid var(--k-focus);
		outline-offset: var(--k-focus-offset);
		border-color: var(--k-accent-mark);
	}
	.invalid {
		border-color: var(--k-danger);
	}
	.disabled {
		opacity: 0.55;
	}
	input {
		flex: 1;
		min-width: 0;
		min-height: var(--k-control-h);
		margin-block: calc(var(--k-border-w) * -1);
		padding: 0 var(--k-space-1);
		border: 0;
		outline: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		font-size: var(--k-text-md);
		font-variant-numeric: tabular-nums;
		text-align: center;
	}
	input::placeholder {
		color: var(--k-fg-muted);
		opacity: 1;
	}
	input:disabled {
		cursor: not-allowed;
	}
	.step {
		flex: none;
		display: grid;
		place-items: center;
		width: max(40px, var(--k-tap-target));
		height: max(40px, var(--k-tap-target));
		padding: 0;
		border: 0;
		border-radius: var(--k-radius-control);
		background: transparent;
		color: var(--k-fg);
		cursor: pointer;
		transition: background-color var(--k-dur) var(--k-ease);
	}
	.step:hover:not(:disabled) {
		background: var(--k-bg-sunken);
	}
	.step:disabled {
		color: var(--k-fg-muted);
		opacity: 0.5;
		cursor: not-allowed;
	}
	.step svg {
		width: 16px;
		height: 16px;
	}
	@media (forced-colors: active) {
		.k-number:focus-within {
			border-color: Highlight;
		}
		.invalid {
			border-style: double;
			border-width: 3px;
		}
		.disabled {
			opacity: 1;
			border-color: GrayText;
			color: GrayText;
		}
		.step {
			border: 1px solid ButtonText;
			color: ButtonText;
		}
		.step:disabled {
			opacity: 1;
			border-color: GrayText;
			color: GrayText;
		}
		input::placeholder {
			color: GrayText;
		}
	}
</style>
