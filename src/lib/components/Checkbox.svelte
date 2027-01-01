<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { iconCheck } from '../icons/signs/check.js';
	import { iconMinus } from '../icons/signs/minus.js';
	import Icon from './Icon.svelte';

	interface Props extends Omit<HTMLInputAttributes, 'type'> {
		checked?: boolean | undefined;
		indeterminate?: boolean | undefined;
		/** Label text; or pass children for richer content. */
		label?: string | undefined;
		hint?: string | undefined;
		children?: Snippet; // same type as the inherited HTML attribute
	}
	let { checked = $bindable(), indeterminate = $bindable(), label, hint, id, class: cls = '', children, ...rest }: Props = $props();
	const uid = $props.id();
	const boxId = $derived(id ?? `${uid}-cb`);
</script>

<div class="k-check {cls}">
	<span class="box">
		<input
			type="checkbox"
			id={boxId}
			bind:checked={() => checked ?? false, (v: boolean) => (checked = v)}
			bind:indeterminate={() => indeterminate ?? false, (v: boolean) => (indeterminate = v)}
			aria-describedby={hint ? `${boxId}-hint` : undefined}
			{...rest}
		/>
		<Icon icon={indeterminate ? iconMinus : iconCheck} size="sm" />
	</span>
	<span class="text">
		<label for={boxId}>
			{#if label}{label}{:else}{@render children?.()}{/if}
		</label>
		{#if hint}<span class="hint" id="{boxId}-hint">{hint}</span>{/if}
	</span>
</div>

<style>
	.k-check {
		position: relative;
		/* its own stacking context: the z-index of the box below stays inside the row and cannot reach
		 * an overlay, a tooltip or a sticky header around it */
		isolation: isolate;
		display: flex;
		gap: var(--k-check-gap);
		align-items: flex-start;
		padding-block: calc(max(0px, var(--k-check-row-h) - 24px) / 2);
	}
	.box {
		position: relative;
		display: grid;
		flex: none;
		width: 22px;
		height: 22px;
		/* 1px above and below: the row is at least 24px even with a smaller label (Code: 15px), so the
		 * padding below still pads it to the full tap target */
		margin-block: 1px;
		/* above the row-wide label::after, so the box itself is the hit target (a Playwright check(),
		 * WCAG 2.4.11 Focus Not Obscured, a click on the box in every theme and in forced colors) */
		z-index: 1;
	}
	input {
		appearance: var(--k-check-appearance);
		accent-color: var(--k-check-checked);
		grid-area: 1 / 1;
		width: 22px;
		height: 22px;
		margin: 0;
		border: calc(var(--k-border-w) + 0.5px) solid var(--k-border);
		border-radius: min(var(--k-radius-field), 6px);
		background: var(--k-bg-raised);
		cursor: pointer;
		transition:
			background-color var(--k-dur) var(--k-ease),
			border-color var(--k-dur) var(--k-ease);
	}
	.k-check:hover input:not(:disabled) {
		border-color: var(--k-fg);
	}
	input:checked,
	input:indeterminate {
		background: var(--k-check-checked);
		border-color: var(--k-check-checked);
	}
	input:focus-visible {
		outline: var(--k-focus-w) solid var(--k-focus);
		outline-offset: var(--k-focus-offset);
	}
	input:disabled {
		opacity: var(--k-check-disabled-opacity);
		cursor: not-allowed;
	}
	.box > :global(svg) {
		display: var(--k-check-tick);
		grid-area: 1 / 1;
		place-self: center;
		color: var(--k-check-mark);
		opacity: 0;
		pointer-events: none;
	}
	.box > input:checked + :global(svg),
	.box > input:indeterminate + :global(svg) {
		opacity: 1;
	}
	.text {
		display: grid;
		gap: 2px;
	}
	label {
		cursor: pointer;
		font-size: var(--k-check-label-size);
		line-height: 1.5;
	}
	/* The whole row, padded to the tap target, toggles the control through its label; the box
	 * (.box, z-index 1) stays on top of it. */
	label::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.k-check:has(input:disabled) label {
		color: var(--k-check-disabled-fg);
	}
	.hint {
		font-size: var(--k-text-sm);
		color: var(--k-fg-muted);
	}
	@media (forced-colors: active) {
		/* kern's own box and tick, also in a theme that uses the browser's checkbox (Code): the rules
		 * below give each state its system colour and the disabled box its GrayText edge. */
		input {
			appearance: none;
		}
		/* The mark is an SVG: it would keep its authored colour (dark on a dark canvas) and vanish. */
		.box > :global(svg) {
			display: block;
			color: CanvasText;
		}
		input:checked,
		input:indeterminate {
			border-color: Highlight;
		}
		input:disabled {
			border-color: GrayText;
		}
		.box > input:disabled + :global(svg) {
			color: GrayText;
		}
	}
</style>
