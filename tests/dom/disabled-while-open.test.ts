/**
 * #253: a component that becomes disabled while it is in use. Open popups close without an event and do not come back when
 * it is enabled; the highlight of a drag and the hover preview of a rating end.
 */
import { fireEvent, render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import type { Component } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import ColorPicker from '../../src/lib/components/ColorPicker.svelte';
import Combobox from '../../src/lib/components/Combobox.svelte';
import DatePicker from '../../src/lib/components/DatePicker.svelte';
import FileDrop from '../../src/lib/components/FileDrop.svelte';
import Rating from '../../src/lib/components/Rating.svelte';
import TagInput from '../../src/lib/components/TagInput.svelte';
import { dragEvent, flush } from './helpers.js';
import { reactive } from './reactive.svelte.js';

type User = ReturnType<typeof userEvent.setup>;
const byButton = (name: RegExp) => (user: User) => user.click(screen.getByRole('button', { name }));
/** Without focusing the field: whether disabling a focused field fires `blur` (which closes the list too) is up to the browser. */
const byKey = async () => {
	await fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });
};

describe('disabled while the popup is open', () => {
	it.each<[string, Component<Record<string, unknown>>, Record<string, unknown>, (user: User) => Promise<void>, string]>([
		['DatePicker', DatePicker as Component<Record<string, unknown>>, {}, byButton(/date/i), 'dialog'],
		['ColorPicker', ColorPicker as Component<Record<string, unknown>>, { value: '#ff0000' }, byButton(/ff0000/), 'dialog'],
		['Combobox', Combobox as Component<Record<string, unknown>>, { options: [{ value: 'a', label: 'A' }] }, byKey, 'option'],
		['TagInput', TagInput as Component<Record<string, unknown>>, { suggestions: ['a'] }, byKey, 'option']
	])('%s closes it, fires nothing and leaves it closed', async (_, component, extra, open, role) => {
		const user = userEvent.setup();
		const onchange = vi.fn();
		const props = reactive<Record<string, unknown>>({ label: 'Field', onchange, disabled: false, ...extra });
		render(component, { props });
		await open(user);
		expect(screen.queryByRole(role)).not.toBeNull();
		props.disabled = true;
		await vi.waitFor(() => expect(screen.queryByRole(role)).toBeNull());
		props.disabled = false;
		await flush();
		expect(screen.queryByRole(role)).toBeNull();
		expect(onchange).not.toHaveBeenCalled();
		await open(user);
		expect(screen.queryByRole(role)).not.toBeNull();
	});
});

it('ColorPicker: a drag in the area ends when the picker is disabled', async () => {
	const props = reactive<{ label: string; value: string | undefined; disabled: boolean }>({
		label: 'Colour',
		value: '#ff0000',
		disabled: false
	});
	render(ColorPicker, { props });
	const trigger = screen.getByRole('button');
	await fireEvent.click(trigger);
	const area = () => document.querySelector<HTMLElement>('.area') as HTMLElement;
	area().getBoundingClientRect = () => new DOMRect(0, 0, 100, 100);
	await fireEvent(area(), new MouseEvent('pointerdown', { bubbles: true, button: 0, clientX: 50, clientY: 50 }));
	const dragged = props.value;
	expect(dragged).not.toBe('#ff0000');
	props.disabled = true;
	await flush();
	props.disabled = false;
	await flush();
	await fireEvent.click(trigger);
	area().getBoundingClientRect = () => new DOMRect(0, 0, 100, 100);
	await fireEvent(area(), new MouseEvent('pointermove', { bubbles: true, clientX: 90, clientY: 10 }));
	expect(props.value).toBe(dragged);
});

it('FileDrop: the drag highlight ends', async () => {
	const props = reactive({ disabled: false });
	const { container } = render(FileDrop, { props });
	await fireEvent(container.querySelector('.drop') as Element, dragEvent('dragenter'));
	expect(container.querySelector('.dragging')).not.toBeNull();
	props.disabled = true;
	await vi.waitFor(() => expect(container.querySelector('.dragging')).toBeNull());
});

it('Rating: the hover preview ends', async () => {
	const props = reactive<{ label: string; value: number | undefined; disabled: boolean }>({ label: 'Stars', value: 1, disabled: false });
	const { container } = render(Rating, { props });
	await fireEvent.pointerEnter(container.querySelectorAll('.star')[3]);
	expect(container.querySelectorAll('.star.on')).toHaveLength(4);
	props.disabled = true;
	await vi.waitFor(() => expect(container.querySelectorAll('.star.on')).toHaveLength(1));
});
