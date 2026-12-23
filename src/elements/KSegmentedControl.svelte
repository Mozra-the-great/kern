<svelte:options
	customElement={{
		props: {
			label: { type: 'String' },
			groupLabel: { type: 'String', attribute: 'group-label' },
			hint: { type: 'String' },
			error: { type: 'String' },
			noAnnounce: { type: 'Boolean', attribute: 'no-announce' },
			options: { type: 'Array' },
			value: { type: 'String', reflect: true },
			name: { type: 'String', reflect: true },
			disabled: { type: 'Boolean', reflect: true },
			block: { type: 'Boolean' }
		},
		extend: formAssociated
	}}
/>

<script lang="ts">
	/**
	 * Single choice as a row of segments. `group-label`: accessible name when there is no visible label.
	 * @prop options {readonly SegmentOption[]}
	 * @event change {string} The picked value.
	 * @prop noAnnounce The error is not announced (no `role="alert"`); use it when the page announces the message itself. The error stays visible and keeps describing the control.
	 */
	import SegmentedControl from '../lib/components/SegmentedControl.svelte';
	import { formAssociated, emit } from './form.js';
	import { formControl, inShadow, resetWithForm } from './control.svelte.js';
	let {
		label,
		groupLabel,
		hint,
		error,
		noAnnounce = false,
		options = [],
		value = $bindable(''),
		name,
		disabled = false,
		block = false
	} = $props();
	const host = $host();
	// No constraints of its own; this adds autofocus and setCustomValidity().
	const field = formControl(host, {
		value: () => value || null,
		anchor: () => inShadow<HTMLInputElement>(host, 'input:checked') ?? inShadow<HTMLInputElement>(host, 'input'),
		disabled: () => disabled
	});
	resetWithForm(host, value, (initial) => (value = initial));
</script>

<SegmentedControl
	{label}
	ariaLabel={groupLabel}
	{hint}
	{error}
	announce={!noAnnounce}
	{options}
	bind:value
	{name}
	disabled={field.disabled}
	{block}
	onchange={(v) => emit(host, 'change', v)}
/>
