<script lang="ts" module>
	export interface ToggleOption {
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
	import { strings } from './strings.svelte.js';
	import { untrack, type Snippet } from 'svelte';
	import Field from './Field.svelte';
	import Label from './Label.svelte';
	import { fill, joinIds } from './data-utils.js';
	import { flushNow, typedTextHost, watchForm, type FormPart } from './typed-text.svelte.js';

	interface Props {
		/** Name of the group; omit only when the context names it (then pass `ariaLabel`). */
		label?: string | undefined;
		/** Accessible name without a visible label. */
		ariaLabel?: string | undefined;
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
		/** Message when too few are chosen; `{min}` is replaced. */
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

	const list = $derived(Array.isArray(options) ? (options as readonly ToggleOption[]) : []);
	const chosen = $derived(new Set<string>(Array.isArray(value) ? value : []));
	const count = $derived(list.filter((o) => chosen.has(o.value)).length);
	const needed = $derived(
		Math.min(Math.max(required ? 1 : 0, Math.ceil(Number(min)) || 0), list.filter((o) => !o.disabled || chosen.has(o.value)).length)
	);
	const minText = $derived(
		fill(minTextProp ?? (needed === 1 ? strings().toggleGroup.minOneText : strings().toggleGroup.minText), { min: needed })
	);
	const problem = $derived(
		count < needed ? { flag: count ? ('rangeUnderflow' as const) : ('valueMissing' as const), message: minText } : undefined
	);

	/* The message is not shown while the user is still choosing: only once they leave the group after a change, or when the browser
	 * takes them here because it blocked a submit. A mere `form.checkValidity()` by the app moves no focus and shows nothing. */
	let shown = $state(false);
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
			shown = touched = false;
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
		const at = list.findIndex((o) => !o.disabled);
		for (const [i, el] of inputs().entries()) el.setCustomValidity(i === at ? (problem?.message ?? '') : '');
	}
	$effect(() => {
		void list;
		void problem;
		if (!host) untrack(mark);
	});
	$effect(() => {
		const el = group;
		// An element resets its value itself.
		if (host || !el) return;
		return untrack(() => {
			const form = watchForm(
				el,
				() => el.closest('form'),
				() => part,
				() => {
					flushNow();
					mark();
				},
				() => {
					part.discard();
					// The browser resets the boxes after the event, to their default state: they keep showing `value`.
					for (const [i, box] of inputs().entries()) box.defaultChecked = chosen.has(list[i]?.value);
				}
			);
			return () => form.destroy();
		});
	});

	function toggle(option: ToggleOption, on: boolean): void {
		if (on === chosen.has(option.value)) return;
		const next = list.filter((o) => (o.value === option.value ? on : chosen.has(o.value))).map((o) => o.value);
		touched = true;
		entered = false;
		value = next;
		mark();
		onchange?.(next);
		// The app may have put another value there: Svelte writes no box whose state it did not see change.
		for (const [i, box] of inputs().entries()) box.checked = chosen.has(list[i]?.value);
		mark();
	}

	function onfocusout(e: FocusEvent): void {
		entered = false;
		const root = group?.getRootNode() as Document | ShadowRoot | undefined;
		const stays = (node: Element | EventTarget | null | undefined): boolean => node instanceof Node && !!group?.contains(node);
		// Not when only the window lost the focus: then it is still here.
		if (touched && problem && !stays(e.relatedTarget) && !stays(root?.activeElement)) shown = true;
	}
</script>

<!--
  Any number of choices as chips: native checkboxes in a named group, each its own tab stop. The box with the check mark is there
  in both states, so the choice never shows by colour alone and a chip keeps its width.
-->
<Field {hint} error={shownError} {announce} class={cls}>
	{#snippet children({ describedby, invalid })}
		{#if label}<Label as="span" id="{uid}-label" text={label} required={needed > 0} />{/if}
		<div
			bind:this={group}
			class="k-toggle-group"
			class:invalid
			role="group"
			aria-labelledby={label ? `${uid}-label` : undefined}
			aria-label={label ? undefined : ariaLabel}
			aria-describedby={joinIds(describedby, needed > 0 && !invalid ? ruleId : undefined)}
			aria-disabled={disabled || undefined}
			onfocusin={() => {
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
						aria-invalid={invalid || undefined}
						onkeydown={(e) => (entered = e.key === 'Enter')}
						onchange={(e) => toggle(o, e.currentTarget.checked)}
					/>
					<span class="box" aria-hidden="true">
						<svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2.2" /></svg>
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
		{#if needed > 0 && !invalid}<span class="rule" id={ruleId}>{minText}</span>{/if}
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
		border-radius: var(--k-radius-badge);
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
	.invalid .chip {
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
	.box svg {
		width: 14px;
		height: 14px;
		visibility: hidden;
	}
	.on .box svg {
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
		.chip.on {
			border-color: Highlight;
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
