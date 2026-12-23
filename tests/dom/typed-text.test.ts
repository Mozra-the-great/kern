/**
 * #252: text that is no date, colour or number makes DatePicker, ColorPicker and NumberInput invalid for a native <form>,
 * like the native `badInput`: submit by button, Enter and requestSubmit(), committed or still being typed; what ends the
 * invalid state (correcting, clearing, a value from outside, reset, the popup), required and disabled, the messages in
 * English and German. A number that is replaced (clamped, or the last valid one) is shown before it is submitted.
 * The custom elements are tested by tests/elements/bad-input.spec.ts.
 */
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { flushSync, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ColorPicker from '../../src/lib/components/ColorPicker.svelte';
import DatePicker from '../../src/lib/components/DatePicker.svelte';
import NumberInput from '../../src/lib/components/NumberInput.svelte';
import { de } from '../../src/lib/components/strings-de.js';
import { resetStrings, setStrings } from '../../src/lib/components/strings.js';
import { flushNow, provideTypedTextHost, type TypedTextHost } from '../../src/lib/components/typed-text.svelte.js';
import { flush } from './helpers.js';
import { reactive } from './reactive.svelte.js';

type Props = Record<string, unknown> & { value?: string | number | null | undefined };

let form: HTMLFormElement;
let fieldset: HTMLFieldSetElement;
let submits: string[];

beforeEach(() => {
	submits = [];
	document.body.innerHTML =
		'<form><fieldset></fieldset><button id="send">Send</button><button id="reset" type="reset">Reset</button></form>';
	form = document.querySelector('form') as HTMLFormElement;
	fieldset = document.querySelector('fieldset') as HTMLFieldSetElement;
	form.addEventListener('submit', (e) => {
		e.preventDefault();
		submits.push([...new FormData(form)].map(([k, v]) => `${k}=${v as string}`).join());
	});
});
afterEach(() => {
	resetStrings();
	document.body.innerHTML = '';
});

function mount(component: unknown, initial: Props): Props {
	const props = reactive<Props>({ name: 'n', label: 'Field', locale: 'en-US', ...initial });
	render(component as Component<Props>, { target: fieldset, props });
	flushSync();
	return props;
}
const input = (): HTMLInputElement => form.querySelector<HTMLInputElement>('input[type="text"]') as HTMLInputElement;
const send = (): HTMLElement => document.getElementById('send') as HTMLElement;
/** What a script or a password manager does: nothing is flushed and the field keeps the focus. */
function typeNow(text: string): void {
	input().value = text;
	input().dispatchEvent(new InputEvent('input', { bubbles: true }));
}

const CASES = [
	{ name: 'DatePicker', component: DatePicker, stored: '2026-01-02', bad: '99.99.2026', good: '3/4/2026', value: '2026-03-04' },
	{ name: 'ColorPicker', component: ColorPicker, stored: '#112233', bad: 'nope', good: '#f00', value: '#ff0000' }
];
const MESSAGES = {
	DatePicker: ['Enter a valid date.', 'Gültiges Datum eingeben.'],
	ColorPicker: ['Enter a color as #rgb, #rrggbb or #rrggbbaa.', 'Farbe als #rgb, #rrggbb oder #rrggbbaa eingeben.']
} as Record<string, [string, string]>;

describe.each(CASES)('$name with invalid text in a native form', ({ name, component, stored, bad, good, value }) => {
	it('is not submitted by a click, by Enter or by requestSubmit(); the value is empty and the error shows', async () => {
		const user = userEvent.setup();
		const props = mount(component, { value: stored });
		await user.clear(input());
		await user.type(input(), bad);
		await user.click(send());
		expect(submits).toEqual([]);
		expect(props.value).toBe('');
		expect(input().value).toBe(bad);
		expect(screen.getByRole('alert').textContent).toContain(MESSAGES[name][0]);
		await user.type(input(), '{Enter}');
		form.requestSubmit();
		expect(submits).toEqual([]);
		expect(form.checkValidity()).toBe(false);
		expect(form.reportValidity()).toBe(false);
	});

	it('is invalid while it is typed, before a flush and without blur; the value and the error wait for the commit', () => {
		const props = mount(component, { value: stored });
		typeNow(bad);
		expect(form.checkValidity()).toBe(false);
		form.requestSubmit();
		expect(submits).toEqual([]);
		expect(props.value).toBe(stored);
		expect(screen.queryByRole('alert')).toBeNull();
	});

	it('typed text that was not committed yet is taken over by the submit, and reported before it', () => {
		const onchange = vi.fn((v: string) => void submits.push(`change ${v}`));
		const props = mount(component, { value: stored, required: true, onchange });
		typeNow(good);
		form.requestSubmit();
		expect(submits).toEqual([`change ${value}`, `n=${value}`]);
		expect(props.value).toBe(value);
		typeNow('');
		form.requestSubmit();
		expect(submits).toHaveLength(2);
		props.required = false;
		flushSync();
		form.requestSubmit();
		expect(submits.slice(2)).toEqual(['change ', 'n=']);
	});

	it('a value set in the same task wins over the text', () => {
		const props = mount(component, { value: '' });
		typeNow(good);
		props.value = stored;
		form.requestSubmit();
		expect(submits).toEqual([`n=${stored}`]);
		expect(props.value).toBe(stored);
	});

	it('another form does not commit the text', () => {
		const props = mount(component, { value: '' });
		document.body.insertAdjacentHTML('beforeend', '<form id="other"></form>');
		const other = document.getElementById('other') as HTMLFormElement;
		other.addEventListener('submit', (e) => e.preventDefault());
		typeNow(good);
		other.requestSubmit();
		other.reset();
		expect(props.value).toBe('');
		expect(input().value).toBe(good);
	});

	it('correcting, clearing, a value from outside and a pick in the popup end it', async () => {
		const user = userEvent.setup();
		const props = mount(component, { value: stored });
		const spoil = async () => {
			await user.clear(input());
			await user.type(input(), bad);
			await user.tab();
			expect(form.checkValidity()).toBe(false);
		};
		await spoil();
		typeNow(good);
		expect(form.checkValidity()).toBe(true);
		await user.click(send());
		expect(submits).toEqual([`n=${value}`]);
		await spoil();
		await user.clear(input());
		expect(form.checkValidity()).toBe(true);
		await user.tab();
		expect(screen.queryByRole('alert')).toBeNull();
		await spoil();
		props.value = stored;
		flushSync();
		expect(form.checkValidity()).toBe(true);
		expect(screen.queryByRole('alert')).toBeNull();
		await spoil();
		await user.click(form.querySelector('[aria-haspopup="dialog"]') as HTMLElement);
		await vi.waitFor(() => expect(document.activeElement?.closest('[role="dialog"]')).toBeTruthy());
		await user.keyboard(component === DatePicker ? '{Enter}' : '{ArrowRight}');
		expect(form.checkValidity()).toBe(true);
		expect(props.value).not.toBe('');
	});

	it('form.reset() ends it at once and shows the bound value, which it leaves alone', async () => {
		const props = mount(component, { value: '' });
		typeNow(bad);
		input().dispatchEvent(new Event('change', { bubbles: true }));
		expect(form.checkValidity()).toBe(false);
		form.reset();
		expect(form.checkValidity()).toBe(true);
		expect(input().value).toBe('');
		props.value = stored;
		flushSync();
		const shown = input().value;
		typeNow(bad);
		form.reset();
		expect(form.checkValidity()).toBe(true);
		expect(input().value).toBe(shown);
		await flush();
		expect(input().value).toBe(shown);
		expect(props.value).toBe(stored);
		form.requestSubmit();
		expect(submits).toEqual([`n=${stored}`]);
		// a cancelled reset changes nothing
		typeNow(bad);
		form.addEventListener('reset', (e) => e.preventDefault());
		form.reset();
		expect(form.checkValidity()).toBe(false);
	});

	it('optional and required, empty: only the required field is invalid', () => {
		const props = mount(component, {});
		expect(form.checkValidity()).toBe(true);
		props.required = true;
		flushSync();
		expect(form.checkValidity()).toBe(false);
		typeNow(bad);
		expect(input().validity.customError).toBe(true);
	});

	it('a disabled field, also in a disabled fieldset, blocks nothing and is not committed', () => {
		const onchange = vi.fn();
		const props = mount(component, { value: '', onchange });
		typeNow(bad);
		fieldset.disabled = true;
		form.requestSubmit();
		expect(submits).toEqual(['']);
		fieldset.disabled = false;
		expect(form.checkValidity()).toBe(false);
		props.disabled = true;
		flushSync();
		form.requestSubmit();
		expect(submits).toEqual(['', '']);
		expect(onchange).not.toHaveBeenCalled();
	});

	it('the message comes from the catalogue, follows the language and can be replaced', () => {
		const props = mount(component, {});
		typeNow(bad);
		expect(input().validationMessage).toBe(MESSAGES[name][0]);
		setStrings(de);
		flushSync();
		expect(input().validationMessage).toBe(MESSAGES[name][1]);
		expect(input().value).toBe(bad);
		props.invalidText = 'Mine';
		flushSync();
		expect(input().validationMessage).toBe('Mine');
		// an empty text cannot switch the check off
		props.invalidText = '';
		flushSync();
		expect(input().validationMessage).toBe(MESSAGES[name][1]);
	});

	it('a message the page set on the input comes back when the text is corrected', () => {
		mount(component, { value: stored });
		input().setCustomValidity('Taken');
		typeNow(good);
		expect(input().validationMessage).toBe('Taken');
		typeNow(bad);
		expect(input().validationMessage).toBe(MESSAGES[name][0]);
		typeNow(good);
		expect(input().validationMessage).toBe('Taken');
		// set and cleared while the text is invalid
		typeNow(bad);
		input().setCustomValidity('Other');
		typeNow(`${bad}!`);
		expect(input().validationMessage).toBe(MESSAGES[name][0]);
		input().setCustomValidity('');
		typeNow(bad);
		typeNow(good);
		expect(form.checkValidity()).toBe(true);
	});

	it('a page that clears every message on input does not let the text through', async () => {
		const user = userEvent.setup();
		mount(component, { value: stored });
		document.addEventListener('input', (e) => (e.target as HTMLInputElement).setCustomValidity(''), { once: true });
		typeNow(bad);
		expect(form.checkValidity()).toBe(true);
		form.requestSubmit();
		expect(submits).toEqual([]);
		await user.click(send());
		expect(submits).toEqual([]);
	});

	it('a listener between the field and the form already sees the new validity', () => {
		mount(component, {});
		const seen: boolean[] = [];
		(input().parentElement as HTMLElement).addEventListener('input', () => seen.push(form.checkValidity()));
		typeNow(bad);
		typeNow(good);
		expect(seen).toEqual([false, true]);
	});

	it('an edit that onchange rejects during the submit is checked again', () => {
		const props = mount(component, { value: '', required: true, onchange: () => (props.value = '') });
		typeNow(good);
		form.requestSubmit();
		expect(submits).toEqual([]);
		typeNow(good);
		form.noValidate = true;
		form.requestSubmit();
		expect(submits).toEqual(['n=']);
		form.noValidate = false;
		typeNow(good);
		send().setAttribute('formnovalidate', '');
		form.requestSubmit(send());
		expect(submits).toEqual(['n=', 'n=']);
	});

	it('a value the submit handler sets is what the form holds afterwards', () => {
		const props = mount(component, { value: '' });
		form.addEventListener('submit', () => (props.value = ''));
		typeNow(good);
		form.requestSubmit();
		flushSync();
		expect(submits).toEqual([`n=${value}`]);
		expect(new FormData(form).get('n')).toBe('');
	});

	it('retyping the text from before the edit commits it on blur, although the browser fires no change event', () => {
		const props = mount(component, { value: stored });
		const before = input().value;
		input().focus();
		typeNow(bad);
		input().dispatchEvent(new Event('change', { bubbles: true }));
		expect(props.value).toBe('');
		typeNow(before);
		input().blur();
		flushSync();
		expect(props.value).toBe(stored);
		expect(screen.queryByRole('alert')).toBeNull();
		// the window losing the focus is not leaving the field
		input().focus();
		typeNow(bad);
		input().dispatchEvent(new FocusEvent('blur'));
		expect(props.value).toBe(stored);
	});

	it('mounted before it is put into the form', () => {
		const box = document.createElement('div');
		const props = reactive<Props>({ name: 'n', value: '', locale: 'en-US' });
		render(component as Component<Props>, { target: box, props });
		flushSync();
		fieldset.append(box);
		typeNow(good);
		form.requestSubmit();
		expect(submits).toEqual([`n=${value}`]);
	});

	it('with novalidate the invalid text is submitted as an empty value', () => {
		const props = mount(component, { value: stored });
		form.noValidate = true;
		typeNow(bad);
		form.requestSubmit();
		expect(submits).toEqual(['n=']);
		expect(props.value).toBe('');
	});
});

describe.each([
	{ name: 'DatePicker', component: DatePicker, texts: ['1/2/2026', '1/3/2026', '1/4/2026'], taken: '2026-01-02', last: '2026-01-04' },
	{ name: 'ColorPicker', component: ColorPicker, texts: ['#111111', '#222222', '#333333'], taken: '#111111', last: '#333333' },
	{ name: 'NumberInput', component: NumberInput, texts: ['2', '3', '4'], taken: 2, last: '4' }
])('$name and a message of the page', ({ component, texts, taken, last }) => {
	it('set and removed while valid text is typed, it does not come back', () => {
		mount(component, {});
		typeNow(texts[0]);
		input().setCustomValidity('Taken');
		typeNow(texts[1]);
		expect(input().validationMessage).toBe('Taken');
		form.requestSubmit();
		expect(submits).toEqual([]);
		input().setCustomValidity('');
		typeNow(texts[2]);
		expect(input().validationMessage).toBe('');
		form.requestSubmit();
		expect(submits).toEqual([`n=${last}`]);
	});

	it('removed while the field is disabled, it does not come back', () => {
		const props = mount(component, {});
		input().setCustomValidity('Taken');
		typeNow(texts[0]);
		for (const disabled of [true, false]) {
			props.disabled = disabled;
			flushSync();
			// kept as long as the page keeps it
			expect(input().validity.customError).toBe(true);
		}
		props.disabled = true;
		flushSync();
		input().setCustomValidity('');
		// a new value checks the field again while it is disabled
		props.value = typeof taken === 'number' ? Number(last) : last;
		flushSync();
		expect(input().validity.customError).toBe(false);
		props.disabled = false;
		flushSync();
		form.requestSubmit();
		expect(submits).toEqual([`n=${last}`]);
	});

	it('set and removed by onchange, the form can be submitted again', async () => {
		const user = userEvent.setup();
		mount(component, { onchange: (v: unknown) => input().setCustomValidity(v === taken ? 'Taken' : '') });
		await user.type(input(), texts[0]);
		await user.click(send());
		expect(submits).toEqual([]);
		await user.clear(input());
		await user.type(input(), texts[2]);
		await user.click(send());
		await user.click(send());
		expect(submits).toEqual([`n=${last}`, `n=${last}`]);
	});
});

describe('the submit takes over an edit', () => {
	it('also when onchange throws', () => {
		const report = vi.fn((e: ErrorEvent) => e.preventDefault());
		window.addEventListener('error', report);
		try {
			mount(DatePicker, {
				value: '2026-01-01',
				onchange: () => {
					throw new Error('app');
				}
			});
			typeNow('3/4/2026');
			form.requestSubmit();
			expect(submits).toEqual(['n=2026-03-04']);
			expect(report).toHaveBeenCalledTimes(1);
		} finally {
			window.removeEventListener('error', report);
		}
	});

	it('and brings the elements of the form up to date before it is checked again', () => {
		const props = mount(DatePicker, { value: '', onchange: () => (rejected = true) });
		let rejected = false;
		// a form-associated element: its validity follows its state only when it is asked to
		const other = document.createElement('input');
		Object.assign(other, { kernSync: () => other.setCustomValidity(rejected ? 'no' : '') });
		form.append(other);
		typeNow('3/4/2026');
		form.requestSubmit();
		expect(props.value).toBe('2026-03-04');
		expect(submits).toEqual([]);
	});
});

describe('built outside the document', () => {
	const build = (value: string) => {
		const box = document.createElement('div');
		const props = reactive<Props>({ name: 'n', value, locale: 'en-US' });
		render(DatePicker as unknown as Component<Props>, { target: box, props });
		flushSync();
		return { box, props };
	};
	it('a form reset without any use before shows the value', () => {
		const { box } = build('2026-03-04');
		fieldset.append(box);
		form.reset();
		expect(input().value).toBe('03/04/2026');
	});

	it('used only through the calendar in a shadow root, the reset is heard', async () => {
		const { box, props } = build('');
		const root = document.body.appendChild(document.createElement('div')).attachShadow({ mode: 'open' });
		const own = root.appendChild(document.createElement('form'));
		own.append(box);
		box.querySelector<HTMLElement>('button.cal')?.click();
		await flush();
		box.querySelector<HTMLElement>('td[tabindex="0"]')?.click();
		await flush();
		const field = box.querySelector('input[type="text"]') as HTMLInputElement;
		const shown = field.value;
		expect(shown).not.toBe('');
		own.reset();
		await flush();
		expect(field.value).toBe(shown);
		expect(props.value).not.toBe('');
	});
});

describe('what the text means can change', () => {
	it('DatePicker: limits and locale apply to the typed text', () => {
		const props = mount(DatePicker, { value: '', locale: 'en-US' });
		typeNow('12/31/2026');
		expect(form.checkValidity()).toBe(true);
		props.max = '2026-06-30';
		flushSync();
		expect(form.checkValidity()).toBe(false);
		props.max = undefined;
		flushSync();
		expect(form.checkValidity()).toBe(true);
		props.locale = 'de-DE';
		flushSync();
		expect(input().value).toBe('12/31/2026');
		expect(form.checkValidity()).toBe(false);
	});

	it('ColorPicker: `alpha` keeps the typed text; a value from the page that is no colour is invalid too', () => {
		const props = mount(ColorPicker, { value: '' });
		typeNow('nope');
		props.alpha = true;
		flushSync();
		expect(input().value).toBe('nope');
		expect(form.checkValidity()).toBe(false);
		props.value = 'red';
		flushSync();
		expect(input().value).toBe('red');
		expect(form.checkValidity()).toBe(false);
		props.field = false;
		flushSync();
		expect(form.checkValidity()).toBe(true);
	});
});

describe('NumberInput in a native form', () => {
	const type = async (user: ReturnType<typeof userEvent.setup>, text: string) => {
		await user.clear(input());
		if (text) await user.type(input(), text);
	};

	it('text that is no number is invalid while it is typed; the last number stays the value', () => {
		const props = mount(NumberInput, { value: 7 });
		typeNow('7x');
		expect(form.checkValidity()).toBe(false);
		form.requestSubmit();
		expect(submits).toEqual([]);
		expect(props.value).toBe(7);
		expect(input().validationMessage).toBe('Enter a number.');
		typeNow('8');
		form.requestSubmit();
		expect(submits).toEqual(['n=8']);
		typeNow('');
		expect(form.checkValidity()).toBe(true);
	});

	it('a typed number out of range is invalid until it is replaced', () => {
		const props = mount(NumberInput, { value: 5, min: 1, max: 1000, locale: 'de-DE' });
		typeNow('5000');
		form.requestSubmit();
		expect(submits).toEqual([]);
		expect(input().validationMessage).toBe('Enter a number of at most 1000.');
		typeNow('0');
		expect(input().validationMessage).toBe('Enter a number of at least 1.');
		setStrings(de);
		flushSync();
		expect(input().validationMessage).toBe('Zahl ab 1 eingeben.');
		typeNow('5000');
		expect(input().validationMessage).toBe('Zahl bis höchstens 1000 eingeben.');
		typeNow('x');
		expect(input().validationMessage).toBe('Zahl eingeben.');
		Object.assign(props, { invalidText: 'No', minText: 'Min {min}', maxText: 'Max {max}' });
		flushSync();
		expect(input().validationMessage).toBe('No');
		typeNow('0');
		expect(input().validationMessage).toBe('Min 1');
		typeNow('5000');
		expect(input().validationMessage).toBe('Max 1000');
	});

	for (const [text, shown] of [
		['500', '10'],
		['0', '1'],
		['7x', '7']
	]) {
		it(`"${text}" becomes ${shown}: Enter and the click show it, the next one submits`, async () => {
			const user = userEvent.setup();
			mount(NumberInput, { value: 7, min: 1, max: 10 });
			await type(user, text);
			await user.keyboard('{Enter}');
			expect(submits).toEqual([]);
			expect(input().value).toBe(shown);
			await user.keyboard('{Enter}');
			expect(submits).toEqual([`n=${shown}`]);

			await type(user, text);
			await user.click(send());
			expect(submits).toHaveLength(1);
			expect(input().value).toBe(shown);
			await flush();
			// the reason stays readable until the next action
			expect(input().validationMessage).not.toBe('');
			await user.click(send());
			expect(submits).toEqual([`n=${shown}`, `n=${shown}`]);
		});
	}

	it('a stored value out of range is replaced and shown first as well', async () => {
		const user = userEvent.setup();
		mount(NumberInput, { value: 500, max: 10 });
		await user.click(input());
		await user.click(send());
		expect(submits).toEqual([]);
		await user.keyboard('{Tab}');
		expect(form.checkValidity()).toBe(true);
	});

	it('leaving the field by keyboard, or a click that submits nothing, holds nothing back', async () => {
		const user = userEvent.setup();
		mount(NumberInput, { value: 7, max: 10 });
		await type(user, '500');
		await user.tab();
		expect(form.checkValidity()).toBe(true);
		await type(user, '500');
		await user.click(document.body);
		await flush();
		expect(form.checkValidity()).toBe(true);
		// a script's click after the press
		await type(user, '500');
		await user.pointer({ target: document.body, keys: '[MouseLeft>]' });
		send().click();
		expect(submits).toEqual(['n=10']);
	});

	it('a click without a press (assistive technology) after the blocked one submits', async () => {
		const user = userEvent.setup();
		mount(NumberInput, { value: 7, max: 10 });
		await type(user, '500');
		await user.click(send());
		await flush();
		expect(form.checkValidity()).toBe(false);
		send().click();
		expect(submits).toEqual(['n=10']);
	});

	it.each([
		['disabled', (props: Props) => Object.assign(props, { disabled: true })],
		['a new value', (props: Props) => Object.assign(props, { value: 3 })]
	])('the click that is held back is forgotten with %s', async (_, act) => {
		const user = userEvent.setup();
		const props = mount(NumberInput, { value: 7, max: 10 });
		await type(user, '500');
		await user.click(send());
		await flush();
		expect(form.checkValidity()).toBe(false);
		act(props);
		flushSync();
		props.disabled = false;
		flushSync();
		form.requestSubmit();
		expect(submits).toEqual([`n=${String(props.value)}`]);
	});

	it('step keys and a value from outside end it', async () => {
		const user = userEvent.setup();
		const props = mount(NumberInput, { value: 7 });
		await type(user, 'x');
		expect(form.checkValidity()).toBe(false);
		await user.keyboard('{ArrowUp}');
		expect(form.checkValidity()).toBe(true);
		await type(user, 'x');
		props.value = 3;
		flushSync();
		expect(input().value).toBe('3');
		expect(form.checkValidity()).toBe(true);
	});

	it('form.reset() drops the edit and shows the last committed number', async () => {
		const user = userEvent.setup();
		const props = mount(NumberInput, { value: 7, max: 10 });
		for (const text of ['x', '500', '8']) {
			await type(user, text);
			form.reset();
			expect(form.checkValidity()).toBe(true);
			await flush();
			expect(input().value).toBe('7');
			expect(props.value).toBe(7);
		}
	});

	it('a value from outside during an edit survives a reset', () => {
		const props = mount(NumberInput, { value: 7 });
		input().focus();
		typeNow('12');
		props.value = 3;
		flushSync();
		form.reset();
		expect(props.value).toBe(3);
		expect(input().value).toBe('3');
	});

	it('another language keeps the typed text and its problem', () => {
		const props = mount(NumberInput, { value: 7, max: 10 });
		input().focus();
		for (const text of ['500', '7x']) {
			typeNow(text);
			props.locale = props.locale === 'de-DE' ? 'en-US' : 'de-DE';
			flushSync();
			expect(input().value).toBe(text);
			expect(form.checkValidity()).toBe(false);
		}
	});

	it('the repeat of a held Enter does not submit', () => {
		mount(NumberInput, { value: 7, max: 10 });
		typeNow('500');
		const enter = (repeat: boolean) =>
			input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat, bubbles: true, cancelable: true }));
		expect([enter(false), enter(true), enter(false)]).toEqual([false, false, true]);
	});

	it('disabled and required', () => {
		const props = mount(NumberInput, { value: null, required: true });
		expect(form.checkValidity()).toBe(false);
		typeNow('x');
		expect(input().validity.customError).toBe(true);
		props.disabled = true;
		flushSync();
		expect(form.checkValidity()).toBe(true);
		Object.assign(props, { disabled: false, required: false, readonly: true });
		flushSync();
		expect(form.checkValidity()).toBe(true);
	});
});

describe('inside a custom element', () => {
	it('the host is told at once and the inner input is left alone', () => {
		const host: TypedTextHost = { changed: vi.fn() };
		const Provider: Component<Record<string, never>> = (anchor) => {
			provideTypedTextHost(host);
			return (DatePicker as Component<Props>)(anchor, { name: 'n', value: '', locale: 'en-US' });
		};
		render(Provider, { target: fieldset, props: {} });
		flushSync();
		vi.mocked(host.changed).mockClear();
		typeNow('nope');
		expect(host.changed).toHaveBeenCalledTimes(1);
		expect(host.field?.problem).toEqual({ flag: 'badInput', message: 'Enter a valid date.' });
		expect(host.field?.value).toBe('');
		expect(host.field?.text).toBe('nope');
		expect(input().validationMessage).toBe('');
		expect(host.field?.discard()).toBe('');
		expect(host.field?.text).toBeUndefined();
		host.field?.restore?.('3/4/2026');
		expect(host.field?.value).toBe('2026-03-04');
		host.field?.commit();
		expect(host.field?.value).toBeUndefined();
	});

	it('a colour is kept and put back too', () => {
		const host: TypedTextHost = { changed: vi.fn() };
		const Provider: Component<Record<string, never>> = (anchor) => {
			provideTypedTextHost(host);
			return (ColorPicker as Component<Props>)(anchor, { value: '' });
		};
		render(Provider, { target: fieldset, props: {} });
		flushSync();
		expect(host.field?.value).toBeUndefined();
		expect(host.field?.text).toBeUndefined();
		host.field?.restore?.('nope');
		flushSync();
		expect(host.field?.text).toBe('nope');
		expect(host.field?.value).toBe('');
		expect(screen.getByRole('alert')).toBeTruthy();
		host.field?.restore?.('f00');
		expect(host.field?.value).toBe('#ff0000');
	});
});

describe('flushNow', () => {
	it('reports an error of an effect instead of stopping the event', () => {
		const report = vi.fn();
		vi.stubGlobal('reportError', report);
		try {
			const props = mount(NumberInput, { value: 7 });
			props.format = {
				toJSON() {
					throw new Error('boom');
				}
			};
			flushNow();
			expect(report).toHaveBeenCalledTimes(1);
			expect(String(report.mock.calls[0]?.[0])).toContain('boom');
		} finally {
			vi.unstubAllGlobals();
		}
	});
});
