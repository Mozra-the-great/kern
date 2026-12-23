<svelte:options
	customElement={{
		props: {
			label: { type: 'String' },
			hint: { type: 'String' },
			error: { type: 'String' },
			noAnnounce: { type: 'Boolean', attribute: 'no-announce' },
			value: { type: 'Array' },
			placeholder: { type: 'String' },
			name: { type: 'String', reflect: true },
			required: { type: 'Boolean' },
			disabled: { type: 'Boolean', reflect: true },
			max: { type: 'Number' },
			caseSensitive: { type: 'Boolean', attribute: 'case-sensitive' },
			suggestions: { type: 'Array' },
			removeLabel: { type: 'String', attribute: 'remove-label' },
			instructions: { type: 'String' },
			addedText: { type: 'String', attribute: 'added-text' },
			removedText: { type: 'String', attribute: 'removed-text' },
			duplicateText: { type: 'String', attribute: 'duplicate-text' },
			maxText: { type: 'String', attribute: 'max-text' },
			listLabel: { type: 'String', attribute: 'list-label' }
		},
		extend: formAssociated
	}}
/>

<script lang="ts">
	/**
	 * Free-text tags. The form gets one entry per tag under `name`, like a multi-select;
	 * `required` needs at least one tag.
	 * @prop value {string[]}
	 * @prop suggestions {readonly string[]}
	 * @event change {string[]} All tags after the user added or removed one.
	 * @prop noAnnounce The error is not announced (no `role="alert"`); use it when the page announces the message itself. The error stays visible and keeps describing the control.
	 */
	import TagInput from '../lib/components/TagInput.svelte';
	import { formAssociated, emit } from './form.js';
	import { formControl, inShadow } from './control.svelte.js';
	let {
		label,
		hint,
		error,
		noAnnounce = false,
		value = $bindable([]),
		placeholder,
		name,
		required = false,
		disabled = false,
		max,
		caseSensitive = false,
		suggestions = [],
		removeLabel,
		instructions,
		addedText,
		removedText,
		duplicateText,
		maxText,
		listLabel
	} = $props();
	const host = $host();
	const initial: string[] = Array.isArray(value) ? [...value] : [];
	/** One entry per tag. */
	function formValue(): FormData | null {
		const tags: string[] = Array.isArray(value) ? value : [];
		const data = new FormData();
		if (name) for (const t of tags) data.append(name, t);
		return name && tags.length ? data : null;
	}
	formControl(host, {
		value: formValue,
		anchor: () => inShadow<HTMLInputElement>(host, 'input[type="text"]'),
		probe: () => ({ attrs: { required }, value: Array.isArray(value) && value.length > 0 ? 'x' : '' }),
		disabled: () => disabled
	});
	$effect(() => {
		const r = () => (value = [...initial]);
		host.addEventListener('k-reset', r);
		return () => host.removeEventListener('k-reset', r);
	});
</script>

<TagInput
	{label}
	{hint}
	{error}
	announce={!noAnnounce}
	bind:value
	{placeholder}
	{name}
	{required}
	{disabled}
	{max}
	{caseSensitive}
	{suggestions}
	{removeLabel}
	{instructions}
	{addedText}
	{removedText}
	{duplicateText}
	{maxText}
	{listLabel}
	onchange={(v: string[]) => emit(host, 'change', [...v])}
/>
