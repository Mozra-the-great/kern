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
import NumberInput from '../../src/lib/components/NumberInput.svelte';
import PinInput from '../../src/lib/components/PinInput.svelte';
import RadioGroup from '../../src/lib/components/RadioGroup.svelte';
import Rating from '../../src/lib/components/Rating.svelte';
import SegmentedControl from '../../src/lib/components/SegmentedControl.svelte';
import ToggleGroup from '../../src/lib/components/ToggleGroup.svelte';
import TagInput from '../../src/lib/components/TagInput.svelte';
import { dragEvent, fileOf, flush } from './helpers.js';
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

it.each(['#ff0000', undefined])(
	'ColorPicker: a drag from %s ends where it is when the picker is disabled, as in a native range input',
	async (start) => {
		const onchange = vi.fn();
		const props = reactive<{ label: string; name: string; value: string | undefined; disabled: boolean; onchange: typeof onchange }>({
			label: 'Colour',
			name: 'c',
			value: start,
			disabled: false,
			onchange
		});
		render(ColorPicker, { props });
		const trigger = screen.getByRole('button');
		await fireEvent.click(trigger);
		const area = () => document.querySelector<HTMLElement>('.area') as HTMLElement;
		area().getBoundingClientRect = () => new DOMRect(0, 0, 100, 100);
		await fireEvent(area(), new MouseEvent('pointerdown', { bubbles: true, button: 0, clientX: 50, clientY: 50 }));
		const dragged = props.value;
		expect(dragged).toMatch(/^#/);
		expect(dragged).not.toBe(start);
		props.disabled = true;
		await flush();
		// the app has it through `bind:value` already, so shown, bound and submitted value agree
		expect(props.value).toBe(dragged);
		props.disabled = false;
		await flush();
		expect(document.querySelector<HTMLInputElement>('input[type="hidden"]')?.value).toBe(dragged);
		expect(document.querySelector<HTMLInputElement>('input[type="text"]')?.value).toBe(dragged);
		await fireEvent.click(trigger);
		area().getBoundingClientRect = () => new DOMRect(0, 0, 100, 100);
		await fireEvent(area(), new MouseEvent('pointermove', { bubbles: true, clientX: 90, clientY: 10 }));
		expect(props.value).toBe(dragged);
		expect(onchange).not.toHaveBeenCalled();
		// the next commit reports it
		await fireEvent.click(trigger);
		expect(onchange.mock.calls).toEqual([[dragged]]);
	}
);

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

describe('a disabled component submits nothing in a native form', () => {
	const options = [{ value: 'a', label: 'A' }];
	it.each<[string, unknown, Record<string, unknown>]>([
		['PinInput', PinInput, { value: '123456' }],
		['Combobox', Combobox, { value: 'a', options }],
		['DatePicker', DatePicker, { value: '2026-03-04' }],
		['NumberInput', NumberInput, { value: 5 }],
		['TagInput', TagInput, { value: ['a', 'b'] }],
		['ColorPicker', ColorPicker, { value: '#ff0000' }],
		['ColorPicker without field', ColorPicker, { value: '#ff0000', field: false }],
		['RadioGroup', RadioGroup, { value: 'a', options }],
		['SegmentedControl', SegmentedControl, { value: 'a', options }],
		['ToggleGroup', ToggleGroup, { value: ['a'], options }],
		['Rating', Rating, { value: 3 }]
	])('%s', async (_, component, extra) => {
		const form = document.body.appendChild(document.createElement('form'));
		const props = reactive<Record<string, unknown>>({ label: 'Field', name: 'n', disabled: false, ...extra });
		const { unmount } = render(component as Component<Record<string, unknown>>, { target: form, props });
		expect(new FormData(form).getAll('n').length).toBeGreaterThan(0);
		props.disabled = true;
		await flush();
		expect(new FormData(form).getAll('n')).toEqual([]);
		props.disabled = false;
		await flush();
		expect(new FormData(form).getAll('n').length).toBeGreaterThan(0);
		unmount();
		form.remove();
	});
	it('FileDrop: its native input is disabled', () => {
		const { container } = render(FileDrop, { name: 'n', files: [fileOf('a.txt')], disabled: true });
		expect(container.querySelector('input')?.matches(':disabled')).toBe(true);
	});
});
