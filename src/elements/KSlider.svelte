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
			showValue: { type: 'Boolean', attribute: 'show-value' },
			unit: { type: 'String' },
			name: { type: 'String', reflect: true },
			disabled: { type: 'Boolean', reflect: true }
		},
		extend: formAssociated
	}}
/>

<script lang="ts">
	/**
	 * Range slider. `unit`: text appended to the shown value, e.g. unit=" %".
	 * @event input {number} The value while dragging.
	 * @event change {number} The value when the user lets go.
	 * @prop noAnnounce The error is not announced (no `role="alert"`); use it when the page announces the message itself. The error stays visible and keeps describing the control.
	 */
	import Slider from '../lib/components/Slider.svelte';
	import { formAssociated, emit } from './form.js';
	import { forwardAttributes, formControl, inShadow, resetWithForm } from './control.svelte.js';
	import { SLIDER_ATTRS } from './native.js';
	let {
		label,
		hint,
		error,
		noAnnounce = false,
		value = $bindable(),
		min = 0,
		max = 100,
		step = 1,
		showValue = false,
		unit,
		name,
		disabled = false
	} = $props();
	const host = $host();
	const native = forwardAttributes(host, SLIDER_ATTRS);
	const control = () => inShadow<HTMLInputElement>(host, 'input[type="range"]');
	const field = formControl(host, {
		value: () => (value === undefined ? null : String(value)),
		anchor: control,
		control,
		watch: () => [value, min, max, step],
		disabled: () => disabled
	});
	const format = $derived(unit ? (v: number) => `${v}${unit}` : undefined);
	resetWithForm(host, value, (initial) => (value = initial));
</script>

<Slider
	{label}
	{hint}
	{error}
	announce={!noAnnounce}
	bind:value
	{min}
	{max}
	{step}
	{showValue}
	{format}
	{name}
	disabled={field.disabled}
	{...native.current}
	oninput={() => emit(host, 'input', value)}
	onchange={() => emit(host, 'change', value)}
/>
