<svelte:options
	customElement={{
		props: {
			label: { type: 'String' },
			hint: { type: 'String' },
			error: { type: 'String' },
			noAnnounce: { type: 'Boolean', attribute: 'no-announce' },
			value: { type: 'String' },
			length: { type: 'Number' },
			type: { type: 'String' },
			mask: { type: 'Boolean' },
			name: { type: 'String', reflect: true },
			required: { type: 'Boolean' },
			disabled: { type: 'Boolean', reflect: true },
			digitLabel: { type: 'String', attribute: 'digit-label' }
		},
		extend: formAssociated
	}}
/>

<script lang="ts">
	/**
	 * One-time code: `length` boxes, `type` numeric or alphanumeric. The first box has
	 * autocomplete="one-time-code". A partly filled code is invalid; `required` rejects an empty one.
	 * `value` is deliberately not reflected: a typed code has no place in an attribute of the page.
	 * @event change {string} The code so far.
	 * @event complete {string} The code, once every box is filled.
	 * @prop noAnnounce The error is not announced (no `role="alert"`); use it when the page announces the message itself. The error stays visible and keeps describing the control.
	 */
	import PinInput from '../lib/components/PinInput.svelte';
	import { formAssociated, emit } from './form.js';
	import { formControl, inShadow } from './control.svelte.js';
	let {
		label,
		hint,
		error,
		noAnnounce = false,
		value = $bindable(''),
		length = 6,
		type = 'numeric',
		mask = false,
		name: _name,
		required = false,
		disabled = false,
		digitLabel
	} = $props();
	// `name` is declared for the property and its attribute only. The inner component would keep the code in a hidden input
	// (whose value is an attribute) for it; the element itself submits the value.
	const host = $host();
	const initial = value;
	formControl(host, {
		value: () => value ?? '',
		anchor: () => inShadow<HTMLInputElement>(host, 'input.box:not(.filled)') ?? inShadow<HTMLInputElement>(host, 'input.box'),
		probe: () => ({ attrs: { required, pattern: `.{${Math.max(1, Math.floor(Number(length) || 6))}}` }, value: value ?? '' }),
		disabled: () => disabled
	});
	$effect(() => {
		const r = () => (value = initial);
		host.addEventListener('k-reset', r);
		return () => host.removeEventListener('k-reset', r);
	});
</script>

<PinInput
	{label}
	{hint}
	{error}
	announce={!noAnnounce}
	bind:value
	{length}
	{type}
	{mask}
	{required}
	{disabled}
	{digitLabel}
	onchange={(v) => emit(host, 'change', v)}
	oncomplete={(v) => emit(host, 'complete', v)}
/>
