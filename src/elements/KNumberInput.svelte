<svelte:options
	customElement={{
		props: {
			label: { type: 'String' },
			hint: { type: 'String' },
			error: { type: 'String' },
			noAnnounce: { type: 'Boolean', attribute: 'no-announce' },
			value: { type: 'Number', reflect: true },
			min: { type: 'Number' },
			max: { type: 'Number' },
			step: { type: 'Number' },
			format: { type: 'Object' },
			locale: { type: 'String' },
			name: { type: 'String', reflect: true },
			required: { type: 'Boolean' },
			disabled: { type: 'Boolean', reflect: true },
			readonly: { type: 'Boolean' },
			placeholder: { type: 'String' },
			decrementLabel: { type: 'String', attribute: 'decrement-label' },
			incrementLabel: { type: 'String', attribute: 'increment-label' },
			invalidText: { type: 'String', attribute: 'invalid-text' },
			minText: { type: 'String', attribute: 'min-text' },
			maxText: { type: 'String', attribute: 'max-text' }
		},
		extend: formAssociated
	}}
/>

<script lang="ts">
	/**
	 * Number field with step buttons. `format`: Intl.NumberFormat options as JSON, e.g.
	 * format='{"style":"currency","currency":"EUR"}'. `min`/`max`/`required` are validated;
	 * `step` is the arrow increment, not a constraint. Text that is not a number makes the field invalid (`badInput`).
	 * @prop format {Intl.NumberFormatOptions}
	 * @prop value {number | null}
	 * @event change {number | null} The committed number, or null when the field is empty.
	 * @prop noAnnounce The error is not announced (no `role="alert"`); use it when the page announces the message itself. The error stays visible and keeps describing the control.
	 */
	import NumberInput from '../lib/components/NumberInput.svelte';
	import { formAssociated, emit } from './form.js';
	import { formControl, inShadow, resetWithForm } from './control.svelte.js';
	let {
		label,
		hint,
		error,
		noAnnounce = false,
		value = $bindable(null),
		min,
		max,
		step = 1,
		format,
		locale,
		name,
		required = false,
		disabled = false,
		readonly = false,
		placeholder,
		decrementLabel,
		incrementLabel,
		invalidText,
		minText,
		maxText
	} = $props();
	const host = $host();
	const field = formControl(host, {
		value: () => (typeof value === 'number' && Number.isFinite(value) ? String(value) : null),
		anchor: () => inShadow<HTMLInputElement>(host, 'input[role="spinbutton"]'),
		probe: () => ({
			attrs: { type: 'number', step: 'any', min, max, required: required && !readonly },
			value: typeof value === 'number' && Number.isFinite(value) ? String(value) : ''
		}),
		disabled: () => disabled
	});
	resetWithForm(host, value, (initial) => (value = initial));
</script>

<NumberInput
	{label}
	{hint}
	{error}
	announce={!noAnnounce}
	bind:value
	{min}
	{max}
	{step}
	{format}
	{locale}
	{name}
	{required}
	disabled={field.disabled}
	{readonly}
	{placeholder}
	{decrementLabel}
	{incrementLabel}
	{invalidText}
	{minText}
	{maxText}
	onchange={(v) => emit(host, 'change', v)}
/>
