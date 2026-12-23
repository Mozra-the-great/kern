<svelte:options
	customElement={{
		props: {
			label: { type: 'String' },
			hint: { type: 'String' },
			error: { type: 'String' },
			noAnnounce: { type: 'Boolean', attribute: 'no-announce' },
			keepHint: { type: 'Boolean', attribute: 'keep-hint' },
			value: { type: 'String' },
			length: { type: 'Number' },
			groups: { type: 'String' },
			name: { type: 'String', reflect: true },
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
	 * One-time code in one real text field, drawn as `length` cells: one label, one tab stop, one value. The form gets
	 * the digits only. A partly filled code is invalid; `required` rejects an empty one. For letters, hidden characters
	 * or a field per character use <k-pin-input>.
	 * `value` is deliberately not reflected: a one-time code has no place in an attribute of the page.
	 * @event change {string} The digits so far, after user input.
	 * @event complete {string} The code, once user input fills the last cell.
	 * @prop groups {string | readonly number[]} Sizes of the groups: "3-3" (also "3 3" or "3,3") or the property `[3, 3]`. They must be positive whole numbers with the sum `length`, otherwise all cells form one group.
	 * @prop noAnnounce The error is not announced (no `role="alert"`); use it when the page announces the message itself. The error stays visible and keeps describing the control.
	 */
	import CodeField from '../lib/components/CodeField.svelte';
	import { codeDigits, codeLength, parseCodeGroups } from '../lib/components/code-field.js';
	import { formAssociated, setFormValue, emit, type FormHost } from './form.js';
	import { forwardAttributes, formControl, inShadow } from './control.svelte.js';
	import { CODE_ATTRS } from './native.js';
	let {
		label,
		hint,
		error,
		noAnnounce = false,
		keepHint = false,
		value = $bindable(''),
		length = 6,
		groups,
		name,
		required = false,
		disabled = false,
		autocomplete,
		inputmode
	} = $props();
	const host = $host();
	const initial = value;
	const native = forwardAttributes(host, CODE_ATTRS);
	const control = () => inShadow<HTMLInputElement>(host, 'input');

	formControl(host, { anchor: control, control, watch: () => [value, required, length], disabled: () => disabled });
	const submitValue = () => setFormValue(host, codeDigits(value, codeLength(length)));
	$effect(submitValue);
	/** A listener may submit the form at once, so the form value and the validity must not wait for the next flush. */
	function syncForm() {
		submitValue();
		(host as FormHost).kernSyncValidity?.();
	}
	$effect(() => {
		const r = () => (value = initial);
		host.addEventListener('k-reset', r);
		return () => host.removeEventListener('k-reset', r);
	});
</script>

<CodeField
	{label}
	{hint}
	{error}
	announce={!noAnnounce}
	{keepHint}
	bind:value
	{length}
	groups={parseCodeGroups(groups)}
	{name}
	{required}
	{disabled}
	{autocomplete}
	{inputmode}
	{...native.current}
	onchange={(v) => {
		syncForm();
		emit(host, 'change', v);
	}}
	oncomplete={(v) => {
		syncForm();
		emit(host, 'complete', v);
	}}
/>
