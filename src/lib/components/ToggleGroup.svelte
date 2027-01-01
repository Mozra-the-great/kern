<script lang="ts" module>
	export interface ToggleOption {
		/** Unique in the list: of two options with the same value only the first is shown. */
		value: string;
		/** Visible text and accessible name of the chip. */
		label: string;
		/** The user cannot change it: chosen it stays chosen, but it is not submitted. */
		disabled?: boolean | undefined;
		/** URL of a picture before the label. Decoration: the label is the name. */
		src?: string | undefined;
	}
</script>

<script lang="ts">
	import { en } from './strings.js';
	import { strings } from './strings.svelte.js';
	import { untrack, type Snippet } from 'svelte';
	import Field from './Field.svelte';
	import Label from './Label.svelte';
	import { fill, joinIds, uniqueOptions } from './data-utils.js';
	import { flushNow, typedTextHost, watchForm, type FormPart } from './typed-text.svelte.js';
	import { iconCheck } from '../icons/signs/check.js';
	import Icon from './Icon.svelte';

	interface Props {
		/** Name of the group; omit only when the context names it (then pass `ariaLabel`). */
		label?: string | undefined;
		/** Accessible name without a visible label. */
		ariaLabel?: string | undefined;
		/** Help text under the chips. Without one, a minimum above 1 is shown there. */
		hint?: string | undefined;
		error?: string | undefined;
		/** Announce the error as `role="alert"` (the default); turn off when the page announces it itself. */
		announce?: boolean | undefined;
		options: readonly ToggleOption[];
		/**
		 * Values of the chosen options, in the order of `options`. A value without an option is ignored (not shown, counted or
		 * submitted) and dropped with the next change by the user.
		 */
		value?: string[] | undefined;
		/** Form field name; one entry per chosen value. */
		name?: string | undefined;
		/** At least one option must be chosen, like `min={1}`. */
		required?: boolean | undefined;
		/**
		 * How many options must be chosen at least. With fewer the group is invalid for its form; the user can still go below it
		 * for a moment. Never more than can be chosen: with two selectable options a `min` of 3 asks for 2, with none for nothing.
		 */
		min?: number | undefined;
		/** Message when too few are chosen; `{min}` is replaced. An empty text counts as none. */
		minText?: string | undefined;
		disabled?: boolean | undefined;
		/** Called with all chosen values when the user turns an option on or off. */
		onchange?: ((value: string[]) => void) | undefined;
		/** Decoration before the label of each option, instead of its `src`. */
		icon?: Snippet<[option: ToggleOption, chosen: boolean]> | undefined;
		class?: string | undefined;
	}
	let {
		label,
		ariaLabel,
		hint,
		error,
		announce,
		options,
		value = $bindable(),
		name,
		required = false,
		min,
		minText: minTextProp,
		disabled = false,
		onchange,
		icon,
		class: cls = ''
	}: Props = $props();

	const uid = $props.id();
	const ruleId = `${uid}-rule`;
	let group: HTMLDivElement | undefined = $state();

	const list = $derived(uniqueOptions(options));
	const chosen = $derived(new Set(Array.isArray(value) ? value.map(String) : []));
	/** The first option the user can change: its chip carries the message for the form. */
	const first = $derived(disabled ? undefined : list.find((o) => !o.disabled)?.value);
	const count = $derived(list.filter((o) => chosen.has(o.value)).length);
	const needed = $derived(
		Math.min(Math.max(required ? 1 : 0, Math.ceil(Number(min)) || 0), list.filter((o) => !o.disabled || chosen.has(o.value)).length)
	);
	/** Never empty: an empty message would make the group valid for its form. */
	const minText = $derived.by(() => {
		const key = needed === 1 ? 'minOneText' : 'minText';
		return fill(minTextProp || strings().toggleGroup[key] || en.toggleGroup[key], { min: needed });
	});
	const problem = $derived(
		count < needed ? { flag: count ? ('rangeUnderflow' as const) : ('valueMissing' as const), message: minText } : undefined
	);

	/* The message is not shown while the user is still choosing: only once they leave the group after a change, or when the browser
	 * takes them here because it blocked a submit. A mere `form.checkValidity()` by the app moves no focus and shows nothing. */
	let shown = $state(false);
	/** The focus is on the first chip, which refers to the error itself: the group need not say it once more. */
	let atFirst = $state(false);
	let touched = false;
	let entered = false;
	let asked = false;
	const shownError = $derived(error || (shown && !disabled ? problem?.message : undefined) || undefined);
	$effect(() => {
		if (!problem) shown = false;
	});

	const host = typedTextHost();
	const part: FormPart = {
		get problem() {
			return problem;
		},
		commit: () => false,
		discard() {
			shown = touched = left = false;
			return '';
		},
		blocked() {
			// Enter on a chip: the focus may stay where it is.
			if (entered) shown = true;
			asked = true;
			setTimeout(() => (asked = false));
		}
	};
	if (host) host.field = part;

	const inputs = (): HTMLInputElement[] => Array.from(group?.querySelectorAll<HTMLInputElement>(':scope > label > input') ?? []);
	/** In a native form the first chip the user can reach carries the message. Called in handlers too: the form may be submitted before Svelte flushes. */
	function mark(): void {
		if (host) {
			host.changed();
			return;
		}
		form?.update();
		// By value: `list` may be ahead of the boxes. By the option and not by the box, which may still be disabled.
		const at = list.find((o) => !o.disabled)?.value;
		for (const box of inputs()) {
			box.setCustomValidity(box.value === at ? (problem?.message ?? '') : '');
			// What the browser goes back to after the `reset` event: the boxes keep showing `value`.
			box.defaultChecked = chosen.has(box.value);
		}
	}
	let form: ReturnType<typeof watchForm> | undefined;
	$effect(() => {
		void list;
		void chosen;
		void problem;
		if (!host) untrack(mark);
	});
	$effect(() => {
		const el = group;
		// An element resets its value itself.
		if (host || !el) return;
		return untrack(() => {
			form = watchForm(
				el,
				() => el.closest('form'),
				() => part,
				() => {
					flushNow();
					mark();
				},
				() => {
					part.discard();
					mark();
				}
			);
			return () => form?.destroy();
		});
	});

	/*
	 * `input` takes the choice over, `change` reports it, as on a native checkbox: a listener of the page sees the new state in
	 * both. In the capture phase, because Svelte handles the others at the root, after a <form> inside the same component.
	 */
	let changed = false;
	function take(box: HTMLInputElement): void {
		if (box.checked === chosen.has(box.value)) return;
		value = list.filter((o) => (o.value === box.value ? box.checked : chosen.has(o.value))).map((o) => o.value);
		changed = touched = true;
		entered = false;
		mark();
	}
	function report(box: HTMLInputElement): void {
		take(box);
		if (!changed) return;
		changed = false;
		onchange?.(list.filter((o) => chosen.has(o.value)).map((o) => o.value));
		// The app may have put another value there: Svelte writes no box whose state it did not see change.
		for (const el of inputs()) el.checked = chosen.has(el.value);
		mark();
	}

	const inside = (node: EventTarget | null | undefined): boolean => node instanceof Node && !!group?.contains(node);
	/** The user has left the group, unless only the window lost the focus: then it is still here. */
	function leave(): void {
		if (touched && problem && !inside((group?.getRootNode() as Document | ShadowRoot | undefined)?.activeElement)) shown = true;
	}
	function onfocusout(e: FocusEvent): void {
		entered = atFirst = false;
		if (inside(e.relatedTarget)) return;
		if (pressed) left = true;
		else leave();
	}

	/*
	 * A pointer moves the focus when it goes down (touch: after it went up, with the mouse events that follow). The message would
	 * move what is below it before the click and the click would miss, so it waits until the press is over.
	 */
	let pressed = false;
	let left = false;
	$effect(() => {
		let timer: ReturnType<typeof setTimeout> | undefined;
		const end = () => {
			clearTimeout(timer);
			pressed = false;
			if (left) leave();
			left = false;
		};
		const down = () => {
			clearTimeout(timer);
			pressed = true;
		};
		// The click comes in the same task as `mouseup`.
		const up = () => {
			clearTimeout(timer);
			timer = setTimeout(end);
		};
		const events: [string, (e: Event) => void][] = [
			['pointerdown', down],
			['mousedown', down],
			['pointerup', up],
			['mouseup', up],
			// No click follows: scrolled, dragged, the window lost, or the keyboard took over.
			['pointercancel', up],
			['dragend', up],
			// `blur` of an element passes here as well.
			['blur', (e) => !(e.target instanceof Node) && up()],
			['keydown', end]
		];
		for (const [type, fn] of events) window.addEventListener(type, fn, true);
		return () => {
			clearTimeout(timer);
			for (const [type, fn] of events) window.removeEventListener(type, fn, true);
		};
	});
</script>

<!--
  Any number of choices as chips: native checkboxes in a named group, each its own tab stop. The box with the check mark is there
  in both states, so the choice never shows by colour alone and a chip keeps its width.
-->
<Field hint={hint || (needed > 1 && !disabled ? minText : undefined)} error={shownError} {announce} class={cls}>
	{#snippet children({ describedby, invalid })}
		{@const rule = needed > 0 && !invalid && !disabled && (needed === 1 || !!hint)}
		{#if label}<Label as="span" id="{uid}-label" text={label} required={needed > 0} />{/if}
		<div
			bind:this={group}
			class="k-toggle-group"
			class:invalid
			role="group"
			aria-labelledby={label ? `${uid}-label` : undefined}
			aria-label={label ? undefined : ariaLabel}
			aria-describedby={joinIds(invalid && atFirst ? undefined : describedby, rule ? ruleId : undefined)}
			aria-disabled={disabled || undefined}
			onfocusin={(e) => {
				atFirst = (e.target as HTMLInputElement).value === first;
				if (asked) shown = true;
			}}
			{onfocusout}
		>
			{#each list as o, i (o.value)}
				{@const on = chosen.has(o.value)}
				<label class="chip" class:on>
					<input
						type="checkbox"
						id="{uid}-{i}"
						{name}
						value={o.value}
						checked={on}
						disabled={disabled || o.disabled}
						aria-invalid={(invalid && !disabled && !o.disabled) || undefined}
						aria-describedby={invalid && o.value === first ? describedby : undefined}
						onkeydown={(e) => (entered = e.key === 'Enter')}
						oninputcapture={(e) => take(e.currentTarget)}
						onchangecapture={(e) => report(e.currentTarget)}
					/>
					<span class="box" aria-hidden="true">
						<Icon icon={iconCheck} size="xs" />
					</span>
					{#if icon}
						<span class="icon" aria-hidden="true">{@render icon(o, on)}</span>
					{:else if o.src}
						<span class="icon" aria-hidden="true"><img src={o.src} alt="" draggable="false" /></span>
					{/if}
					<span class="txt">{o.label}</span>
				</label>
			{/each}
		</div>
		<!-- The asterisk of the label is hidden from assistive technology: this says what it means. -->
		{#if rule}<span class="rule" id={ruleId}>{minText}</span>{/if}
	{/snippet}
</Field>

<style>
	.k-toggle-group {
		display: flex;
		flex-wrap: wrap;
		gap: var(--k-space-2);
		min-width: 0;
	}
	.chip {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: var(--k-space-2);
		box-sizing: border-box;
		min-width: var(--k-tap-target);
		max-width: 100%;
		min-height: max(40px, var(--k-tap-target));
		padding: var(--k-space-1) var(--k-space-3);
		border: var(--k-border-w) solid var(--k-border);
		/* A pill only on one line: the round edge of a taller chip would cut into its text. In Code the 0 has no unit, which
		   makes min() invalid, and that is 0 as well (as in Checkbox). */
		border-radius: min(var(--k-radius-badge), max(40px, var(--k-tap-target)) / 2);
		background: var(--k-bg-raised);
		color: var(--k-fg);
		font-family: var(--k-label-font);
		font-size: var(--k-label-size);
		font-weight: var(--k-weight-label);
		text-transform: var(--k-label-transform);
		letter-spacing: var(--k-label-tracking);
		line-height: 1.2;
		cursor: pointer;
		user-select: none;
		transition:
			background-color var(--k-dur) var(--k-ease),
			border-color var(--k-dur) var(--k-ease);
	}
	.chip:hover:not(.on):not(:has(input:disabled)) {
		border-color: var(--k-fg);
	}
	.chip.on {
		border-color: var(--k-accent-mark);
		background: var(--k-surface-selected);
	}
	.invalid .chip:not(:has(input:disabled)) {
		border-color: var(--k-danger);
	}
	input {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: inherit;
	}
	.chip:has(input:focus-visible) {
		outline: var(--k-focus-w) solid var(--k-focus);
		outline-offset: var(--k-focus-offset);
		z-index: 1;
	}
	.chip:has(input:disabled) {
		opacity: 0.45;
		cursor: not-allowed;
	}
	.box {
		flex: none;
		display: grid;
		/* one cell as large as the box: a sign that is larger (Code) then stands in its middle as well */
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		place-items: center;
		box-sizing: border-box;
		width: 18px;
		height: 18px;
		border: 2px solid var(--k-border);
		/* as Checkbox: a round box would look like a radio button, which allows one choice only */
		border-radius: min(var(--k-radius-field), 6px);
		color: var(--k-bg-raised);
	}
	.on .box {
		border-color: var(--k-accent-mark);
		background: var(--k-accent-mark);
	}
	.box > :global(svg) {
		visibility: hidden;
	}
	.on .box > :global(svg) {
		visibility: visible;
	}
	.icon {
		flex: none;
		display: grid;
		place-items: center;
		width: 20px;
		height: 20px;
		pointer-events: none;
	}
	/* the snippet draws nothing for this option */
	.icon:empty {
		display: none;
	}
	.icon img,
	.icon :global(svg) {
		display: block;
		max-width: 100%;
		max-height: 100%;
		object-fit: contain;
	}
	.txt {
		min-width: 0;
		overflow-wrap: anywhere;
		hyphens: auto;
	}
	.rule {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		margin: -1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	@media (forced-colors: active) {
		.chip,
		.box {
			border-color: ButtonText;
		}
		/* A whole pixel: the padding of an invalid chip makes up for the difference. */
		.chip {
			border-width: 1px;
		}
		.chip.on {
			border-color: Highlight;
		}
		/* Invalid: a double edge, as on the other fields. The padding gives way, so the chip keeps its size. */
		.invalid .chip:not(:has(input:disabled)) {
			padding: calc(var(--k-space-1) - 2px) calc(var(--k-space-3) - 2px);
			border-style: double;
			border-width: 3px;
			border-color: ButtonText;
		}
		/* Chosen: a filled box with its mark, not only another edge colour. */
		.on .box {
			forced-color-adjust: none;
			border-color: Highlight;
			background: Highlight;
			color: HighlightText;
		}
		.chip:has(input:disabled) {
			opacity: 1;
			border-color: GrayText;
			color: GrayText;
		}
		.chip:has(input:disabled) .box {
			border-color: GrayText;
		}
		.on:has(input:disabled) .box {
			background: GrayText;
			color: Canvas;
		}
	}
</style>
