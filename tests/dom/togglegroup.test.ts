/**
 * ToggleGroup (#274): a named group of native checkboxes. Covers the name, `bind:value` in the order of the options, unknown
 * values, disabled options, icons, `min` / `required` with the message and when it shows, the native form (entries, validity in the
 * same task, reset) and the keyboard. The element around it: tests/elements/toggle-group.spec.ts.
 */
import { fireEvent, render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import type { Component } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ToggleGroup, { type ToggleOption } from '../../src/lib/components/ToggleGroup.svelte';
import { provideTypedTextHost, type TypedTextHost } from '../../src/lib/components/typed-text.svelte.js';
import { resetStrings, setStrings } from '../../src/lib/components/strings.js';
import { de } from '../../src/lib/components/strings-de.js';
import { flush, mapSnippet2 } from './helpers.js';
import { reactive } from './reactive.svelte.js';

const options: readonly ToggleOption[] = Object.freeze([
	{ value: 'matte', label: 'Matte' },
	{ value: 'gel', label: 'Gel' },
	{ value: 'holo', label: 'Holo' }
]);
interface TestProps {
	label?: string;
	options: readonly ToggleOption[];
	value: string[] | undefined;
	name?: string;
	min?: number | undefined;
	required?: boolean;
	disabled?: boolean;
	error?: string | undefined;
	minText?: string;
	onchange?: (value: string[]) => void;
}
const boxes = (): HTMLInputElement[] => screen.getAllByRole<HTMLInputElement>('checkbox');
const box = (name: string): HTMLInputElement => screen.getByRole('checkbox', { name });
const checked = (): string[] => boxes().flatMap((b) => (b.checked ? [b.value] : []));

/** Mounts the group in a native form, with a button after it to move the focus to. */
function inForm(initial: Partial<TestProps>) {
	const form = document.body.appendChild(document.createElement('form'));
	const props = reactive<TestProps>({ label: 'Finish', options, value: undefined, name: 'f', ...initial });
	render(ToggleGroup, { target: form, props });
	const after = form.appendChild(document.createElement('button'));
	after.type = 'button';
	return { form, props, after, sent: () => new FormData(form).getAll('f') };
}

afterEach(() => {
	resetStrings();
	document.body.replaceChildren();
});

describe('ToggleGroup', () => {
	it('is a group named by its label, with a named checkbox per option and nothing chosen without a value', () => {
		render(ToggleGroup, { label: 'Finish', options });
		const group = screen.getByRole('group', { name: 'Finish' });
		expect(group.getAttribute('aria-label')).toBeNull();
		expect(group.getAttribute('aria-describedby')).toBeNull();
		expect(group.getAttribute('aria-disabled')).toBeNull();
		expect(boxes().map((b) => b.labels?.[0]?.textContent.trim())).toEqual(['Matte', 'Gel', 'Holo']);
		expect(checked()).toEqual([]);
		expect(document.querySelector('.req')).toBeNull();
	});

	it('ariaLabel names it without a visible label, hint and error describe it', () => {
		const { unmount } = render(ToggleGroup, { ariaLabel: 'Finish', options, hint: 'Any number', class: 'mine' });
		expect(screen.getByRole('group', { name: 'Finish', description: 'Any number' })).toBeTruthy();
		expect(document.querySelector('.k-field.mine')).not.toBeNull();
		unmount();
		render(ToggleGroup, { ariaLabel: 'Finish', options, error: 'Wrong' });
		expect(screen.getByRole('group', { description: 'Wrong' }).classList.contains('invalid')).toBe(true);
		expect(screen.getByRole('alert').textContent.trim()).toBe('Wrong');
		expect(boxes().every((b) => b.getAttribute('aria-invalid') === 'true')).toBe(true);
	});

	it('the value has the order of the options, not of the clicks, and the array of the app is not changed', async () => {
		const user = userEvent.setup();
		const mine = Object.freeze(['holo']) as string[];
		const onchange = vi.fn();
		const props = reactive<TestProps>({ label: 'Finish', options, value: mine, onchange });
		render(ToggleGroup, { props });
		expect(checked()).toEqual(['holo']);
		await user.click(box('Gel'));
		await user.click(box('Matte'));
		expect(props.value).toEqual(['matte', 'gel', 'holo']);
		await user.click(box('Gel'));
		expect(props.value).toEqual(['matte', 'holo']);
		expect(checked()).toEqual(['matte', 'holo']);
		expect(mine).toEqual(['holo']);
		expect(onchange.mock.calls).toEqual([[['gel', 'holo']], [['matte', 'gel', 'holo']], [['matte', 'holo']]]);
	});

	it('follows a value from outside without reporting it; undefined and a value that is no array choose nothing', async () => {
		const onchange = vi.fn();
		const props = reactive<TestProps>({ label: 'Finish', options, value: ['gel'], onchange });
		render(ToggleGroup, { props });
		props.value = ['matte', 'holo'];
		await flush();
		expect(checked()).toEqual(['matte', 'holo']);
		props.value = undefined;
		await flush();
		expect(checked()).toEqual([]);
		props.value = 'gel' as unknown as string[];
		await flush();
		expect(checked()).toEqual([]);
		expect(onchange).not.toHaveBeenCalled();
	});

	it('works without a binding and without a callback; a change event that changes nothing is ignored', async () => {
		const user = userEvent.setup();
		const { unmount } = render(ToggleGroup, { label: 'Finish', options });
		await user.click(box('Gel'));
		expect(checked()).toEqual(['gel']);
		unmount();
		const onchange = vi.fn();
		render(ToggleGroup, { label: 'Finish', options, value: ['gel'], onchange });
		await fireEvent.change(box('Gel'));
		expect(onchange).not.toHaveBeenCalled();
	});

	it('the boxes show what the app makes of the value in onchange', async () => {
		const user = userEvent.setup();
		const props = reactive<TestProps>({
			label: 'Finish',
			options,
			value: ['gel'],
			onchange: () => (props.value = ['gel'])
		});
		render(ToggleGroup, { props });
		await user.click(box('Holo'));
		expect(checked()).toEqual(['gel']);
		await user.click(box('Gel'));
		expect(checked()).toEqual(['gel']);
	});

	it('a value without an option is kept until the user changes something', async () => {
		const user = userEvent.setup();
		const { props, sent } = inForm({ value: ['gone', 'gel'], min: 2 });
		expect(props.value).toEqual(['gone', 'gel']);
		expect(sent()).toEqual(['gel']);
		// not counted either
		expect(box('Matte').validity.customError).toBe(true);
		await user.click(box('Matte'));
		expect(props.value).toEqual(['matte', 'gel']);
	});

	it('takes no options, and options that come later', async () => {
		const props = reactive<TestProps>({ label: 'Finish', options: undefined as unknown as ToggleOption[], value: ['gel'], required: true });
		render(ToggleGroup, { props });
		expect(screen.queryAllByRole('checkbox')).toEqual([]);
		props.options = options;
		await flush();
		expect(checked()).toEqual(['gel']);
	});

	it('Space toggles, every chip is its own tab stop, a disabled one is skipped', async () => {
		const user = userEvent.setup();
		const props = reactive<TestProps>({
			label: 'Finish',
			options: options.map((o) => ({ ...o, disabled: o.value === 'gel' })),
			value: undefined
		});
		render(ToggleGroup, { props });
		await user.tab();
		expect(document.activeElement).toBe(box('Matte'));
		await user.keyboard(' ');
		await user.tab();
		expect(document.activeElement).toBe(box('Holo'));
		await user.keyboard(' ');
		expect(props.value).toEqual(['matte', 'holo']);
		await user.keyboard(' ');
		expect(props.value).toEqual(['matte']);
	});

	it('a chosen option that is disabled stays chosen and is not submitted', async () => {
		const user = userEvent.setup();
		const { props, sent } = inForm({ options: options.map((o) => ({ ...o, disabled: o.value === 'gel' })), value: ['gel'] });
		expect(box('Gel').checked).toBe(true);
		await user.click(box('Gel'));
		expect(props.value).toEqual(['gel']);
		await user.click(box('Holo'));
		expect(props.value).toEqual(['gel', 'holo']);
		expect(sent()).toEqual(['holo']);
	});

	it('disabled disables every chip and hides the own message', async () => {
		const user = userEvent.setup();
		const { props, after } = inForm({ required: true, value: ['gel'] });
		await user.click(box('Gel'));
		await user.click(after);
		expect(screen.getByRole('alert')).toBeTruthy();
		props.disabled = true;
		await flush();
		expect(boxes().every((b) => b.disabled)).toBe(true);
		expect(screen.getByRole('group').getAttribute('aria-disabled')).toBe('true');
		expect(screen.queryByRole('alert')).toBeNull();
	});

	it('an icon is decoration: from src as a picture, or from the snippet', () => {
		const { unmount } = render(ToggleGroup, {
			label: 'Finish',
			options: [
				{ value: 'gel', label: 'Gel', src: '/gel.svg' },
				{ value: 'holo', label: 'Holo' }
			]
		});
		const images = document.querySelectorAll('img');
		expect([...images].map((i) => [i.getAttribute('src'), i.alt])).toEqual([['/gel.svg', '']]);
		expect(images[0]?.closest('[aria-hidden="true"]')).not.toBeNull();
		expect(screen.getByRole('checkbox', { name: 'Gel' })).toBeTruthy();
		unmount();
		render(ToggleGroup, {
			label: 'Finish',
			options: [{ value: 'gel', label: 'Gel', src: '/gel.svg' }],
			value: ['gel'],
			icon: mapSnippet2<ToggleOption, boolean>((o, on) => `${o.value} ${on}`)
		});
		expect(document.querySelector('.icon')?.textContent).toBe('gel true');
		expect(document.querySelector('img')).toBeNull();
		expect(screen.getByRole('checkbox', { name: 'Gel' })).toBeTruthy();
	});
});

describe('ToggleGroup: min and required', () => {
	const message = (): string => boxes().find((b) => b.validity.customError)?.validationMessage ?? '';

	it.each([
		[{ required: true }, 'Choose at least one option.'],
		[{ min: 1 }, 'Choose at least one option.'],
		[{ min: 2 }, 'Choose at least 2 options.'],
		[{ min: 2, required: true }, 'Choose at least 2 options.'],
		[{ min: 0, required: true }, 'Choose at least one option.'],
		[{ min: 1.5 }, 'Choose at least 2 options.'],
		[{ min: 9 }, 'Choose at least 3 options.'],
		[{ min: 2, minText: '{min}, please' }, '2, please'],
		[{ min: 0 }, ''],
		[{ min: -1 }, ''],
		[{ min: NaN }, ''],
		[{ min: undefined }, ''],
		[{}, '']
	])('%o without a choice: "%s"', (rule, expected) => {
		const { form } = inForm(rule);
		expect(message()).toBe(expected);
		expect(form.checkValidity()).toBe(expected === '');
		// the first chip carries it; the asterisk and a description say it beforehand, no error is shown
		expect(boxes()[0]?.validationMessage).toBe(expected);
		expect(document.querySelector('.req') !== null).toBe(expected !== '');
		expect(document.getElementById(screen.getByRole('group').getAttribute('aria-describedby') ?? '')?.textContent ?? '').toBe(expected);
		expect(screen.queryByRole('alert')).toBeNull();
	});

	it('is in German with the German texts', async () => {
		const { props } = inForm({ required: true });
		setStrings(de);
		await flush();
		expect(message()).toBe('Mindestens eine Option wählen.');
		props.min = 2;
		await flush();
		expect(message()).toBe('Mindestens 2 Optionen wählen.');
	});

	it('never asks for more than can be chosen: a locked choice counts, a locked other one does not', async () => {
		const locked = options.map((o) => ({ ...o, disabled: o.value !== 'holo' }));
		const { props, form } = inForm({ options: locked, value: ['gel'], min: 3 });
		expect(message()).toBe('Choose at least 2 options.');
		expect(box('Holo').validity.customError).toBe(true);
		props.value = ['gel', 'holo'];
		await flush();
		expect(form.checkValidity()).toBe(true);
		// nothing can be chosen
		props.value = [];
		props.options = options.map((o) => ({ ...o, disabled: true }));
		await flush();
		expect(form.checkValidity()).toBe(true);
	});

	it('the message moves to the first chip that can be reached', async () => {
		const { props } = inForm({ required: true });
		expect(boxes().map((b) => b.validity.customError)).toEqual([true, false, false]);
		props.options = options.map((o) => ({ ...o, disabled: o.value === 'matte' }));
		await flush();
		expect(boxes().map((b) => b.validity.customError)).toEqual([false, true, false]);
	});

	it('the validity is current in the handler, in the task of the change', async () => {
		const user = userEvent.setup();
		const seen: [string[], boolean, FormDataEntryValue[]][] = [];
		const { form } = inForm({
			required: true,
			onchange: (value) => seen.push([value, form.checkValidity(), new FormData(form).getAll('f')])
		});
		await user.click(box('Gel'));
		await user.click(box('Gel'));
		expect(seen).toEqual([
			[['gel'], true, ['gel']],
			[[], false, []]
		]);
	});

	it('going below the minimum shows nothing until the user leaves the group, and it ends with the choice', async () => {
		const user = userEvent.setup();
		const { after } = inForm({ required: true, value: ['gel'] });
		// only passing through is no reason either
		await user.click(box('Gel'));
		await user.click(box('Gel'));
		await user.click(after);
		expect(screen.queryByRole('alert')).toBeNull();
		// swapping
		await user.click(box('Gel'));
		await user.tab();
		expect(document.activeElement).toBe(box('Holo'));
		expect(screen.queryByRole('alert')).toBeNull();
		await user.tab();
		expect(document.activeElement).toBe(after);
		expect(screen.getByRole('alert').textContent.trim()).toBe('Choose at least one option.');
		expect(screen.getByRole('group', { description: 'Choose at least one option.' }).classList.contains('invalid')).toBe(true);
		await user.click(box('Matte'));
		expect(screen.queryByRole('alert')).toBeNull();
		// and it does not flash up at once the next time
		await user.click(box('Matte'));
		expect(screen.queryByRole('alert')).toBeNull();
	});

	it('an untouched group shows nothing when it is only passed, nor when the app checks the form', async () => {
		const user = userEvent.setup();
		const { form } = inForm({ required: true });
		expect(form.checkValidity()).toBe(false);
		await flush();
		await user.tab();
		await user.tab();
		await user.tab();
		await user.tab();
		expect(document.activeElement?.localName).toBe('button');
		expect(screen.queryByRole('alert')).toBeNull();
	});

	it('leaving the window is not leaving the group', async () => {
		const user = userEvent.setup();
		inForm({ required: true, value: ['gel'] });
		await user.click(box('Gel'));
		await fireEvent.focusOut(box('Gel'));
		expect(screen.queryByRole('alert')).toBeNull();
	});

	it('a blocked submit shows it: the browser takes the user to the group, or Enter was pressed in it', async () => {
		const { form } = inForm({ required: true });
		// jsdom checks the form but moves no focus: a browser does it in the same task
		form.requestSubmit();
		box('Matte').focus();
		await flush();
		expect(screen.getByRole('alert').textContent.trim()).toBe('Choose at least one option.');
		document.body.replaceChildren();

		const second = inForm({ required: true });
		box('Matte').focus();
		await fireEvent.keyDown(box('Matte'), { key: 'Enter' });
		second.form.requestSubmit();
		await flush();
		expect(screen.getByRole('alert')).toBeTruthy();
	});

	it('the error of the app wins over the own message', async () => {
		const user = userEvent.setup();
		const { after } = inForm({ required: true, value: ['gel'], error: 'From the server' });
		await user.click(box('Gel'));
		await user.click(after);
		expect(screen.getAllByRole('alert').map((e) => e.textContent.trim())).toEqual(['From the server']);
	});

	it('form.reset() keeps showing the bound value and ends the message; a new value in onreset wins', async () => {
		const user = userEvent.setup();
		const { form, props, after, sent } = inForm({ min: 2, value: ['gel'] });
		await user.click(box('Holo'));
		await user.click(box('Gel'));
		await user.click(after);
		expect(screen.getByRole('alert')).toBeTruthy();
		form.reset();
		await flush();
		expect(props.value).toEqual(['holo']);
		expect(checked()).toEqual(['holo']);
		expect(sent()).toEqual(['holo']);
		expect(screen.queryByRole('alert')).toBeNull();
		form.addEventListener('reset', () => (props.value = ['matte', 'gel']));
		form.reset();
		await flush();
		expect(checked()).toEqual(['matte', 'gel']);
		expect(sent()).toEqual(['matte', 'gel']);
		expect(form.checkValidity()).toBe(true);
	});

	it('inside a custom element the host hears of the problem at once, and the inner boxes carry no message', async () => {
		const user = userEvent.setup();
		const problems: unknown[] = [];
		const host: TypedTextHost = { changed: () => problems.push(host.field?.problem?.flag) };
		const Provider: Component<Record<string, never>> = (anchor) => {
			provideTypedTextHost(host);
			return (ToggleGroup as unknown as Component<Record<string, unknown>>)(anchor, { label: 'Finish', options, min: 2 });
		};
		render(Provider);
		expect(host.field?.problem).toEqual({ flag: 'valueMissing', message: 'Choose at least 2 options.' });
		await user.click(box('Gel'));
		expect(problems.at(-1)).toBe('rangeUnderflow');
		await user.click(box('Holo'));
		expect(problems.at(-1)).toBeUndefined();
		expect(boxes().every((b) => !b.validity.customError)).toBe(true);
	});

	it('a submit brings a value set in the same task up to date', async () => {
		const { form, props, sent } = inForm({ value: ['gel'] });
		const seen: unknown[] = [];
		form.addEventListener('submit', (e) => {
			e.preventDefault();
			seen.push(sent());
		});
		props.value = ['holo'];
		form.requestSubmit();
		expect(seen).toEqual([['holo']]);
		await flush();
	});
});
