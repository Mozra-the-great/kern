/**
 * #260: the number NumberInput shows, binds and submits is the same one. Typed text by locale with Enter, blur and submit; a
 * value the app sets while the field is edited; the reported value written back; `readonly` set during an edit. What
 * the text means in each locale is tested by tests/unit/number-text.test.ts, the element by tests/elements/number-input.spec.ts.
 */
import { render } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { flushSync, tick } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import NumberInput from '../../src/lib/components/NumberInput.svelte';
import { reactive } from './reactive.svelte.js';

type Props = {
	label: string;
	name: string;
	value: number | null | undefined;
	locale?: string | undefined;
	min?: number | undefined;
	max?: number | undefined;
	readonly?: boolean | undefined;
	format?: Intl.NumberFormatOptions | undefined;
	onchange?: ((value: number | null) => void) | undefined;
};

let form: HTMLFormElement;
let submits: string[];
let changes: (number | null)[];
const user = userEvent.setup();

beforeEach(() => {
	submits = [];
	changes = [];
	document.body.innerHTML = '<form><button>Send</button></form>';
	form = document.querySelector('form') as HTMLFormElement;
	form.addEventListener('submit', (e) => {
		e.preventDefault();
		submits.push(new FormData(form).get('n') as string);
	});
});
afterEach(() => {
	document.body.innerHTML = '';
});

function mount(initial: Partial<Props>): Props {
	const props = reactive<Props>({
		label: 'L',
		name: 'n',
		value: undefined,
		locale: 'en-US',
		onchange: (v) => changes.push(v),
		...initial
	});
	render(NumberInput, { target: form, props });
	flushSync();
	return props;
}
const input = (): HTMLInputElement => form.querySelector<HTMLInputElement>('input[type="text"]') as HTMLInputElement;
async function type(text: string): Promise<void> {
	await user.clear(input());
	await user.type(input(), text);
}

describe('typed text', () => {
	it.each([
		['en', '1,5', 1.5, '1.5'],
		['en', '1,000', 1000, '1000'],
		['en-IN', '1,00,000', 100000, '100000'],
		['de', '1.5', 1.5, '1,5'],
		['de', '1.000', 1000, '1000'],
		['de-CH', "1'234.5", 1234.5, '1234.5'],
		['fr', '1 234,5', 1234.5, '1234,5'],
		['es', '1.234,5', 1234.5, '1234,5'],
		['pl', '1 234,5', 1234.5, '1234,5']
	])('%s: "%s" is %s with Enter, blur and submit', async (locale, text, value, shown) => {
		const props = mount({ locale });
		await type(text);
		form.requestSubmit();
		expect(submits).toEqual([String(value)]);
		await user.keyboard('{Enter}');
		expect(submits).toEqual([String(value), String(value)]);
		expect(input().value).toBe(shown);
		props.value = null;
		await tick();
		await type(text);
		await user.tab();
		expect(input().value).toBe(shown);
		expect(props.value).toBe(value);
		expect(changes).toEqual([value, value]);
	});

	it.each([
		['en', '1,00,5'],
		['de', '1.00.5'],
		['de-CH', "1'5"],
		['fr', '1 00 5']
	])('%s: "%s" is not a number; the last one comes back', async (locale, text) => {
		const props = mount({ locale, value: 7 });
		input().focus();
		await user.clear(input());
		await user.paste(text);
		// clearing the field was an edit too
		expect(props.value).toBeNull();
		expect(form.checkValidity()).toBe(false);
		form.requestSubmit();
		await user.keyboard('{Enter}');
		expect(submits).toEqual([]);
		expect(input().value).toBe('');
	});

	it('a formatted value pasted into the field', async () => {
		const props = mount({ locale: 'de-DE', value: 1, format: { style: 'currency', currency: 'EUR' } });
		await user.clear(input());
		await user.paste('-1.234,50 €');
		expect(props.value).toBe(-1234.5);
		await user.tab();
		expect(input().value).toBe('-1.234,50\u00a0€');
		// Focus and blur of a value the format rounds
		props.value = 1.239;
		await tick();
		await user.click(input());
		await user.tab();
		expect(props.value).toBe(1.239);
	});
});

describe('the app sets the value while the field has the focus', () => {
	it.each(['12', '1x', '500'])('its value replaces "%s", for the user and the form', async (text) => {
		const props = mount({ value: 7, max: 100 });
		await type(text);
		props.value = 3;
		flushSync();
		await tick();
		expect(input().value).toBe('3');
		form.requestSubmit();
		await user.tab();
		expect([props.value, input().value, submits, changes]).toEqual([3, '3', ['3'], []]);
	});

	it('leaving the field, Enter, a submit or a step in the same task, before the flush', async () => {
		const props = mount({ value: 7 });
		const press = (key: string) => input().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
		for (const [act, value] of [
			[() => input().blur(), 3],
			[() => press('Enter'), 3],
			[() => form.requestSubmit(), 3],
			[() => press('ArrowUp'), 4]
		] as const) {
			props.value = 7;
			await type('12');
			changes = [];
			props.value = 3;
			act();
			flushSync();
			expect([props.value, input().value]).toEqual([value, String(value)]);
			expect(changes).toEqual(value === 4 ? [4] : []);
		}
		expect(submits).toEqual(['3']);
	});

	it('a value out of range stays, too, when the field is left in the same task', () => {
		const props = mount({ value: 7, max: 100 });
		input().focus();
		for (const typed of [true, false]) {
			if (typed) {
				input().value = '12';
				input().dispatchEvent(new InputEvent('input', { bubbles: true }));
			}
			props.value = 500;
			input().blur();
			flushSync();
			expect([props.value, input().value, changes]).toEqual([500, '500', []]);
			props.value = 7;
			flushSync();
			input().focus();
		}
	});

	it('an edit after it counts, also when it is not a number', async () => {
		const props = mount({ value: 7 });
		await type('12');
		props.value = 3;
		input().value = '3x';
		input().dispatchEvent(new InputEvent('input', { bubbles: true }));
		flushSync();
		expect(input().value).toBe('3x');
		expect(form.checkValidity()).toBe(false);
		await user.tab();
		expect([props.value, input().value, changes]).toEqual([3, '3', []]);
	});

	it('a value out of range is left alone until the field is used again', async () => {
		const props = mount({ value: 7, max: 10 });
		await type('8');
		props.value = 500;
		await tick();
		await user.keyboard('{Enter}');
		await user.tab();
		expect([props.value, input().value, changes]).toEqual([500, '500', []]);
		await user.click(input());
		await user.tab();
		expect([props.value, changes]).toEqual([10, [10]]);
	});
});

describe('a function binding', () => {
	/** `take` decides what becomes of a number the field sets. */
	function bind(
		value: number | null,
		take: (n: number | null, store: (n: number | null) => void) => void
	): { readonly value: number | null } {
		const state = reactive<{ stored: number | null }>({ stored: value });
		const props = {
			label: 'L',
			name: 'n',
			locale: 'en-US',
			max: 100,
			onchange: (v: number | null) => changes.push(v),
			get value() {
				return state.stored;
			},
			set value(n: number | null) {
				take(n, (v) => (state.stored = v));
			}
		};
		render(NumberInput, { target: form, props });
		flushSync();
		return props;
	}
	const later = () => new Promise((r) => setTimeout(r, 20));

	it('that refuses the number: the field shows the one it keeps', async () => {
		bind(7, (n, store) => n !== null && n < 50 && store(n));
		await user.click(input());
		await user.keyboard('5');
		await tick();
		expect(input().value).toBe('7');
		form.requestSubmit();
		expect(submits).toEqual(['7']);
	});

	it('that rounds: the rounded number is shown and reported', async () => {
		const props = bind(7, (n, store) => store(n === null ? null : Math.round(n)));
		await user.clear(input());
		await user.paste('2.6');
		await tick();
		expect(input().value).toBe('3');
		await user.tab();
		expect([props.value, changes]).toEqual([3, [3]]);
	});

	it('that takes the number later: the field follows', async () => {
		const props = bind(7, (n, store) => setTimeout(() => store(n), 5));
		await user.click(form.querySelector('[aria-label="Increase"]') as HTMLElement);
		await later();
		expect([props.value, input().value]).toEqual([8, '8']);
	});

	it('that takes the limit later, on blur', async () => {
		const props = bind(200, (n, store) => setTimeout(() => store(n), 5));
		await user.click(input());
		await user.tab();
		await later();
		expect([props.value, input().value]).toEqual([100, '100']);
	});
});

describe('the reported value written back', () => {
	it.each(['1.', '1.50', '1,000', '007', '-', '1e'])('"%s" and the caret stay', async (text) => {
		const seen = vi.fn();
		const props = mount({ value: 7 });
		// What a framework does on `input`: it reads the value and sets the same one.
		form.addEventListener('input', () => {
			const now = props.value;
			seen(now);
			props.value = now;
			flushSync();
		});
		await type(text);
		input().setSelectionRange(0, 1);
		props.value = Number(props.value);
		flushSync();
		await tick();
		expect(seen).toHaveBeenCalled();
		if (text !== '-' && text !== '1e') expect(props.value).toBe(Number(text.replace(',', '')));
		if (text !== '-') expect([input().value, input().selectionStart, input().selectionEnd]).toEqual([text, 0, 1]);
	});
});

describe('readonly set during an edit', () => {
	it.each([
		['12', 12],
		['12abc', 12],
		['500', 100],
		['', null]
	])('"%s" gives way to the value, without an event', async (text, value) => {
		const props = mount({ value: 7, max: 100, readonly: false });
		await user.clear(input());
		if (text) await user.type(input(), text);
		props.readonly = true;
		flushSync();
		await tick();
		const shown = String(value ?? '');
		expect([props.value, input().value]).toEqual([value, shown]);
		form.requestSubmit();
		await user.tab();
		props.readonly = false;
		flushSync();
		expect(input().value).toBe(shown);
		expect(form.checkValidity()).toBe(true);
		expect([submits, changes]).toEqual([[shown], []]);
	});

	it('left in the same task; a stored value out of range is not touched', async () => {
		const props = mount({ value: 7, max: 100, readonly: false });
		await type('12');
		props.readonly = true;
		input().blur();
		expect([props.value, changes]).toEqual([12, []]);
		props.value = 500;
		await tick();
		await user.click(input());
		await user.keyboard('{Enter}');
		await user.tab();
		expect([props.value, input().value, changes]).toEqual([500, '500', []]);
	});
});

describe('another locale during an edit', () => {
	it('the text keeps saying the value', async () => {
		const props = mount({ value: 7, locale: 'de-DE' });
		await type('1,234');
		props.locale = 'en-US';
		flushSync();
		await tick();
		expect([props.value, input().value]).toEqual([1.234, '1.234']);
		await user.tab();
		expect([props.value, changes]).toEqual([1.234, [1.234]]);
	});

	it('left in the same task, the text is not read again', async () => {
		const props = mount({ value: 7, locale: 'de-DE' });
		await type('1,234');
		props.locale = 'en-US';
		input().blur();
		expect([props.value, changes]).toEqual([1.234, [1.234]]);
	});

	it.each([
		['0.123', 0.12, '0.12', { locale: 'en-US' }],
		['5%', 5, '5', { format: { style: 'percent' } }]
	])('"%s" was no number and would be another one now: the value is shown', async (text, value, shown, change) => {
		const props = mount({ value: 7, locale: 'de-DE', format: undefined });
		await type(text);
		expect([props.value, form.checkValidity()]).toEqual([value, false]);
		Object.assign(props, change);
		flushSync();
		await tick();
		expect([props.value, input().value, form.checkValidity()]).toEqual([value, shown, true]);
	});
});
