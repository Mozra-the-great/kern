<svelte:options
	customElement={{
		props: {
			label: { type: 'String' },
			hint: { type: 'String' },
			error: { type: 'String' },
			noAnnounce: { type: 'Boolean', attribute: 'no-announce' },
			keepHint: { type: 'Boolean', attribute: 'keep-hint' },
			value: { type: 'String' },
			name: { type: 'String', reflect: true },
			type: { type: 'String' },
			placeholder: { type: 'String' },
			required: { type: 'Boolean' },
			disabled: { type: 'Boolean', reflect: true },
			autocomplete: { type: 'String' },
			inputmode: { type: 'String' }
		},
		extend: formAssociated
	}}
/>

<script lang="ts">
	/**
	 * Text field (any native `type` except checkbox, radio and file).
	 * `value` is deliberately not reflected: like in a native field, typed text stays out of the attributes.
	 * @event change {string} The value, when the user commits it (blur or Enter).
	 * @prop noAnnounce The error is not announced (no `role="alert"`); use it when the page announces the message itself. The error stays visible and keeps describing the control.
	 */
	import Input from '../lib/components/Input.svelte';
	import { formAssociated, emit } from './form.js';
	import { forwardAttributes, formControl, inShadow } from './control.svelte.js';
	import { INPUT_ATTRS } from './native.js';
	let {
		label,
		hint,
		error,
		noAnnounce = false,
		keepHint = false,
		value = $bindable(''),
		name,
		type = 'text',
		placeholder,
		required = false,
		disabled = false,
		autocomplete,
		inputmode
	} = $props();
	const host = $host();
	const initial = value;
	const native = forwardAttributes(host, INPUT_ATTRS);
	const control = () => inShadow<HTMLInputElement>(host, 'input');
	formControl(host, { value: () => value ?? '', anchor: control, control, watch: () => [value, required, type], disabled: () => disabled });
	$effect(() => {
		const r = () => (value = initial);
		host.addEventListener('k-reset', r);
		return () => host.removeEventListener('k-reset', r);
	});
</script>

<Input
	{label}
	{hint}
	{error}
	announce={!noAnnounce}
	{keepHint}
	bind:value
	{name}
	{type}
	{placeholder}
	{required}
	{disabled}
	{autocomplete}
	{inputmode}
	{...native.current}
	onchange={() => emit(host, 'change', value)}
/>
