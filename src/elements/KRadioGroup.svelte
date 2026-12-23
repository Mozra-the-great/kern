<svelte:options
	customElement={{
		props: {
			label: { type: 'String' },
			options: { type: 'Array' },
			value: { type: 'String', reflect: true },
			name: { type: 'String', reflect: true },
			inline: { type: 'Boolean' },
			error: { type: 'String' },
			required: { type: 'Boolean' },
			disabled: { type: 'Boolean', reflect: true }
		},
		extend: formAssociated
	}}
/>

<script lang="ts">
	/**
	 * Group of radio buttons in a fieldset. `required` needs a choice.
	 * @prop options {readonly RadioOption[]}
	 * @event change {string} The picked value (user input only, not when value/options are set).
	 */
	import RadioGroup from '../lib/components/RadioGroup.svelte';
	import { formAssociated, emit } from './form.js';
	import { formControl, inShadow, resetWithForm } from './control.svelte.js';
	let { label = '', options = [], value = $bindable(''), name, inline = false, error, required = false, disabled = false } = $props();
	const host = $host();
	const field = formControl(host, {
		value: () => value || null,
		anchor: () =>
			inShadow<HTMLInputElement>(host, 'input[type="radio"]:checked') ??
			inShadow<HTMLInputElement>(host, 'input[type="radio"]:not(:disabled)'),
		probe: () => ({ attrs: { type: 'radio', required }, value: value ? 'on' : '' }),
		disabled: () => disabled
	});
	resetWithForm(host, value, (initial) => (value = initial));
</script>

<RadioGroup
	{label}
	{options}
	bind:value
	{name}
	{inline}
	{error}
	disabled={field.disabled}
	onchange={(v: string) => emit(host, 'change', v)}
/>
