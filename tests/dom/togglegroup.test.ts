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
import ToggleGroupForm from './harness/ToggleGroupForm.svelte';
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
	hint?: string;
	announce?: boolean;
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

describe('ToggleGroup: the options change under it', () => {
	const chosenFirst = (value: string[]) => [...options].sort((a, b) => Number(value.includes(b.value)) - Number(value.includes(a.value)));

	it('options sorted or shortened in onchange: the right boxes stay on and are submitted', async () => {
		const user = userEvent.setup();
		const { props, sent } = inForm({ value: ['holo'] });
		const seen: unknown[] = [];
		props.onchange = (value) => {
			props.options = chosenFirst(value);
			// in the same task, before Svelte moves the chips
			queueMicrotask(() => seen.push(sent().sort()));
		};
		await user.click(box('Gel'));
		expect(props.value).toEqual(['gel', 'holo']);
		expect(boxes().map((b) => [b.value, b.checked])).toEqual([
			['gel', true],
			['holo', true],
			['matte', false]
		]);
		expect(sent()).toEqual(['gel', 'holo']);
		expect(seen).toEqual([['gel', 'holo']]);
		props.onchange = () => (props.options = options.slice(1));
		await user.click(box('Holo'));
		expect(checked()).toEqual(['gel']);
		expect(sent()).toEqual(['gel']);
	});

	it('options sorted in a reset handler', async () => {
		const { form, props, sent } = inForm({ value: ['holo'] });
		form.addEventListener('reset', () => (props.options = [...options].reverse()));
		form.reset();
		await flush();
		expect(checked()).toEqual(['holo']);
		expect(sent()).toEqual(['holo']);
	});

	it('the message is on the chip of the option, also when the options move in onchange', async () => {
		const user = userEvent.setup();
		const { props, form } = inForm({ min: 2, value: [] });
		let carriers: string[] = [];
		props.onchange = () => {
			props.options = [...options].reverse();
			queueMicrotask(() => (carriers = boxes().flatMap((b) => (b.validity.customError ? [b.value] : []))));
		};
		await user.click(box('Gel'));
		expect(carriers).toEqual(['holo']);
		expect(boxes().flatMap((b) => (b.validity.customError ? [b.value] : []))).toEqual(['holo']);
		expect(form.checkValidity()).toBe(false);
	});

	it('the message is back at once when a disabled group is enabled', async () => {
		const { props, form } = inForm({ required: true, disabled: true });
		expect(form.checkValidity()).toBe(true);
		props.disabled = false;
		await flush();
		expect(form.checkValidity()).toBe(false);
	});

	it('a repeated value counts once and what is no object is left out', async () => {
		const user = userEvent.setup();
		const messy = [null, 'x', undefined, ...options, { value: 'gel', label: 'Gel again' }] as unknown as ToggleOption[];
		const { props, form, sent } = inForm({ options: messy, min: 9 });
		expect(boxes().map((b) => b.value)).toEqual(['matte', 'gel', 'holo']);
		expect(form.checkValidity()).toBe(false);
		expect(boxes()[0]?.validationMessage).toBe('Choose at least 3 options.');
		await user.click(box('Gel'));
		expect(props.value).toEqual(['gel']);
		expect(sent()).toEqual(['gel']);
	});

	it('numbers as values are taken as text', async () => {
		const user = userEvent.setup();
		const { props, sent } = inForm({
			options: [
				{ value: 1, label: 'One' },
				{ value: 2, label: 'Two' }
			] as unknown as ToggleOption[],
			value: [2] as unknown as string[]
		});
		expect(checked()).toEqual(['2']);
		await user.click(box('One'));
		expect(props.value).toEqual(['1', '2']);
		expect(sent()).toEqual(['1', '2']);
	});
});

describe('ToggleGroup: a form inside the same component', () => {
	function mounted(initial: { value?: string[]; min?: number; required?: boolean }, type: 'change' | 'input') {
		const onchange = vi.fn();
		render(ToggleGroupForm, { options, onchange, ...initial });
		const form = document.querySelector('form') as HTMLFormElement;
		const submits: unknown[] = [];
		const invalid = vi.fn();
		form.addEventListener('invalid', invalid, true);
		form.addEventListener('submit', (e) => {
			e.preventDefault();
			submits.push(new FormData(form).getAll('f'));
		});
		form.addEventListener(type, () => form.requestSubmit());
		return { onchange, submits, invalid };
	}

	it.each(['change', 'input'] as const)('a %s listener on the form that submits sees the new state', async (type) => {
		const user = userEvent.setup();
		const { onchange, submits, invalid } = mounted({ required: true }, type);
		await user.click(box('Gel'));
		expect(submits).toEqual([['gel']]);
		expect(invalid).not.toHaveBeenCalled();
		await user.click(box('Gel'));
		expect(submits).toHaveLength(1);
		expect(invalid).toHaveBeenCalledTimes(1);
		// once per toggle, although both events are handled
		expect(onchange.mock.calls).toEqual([[['gel']], [[]]]);
	});
});

describe('ToggleGroup: the message waits for the click', () => {
	/** Going below the minimum, then a press on what comes after the group. */
	async function pressOutside(initial: Partial<TestProps> = {}) {
		const user = userEvent.setup();
		const mounted = inForm({ required: true, value: ['gel'], ...initial });
		await user.click(box('Gel'));
		await user.pointer({ keys: '[MouseLeft>]', target: mounted.after });
		await flush();
		expect(document.activeElement).toBe(mounted.after);
		return { user, ...mounted };
	}
	const later = () => new Promise((r) => setTimeout(r, 5));

	it('nothing moves while the button is down, the message comes after the click', async () => {
		const { user, after } = await pressOutside();
		await later();
		expect(screen.queryByRole('alert')).toBeNull();
		const during: boolean[] = [];
		after.addEventListener('click', () => during.push(screen.queryByRole('alert') !== null));
		await user.pointer('[/MouseLeft]');
		await later();
		expect(during).toEqual([false]);
		expect(screen.getByRole('alert')).toBeTruthy();
	});

	it.each(['pointercancel', 'dragend', 'blur'])('%s ends the press without a click', async (type) => {
		await pressOutside();
		window.dispatchEvent(new Event(type));
		await later();
		expect(screen.getByRole('alert')).toBeTruthy();
	});

	it('the keyboard ends it at once', async () => {
		await pressOutside();
		await fireEvent.keyDown(document.body, { key: 'Tab' });
		await flush();
		expect(screen.getByRole('alert')).toBeTruthy();
	});

	it('nothing is shown when the choice is enough by then, the form was reset, or the focus is back', async () => {
		const enough = await pressOutside();
		enough.props.value = ['holo'];
		await flush();
		await enough.user.pointer('[/MouseLeft]');
		await later();
		enough.props.value = [];
		await later();
		expect(screen.queryByRole('alert')).toBeNull();
		document.body.replaceChildren();

		const reset = await pressOutside();
		reset.form.reset();
		await reset.user.pointer('[/MouseLeft]');
		await later();
		expect(screen.queryByRole('alert')).toBeNull();
		document.body.replaceChildren();

		const back = await pressOutside();
		box('Holo').focus();
		await back.user.pointer('[/MouseLeft]');
		await later();
		expect(screen.queryByRole('alert')).toBeNull();
	});

	it('leaves no listener and no timer behind', async () => {
		const live = new Set<unknown>();
		const add = vi.spyOn(window, 'addEventListener').mockImplementation((type, fn) => void live.add(`${type}${String(fn)}`));
		const remove = vi.spyOn(window, 'removeEventListener').mockImplementation((type, fn) => void live.delete(`${type}${String(fn)}`));
		const clear = vi.spyOn(globalThis, 'clearTimeout');
		try {
			const { unmount } = render(ToggleGroup, { label: 'Finish', options });
			expect(live.size).toBeGreaterThan(5);
			clear.mockClear();
			unmount();
			expect(live.size).toBe(0);
			expect(clear).toHaveBeenCalled();
		} finally {
			for (const spy of [add, remove, clear]) spy.mockRestore();
		}
	});
});

describe('ToggleGroup: what is said about the rule and the error', () => {
	const describe = (el: Element): string =>
		(el.getAttribute('aria-describedby') ?? '')
			.split(' ')
			.filter(Boolean)
			.map((id) => document.getElementById(id)?.textContent.trim())
			.join(' | ');
	const group = () => screen.getByRole('group');

	it('a minimum above 1 is visible without a hint, and said once', async () => {
		const { props } = inForm({ min: 2 });
		expect(document.querySelector('.k-field > .desc')?.textContent).toBe('Choose at least 2 options.');
		expect(document.querySelector('.rule')).toBeNull();
		expect(describe(group())).toBe('Choose at least 2 options.');
		// with a hint of the app it stays a description
		props.hint = 'Your favourites';
		await flush();
		expect(document.querySelector('.k-field > .desc')?.textContent).toBe('Your favourites');
		expect(describe(group())).toBe('Your favourites | Choose at least 2 options.');
		// one is what the asterisk means
		props.hint = '';
		props.min = 1;
		await flush();
		expect(document.querySelector('.k-field > .desc')).toBeNull();
		expect(describe(group())).toBe('Choose at least one option.');
	});

	it.each([1, 2])('a disabled group states no rule (min %i)', (min) => {
		inForm({ min, disabled: true });
		expect(group().getAttribute('aria-describedby')).toBeNull();
		expect(document.querySelector('.rule, .desc')).toBeNull();
	});

	it('only chips the user can change are invalid', async () => {
		const { props } = inForm({ error: 'Wrong', options: options.map((o) => ({ ...o, disabled: o.value === 'matte' })) });
		expect(boxes().map((b) => b.getAttribute('aria-invalid'))).toEqual([null, 'true', 'true']);
		props.disabled = true;
		await flush();
		expect(boxes().map((b) => b.getAttribute('aria-invalid'))).toEqual([null, null, null]);
	});

	it('the first chip that can be reached refers to the error; the group does not while the focus is there', async () => {
		const { props } = inForm({
			error: 'Wrong',
			announce: false,
			options: options.map((o) => ({ ...o, disabled: o.value === 'matte' }))
		});
		expect(boxes().map(describe)).toEqual(['', 'Wrong', '']);
		expect(describe(group())).toBe('Wrong');
		box('Gel').focus();
		await flush();
		expect(describe(group())).toBe('');
		box('Holo').focus();
		await flush();
		expect(describe(group())).toBe('Wrong');
		props.error = undefined;
		await flush();
		expect(boxes().map(describe)).toEqual(['', '', '']);
	});

	it('an empty text never makes the group valid', async () => {
		const { props, form } = inForm({ required: true, minText: '' });
		const message = () => boxes()[0]?.validationMessage;
		expect(message()).toBe('Choose at least one option.');
		setStrings({ toggleGroup: { minOneText: 'Pick one', minText: '' } });
		await flush();
		expect(message()).toBe('Pick one');
		props.min = 2;
		await flush();
		expect(message()).toBe('Choose at least 2 options.');
		expect(form.checkValidity()).toBe(false);
	});
});

describe('ToggleGroup: a form built apart and put into a shadow tree', () => {
	it.each([true, false])('form.reset() keeps the value (toggled before: %s)', async (toggled) => {
		const form = document.createElement('form');
		const props = reactive<TestProps>({ label: 'Finish', options, value: ['gel'], name: 'f' });
		render(ToggleGroup, { target: form, props });
		await flush();
		const host = document.body.appendChild(document.createElement('div'));
		host.attachShadow({ mode: 'open' }).append(form);
		if (toggled) form.querySelectorAll('input')[2]?.click();
		await flush();
		form.reset();
		await flush();
		expect(props.value).toEqual(toggled ? ['gel', 'holo'] : ['gel']);
		expect(new FormData(form).getAll('f')).toEqual(props.value);
	});

	it('a blocked submit is noticed there', async () => {
		const form = document.createElement('form');
		const props = reactive<TestProps>({ label: 'Finish', options, value: ['gel'], name: 'f', required: true });
		render(ToggleGroup, { target: form, props });
		await flush();
		const root = document.body.appendChild(document.createElement('div')).attachShadow({ mode: 'open' });
		root.append(form);
		const first = form.querySelectorAll('input')[0] as HTMLInputElement;
		form.querySelectorAll('input')[1]?.click();
		form.requestSubmit();
		first.focus();
		await flush();
		expect(root.querySelector('[role="alert"]')).not.toBeNull();
	});
});
