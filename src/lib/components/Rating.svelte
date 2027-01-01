<script lang="ts">
	import { strings } from './strings.svelte.js';
	import Field from './Field.svelte';
	import Icon from './Icon.svelte';
	import Label from './Label.svelte';
	import { iconStar } from '../icons/signs/star.js';
	import { iconStarFilled } from '../icons/signs/star-filled.js';

	interface Props {
		/** Name of the group. */
		label?: string | undefined;
		hint?: string | undefined;
		error?: string | undefined;
		/** Announce the error as `role="alert"` (the default); turn off when the page announces it itself. */
		announce?: boolean | undefined;
		/** Number of stars chosen, 0 = none. In `readonly` mode fractions show partly filled stars. */
		value?: number | undefined;
		/** Number of stars. */
		max?: number | undefined;
		/** Show the value as an image with text instead of a control. */
		readonly?: boolean | undefined;
		disabled?: boolean | undefined;
		/** Form field name (native radios). */
		name?: string | undefined;
		required?: boolean | undefined;
		/** Name of each star and of the readonly image; `{value}` and `{max}` are replaced. */
		starLabel?: string | undefined;
		/** Called when the user picks a value. */
		onchange?: ((value: number) => void) | undefined;
		class?: string | undefined;
	}
	let {
		label,
		hint,
		error,
		announce,
		value = $bindable(),
		max = 5,
		readonly = false,
		disabled = false,
		name,
		required = false,
		starLabel: starLabelProp,
		onchange,
		class: cls = ''
	}: Props = $props();
	const starLabel = $derived(starLabelProp ?? strings().rating.starLabel);

	const uid = $props.id();
	const count = $derived(Math.max(1, Math.min(20, Math.floor(Number.isFinite(max) ? max : 5))));
	const current = $derived(Math.max(0, Math.min(count, Number.isFinite(value) ? (value ?? 0) : 0)));
	const groupName = $derived(name ?? `${uid}-rating`);
	let hover = $state(0);
	let group: HTMLElement | undefined = $state();
	// Hover preview ends when the pointer leaves the stars.
	$effect(() => {
		const el = group;
		if (!el) return;
		const leave = () => (hover = 0);
		el.addEventListener('pointerleave', leave);
		return () => el.removeEventListener('pointerleave', leave);
	});
	const shown = $derived((!disabled && hover) || current);

	function text(v: number): string {
		const n = Math.round(v * 10) / 10;
		return starLabel.replaceAll('{value}', String(n)).replaceAll('{max}', String(count));
	}
	function pick(v: number) {
		if (disabled || readonly) return;
		if (v !== (value ?? 0)) {
			value = v;
			onchange?.(v);
		}
	}
	/** Fill of star `i` (1-based) between 0 and 1. */
	function fillOf(i: number, v: number): number {
		return Math.max(0, Math.min(1, v - (i - 1)));
	}
</script>

<Field {hint} {error} {announce} class={cls}>
	{#snippet children({ describedby, invalid })}
		{#if label}<Label as="span" id="{uid}-label" text={label} required={required && !readonly} />{/if}
		{#if readonly}
			<span
				class="k-rating readonly"
				role="img"
				aria-label={label ? `${label}: ${text(current)}` : text(current)}
				aria-describedby={describedby}
			>
				{#each { length: count } as _, k (k)}
					{@const f = fillOf(k + 1, current)}
					<span class="star" aria-hidden="true">
						<span class="empty"><Icon icon={iconStar} size="lg" /></span>
						{#if f > 0}
							<span class="full" style:clip-path="inset(0 {100 - f * 100}% 0 0)"><Icon icon={iconStarFilled} size="lg" /></span>
						{/if}
					</span>
				{/each}
			</span>
		{:else}
			<div
				class="k-rating"
				class:disabled
				role="radiogroup"
				aria-labelledby={label ? `${uid}-label` : undefined}
				aria-describedby={describedby}
				aria-invalid={invalid || undefined}
				aria-required={required || undefined}
				bind:this={group}
			>
				{#each { length: count } as _, k (k)}
					{@const n = k + 1}
					<label
						class="star"
						class:on={n <= shown}
						onpointerenter={() => {
							if (!disabled) hover = n;
						}}
					>
						<input type="radio" name={groupName} value={n} checked={n === current} {disabled} {required} onchange={() => pick(n)} />
						<span class="sr">{text(n)}</span>
						<span class="empty"><Icon icon={iconStar} size="lg" /></span>
						<span class="full"><Icon icon={iconStarFilled} size="lg" /></span>
					</label>
				{/each}
			</div>
		{/if}
	{/snippet}
</Field>

<style>
	.k-rating {
		--k-icon-lg: var(--k-rating-star);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0;
		width: fit-content;
		max-width: 100%;
	}
	.k-rating.readonly {
		--k-icon-lg: var(--k-rating-star-readonly);
	}
	.star {
		position: relative;
		display: grid;
		place-items: center;
		width: max(40px, var(--k-tap-target));
		height: max(40px, var(--k-tap-target));
		border-radius: var(--k-radius-control);
		color: var(--k-accent-text);
		cursor: pointer;
	}
	/* An outlined and a filled star in the same place. The hidden one would lie over the radio button (`opacity` lifts it), so neither
	   takes the pointer. */
	.empty,
	.full {
		grid-area: 1 / 1;
		display: flex;
		pointer-events: none;
		transition:
			color var(--k-dur) var(--k-ease),
			opacity var(--k-dur) var(--k-ease);
	}
	.empty {
		color: var(--k-border);
	}
	.star:not(.on) .full,
	.star.on .empty {
		opacity: 0;
	}
	.readonly .star .full {
		opacity: 1;
	}
	.k-rating:not(.readonly):not(.disabled) .star:hover:not(.on) .empty {
		color: var(--k-fg);
	}
	.star input {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: inherit;
	}
	.star:has(input:focus-visible) {
		outline: var(--k-focus-w) solid var(--k-focus);
		outline-offset: calc(var(--k-focus-w) * -1);
	}
	.disabled .star {
		cursor: not-allowed;
		opacity: 0.5;
	}
	[aria-invalid='true'] .empty {
		color: var(--k-danger);
	}
	.readonly .star {
		width: 28px;
		height: 28px;
		cursor: default;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
		border: 0;
	}
	@media (forced-colors: active) {
		.star,
		.empty {
			color: CanvasText;
		}
		.disabled .star {
			opacity: 1;
		}
		.disabled .star,
		.disabled .empty {
			color: GrayText;
		}
		/* without the red, the empty stars of a rating that is missing get an edge */
		[aria-invalid='true'] .star:not(.on) {
			outline: 1px dashed CanvasText;
			outline-offset: -3px;
		}
	}
</style>
