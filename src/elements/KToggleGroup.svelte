<svelte:options
	customElement={{
		props: {
			label: { type: 'String' },
			groupLabel: { type: 'String', attribute: 'group-label' },
			hint: { type: 'String' },
			error: { type: 'String' },
			noAnnounce: { type: 'Boolean', attribute: 'no-announce' },
			options: { type: 'Array' },
			value: { type: 'Array' },
			name: { type: 'String', reflect: true },
			required: { type: 'Boolean' },
			min: { type: 'Number' },
			minText: { type: 'String', attribute: 'min-text' },
			disabled: { type: 'Boolean', reflect: true }
		},
		extend: formAssociated
	}}
/>

<script lang="ts">
	/**
	 * Any number of choices as chips that wrap. `group-label`: accessible name when there is no visible label. The form gets one
	 * entry per chosen value under `name`, like a multi-select, without those of disabled options.
	 * @prop options {readonly ToggleOption[]} `{ value, label, disabled?, src? }`, every `value` once; `src` is the URL of a small picture before the label (inline SVG: the Svelte component's `icon` snippet).
	 * @prop value {string[]} Values of the chosen options, in the order of `options`. A value without an option is ignored and dropped with the next change by the user.
	 * @prop min {number} How many options must be chosen at least, never more than can be chosen. `required` is the same as 1.
	 * @event change {string[]} All chosen values after the user turned an option on or off.
	 * @prop noAnnounce The error is not announced (no `role="alert"`); use it when the page announces the message itself. The error stays visible and keeps describing the control.
	 */
	import ToggleGroup, { type ToggleOption } from '../lib/components/ToggleGroup.svelte';
	import { uniqueOptions } from '../lib/components/data-utils.js';
	import { formAssociated, emit } from './form.js';
	import { formControl, resetWithForm } from './control.svelte.js';
	let {
		label,
		groupLabel,
		hint,
		error,
		noAnnounce = false,
		options = [],
		value = $bindable([]),
		name,
		required = false,
		min,
		minText,
		disabled = false
	} = $props();
	const host = $host();
	const list = $derived(uniqueOptions<ToggleOption>(options));
	/** One entry per chosen option the user can change, as native checkboxes send it. */
	function formValue(): FormData | null {
		const chosen: string[] = Array.isArray(value) ? value.map(String) : [];
		const sent = list.filter((o) => !o.disabled && chosen.includes(o.value));
		if (!name || !sent.length) return null;
		const data = new FormData();
		for (const o of sent) data.append(name, o.value);
		return data;
	}
	const field = formControl(host, {
		value: formValue,
		// The first chip that is not disabled itself: it can take the focus as soon as the group is enabled.
		anchor: () => host.shadowRoot?.querySelectorAll<HTMLInputElement>('input')[list.findIndex((o) => !o.disabled)],
		enterSubmits: true,
		disabled: () => disabled
	});
	resetWithForm<string[]>(host, Array.isArray(value) ? [...value] : [], (initial) => (value = [...initial]));
</script>

<ToggleGroup
	{label}
	ariaLabel={groupLabel}
	{hint}
	{error}
	announce={!noAnnounce}
	options={list}
	bind:value
	{name}
	{required}
	{min}
	{minText}
	disabled={field.disabled}
	onchange={(v: string[]) => emit(host, 'change', [...v])}
/>
