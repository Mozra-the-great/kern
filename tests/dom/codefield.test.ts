/**
 * CodeField (#246): one real input under hidden cells. Covers the attributes of the input, cleaning of typed, pasted,
 * autofilled and composed text, the caret after it, the bound value in both directions, onchange/oncomplete, the cells
 * against the selection, the mouse and touch mapping (with a stubbed layout), native validation and form reset.
 * Undo, real paste, IME and painting are tested in tests/elements/code-field.spec.ts.
 */
import { fireEvent, render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CodeField from '../../src/lib/components/CodeField.svelte';
import { flush } from './helpers.js';
import { reactive } from './reactive.svelte.js';

const input = (): HTMLInputElement => screen.getByRole<HTMLInputElement>('textbox');
const cells = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>('.cell')];
const marked = (name: string): number[] => cells().flatMap((c, i) => (c.classList.contains(name) ? [i] : []));
const digits = (): string =>
	cells()
		.map((c) => c.textContent)
		.join('');

/** `12|3` or `1[2]3`. */
function state(): string {
	const { value, selectionStart, selectionEnd } = input();
	const [a, b] = [selectionStart ?? 0, selectionEnd ?? 0];
	return a === b ? `${value.slice(0, a)}|${value.slice(a)}` : `${value.slice(0, a)}[${value.slice(a, b)}]${value.slice(b)}`;
}
async function select(start: number, end = start, direction: 'forward' | 'backward' = 'forward') {
	input().focus();
	input().setSelectionRange(start, end, direction);
	await fireEvent(document, new Event('selectionchange'));
}
/** Cells of 40 px in rows of `perRow`, the rows 50 px apart. */
function layout(perRow = 6) {
	for (const [i, cell] of cells().entries())
		cell.getBoundingClientRect = () => new DOMRect((i % perRow) * 40, Math.floor(i / perRow) * 50, 40, 44);
}
/** The text is in the input already, as autofill leaves it. */
async function fillIn(text: string) {
	input().value = text;
	await fireEvent.input(input());
}

afterEach(() => {
	Reflect.deleteProperty(document, 'execCommand');
});

describe('CodeField: the input', () => {
	it('is one labelled text field with the one-time-code defaults; the cells are hidden', () => {
		render(CodeField, { label: 'Code' });
		const el = screen.getByRole('textbox', { name: 'Code' });
		expect(screen.getAllByRole('textbox', { hidden: true })).toHaveLength(1);
		expect(el.getAttribute('type')).toBe('text');
		expect(el.getAttribute('inputmode')).toBe('numeric');
		expect(el.getAttribute('autocomplete')).toBe('one-time-code');
		expect(el.getAttribute('pattern')).toBe('[0-9]{6}');
		expect(el.hasAttribute('maxlength')).toBe(false);
		expect(el.hasAttribute('aria-invalid')).toBe(false);
		expect(el.hasAttribute('aria-describedby')).toBe(false);
		expect(cells()).toHaveLength(6);
		expect(cells().every((c) => c.getAttribute('aria-hidden') === 'true')).toBe(true);
		expect(document.querySelector('.sep')).toBeNull();
	});

	it('takes further attributes and handlers, overrides of the defaults, and undefined as a missing prop', async () => {
		const onfocus = vi.fn();
		const oninput = vi.fn((e: Event) => (e.currentTarget as HTMLInputElement).value);
		const props = reactive<Record<string, unknown>>({
			label: 'Code',
			id: 'otp',
			name: 'otp',
			required: true,
			readonly: true,
			inputmode: 'text',
			autocomplete: 'off',
			pattern: '[1-9]+',
			title: 'Six digits',
			class: 'mine',
			hint: 'From the app',
			'aria-describedby': 'own',
			'aria-invalid': 'true',
			onfocus,
			oninput
		});
		render(CodeField, { props });
		const el = input();
		expect(el.id).toBe('otp');
		expect(el.name).toBe('otp');
		expect(el.required).toBe(true);
		expect(el.readOnly).toBe(true);
		expect(el.getAttribute('inputmode')).toBe('text');
		expect(el.getAttribute('autocomplete')).toBe('off');
		expect(el.getAttribute('pattern')).toBe('[1-9]+');
		expect(el.title).toBe('Six digits');
		expect(el.getAttribute('aria-invalid')).toBe('true');
		expect(el.getAttribute('aria-describedby')).toMatch(/-hint own$/);
		expect(document.querySelector('.k-field')?.classList.contains('mine')).toBe(true);
		el.focus();
		expect(onfocus).toHaveBeenCalledTimes(1);
		for (const key of ['inputmode', 'autocomplete', 'pattern', 'aria-invalid', 'id', 'readonly']) props[key] = undefined;
		props['error'] = 'Wrong';
		await flush();
		expect(input().getAttribute('inputmode')).toBe('numeric');
		expect(input().getAttribute('autocomplete')).toBe('one-time-code');
		expect(input().getAttribute('pattern')).toBe('[0-9]{6}');
		expect(input().getAttribute('aria-invalid')).toBe('true');
		// the handler of the caller sees the cleaned text
		await fillIn('1 2');
		expect(oninput).toHaveReturnedWith('12');
	});

	it('keepHint shows the hint under the error, the error first', () => {
		render(CodeField, { label: 'Code', hint: 'From the app', error: 'Wrong', keepHint: true });
		expect(input().getAttribute('aria-describedby')).toMatch(/-error \S+-hint$/);
	});

	it('a maxlength, type or placeholder smuggled in does not reach the input', () => {
		render(CodeField, { props: { label: 'Code', maxlength: 6, type: 'number', placeholder: '000' } as Record<string, unknown> });
		expect(input().hasAttribute('maxlength')).toBe(false);
		expect(input().type).toBe('text');
		expect(input().hasAttribute('placeholder')).toBe(false);
	});

	it('draws a separator between groups that fit, and one group otherwise', async () => {
		const props = reactive<{ length?: number; groups?: readonly number[] }>({ length: undefined as unknown as number, groups: [3, 3] });
		render(CodeField, { props });
		expect(document.querySelector('.k-code-field')?.textContent?.replace(/\s/g, '')).toBe('-');
		expect(cells()[3].previousElementSibling?.className).toContain('sep');
		props.groups = [3, 4];
		await flush();
		expect(document.querySelector('.sep')).toBeNull();
		props.length = 7;
		await flush();
		expect(cells()).toHaveLength(7);
		expect(document.querySelectorAll('.sep')).toHaveLength(1);
		props.length = 40;
		await flush();
		expect(cells()).toHaveLength(32);
	});
});

describe('CodeField: typing and pasting', () => {
	it('typing fills the cells, reports each change and the full code once', async () => {
		const user = userEvent.setup();
		const onchange = vi.fn();
		const oncomplete = vi.fn();
		const props = reactive<{
			label: string;
			length: number;
			value: string | undefined;
			onchange: typeof onchange;
			oncomplete: typeof oncomplete;
		}>({ label: 'Code', length: 4, value: undefined, onchange, oncomplete });
		render(CodeField, { props });
		await user.tab();
		expect(marked('active')).toEqual([0]);
		await user.keyboard('1a2-3');
		expect(props.value).toBe('123');
		expect(digits()).toBe('123');
		expect(marked('filled')).toEqual([0, 1, 2]);
		expect(marked('active')).toEqual([3]);
		expect(oncomplete).not.toHaveBeenCalled();
		await user.keyboard('45');
		expect(props.value).toBe('1234');
		expect(onchange.mock.calls).toEqual([['1'], ['12'], ['123'], ['1234']]);
		expect(oncomplete.mock.calls).toEqual([['1234']]);
		// the full code: the caret is behind the last digit
		expect(marked('active')).toEqual([3]);
		expect(cells()[3].classList.contains('after')).toBe(true);
		await user.keyboard('{Backspace}5');
		expect(oncomplete).toHaveBeenLastCalledWith('1235');
		await user.tab();
		expect(marked('active')).toEqual([]);
	});

	// #254
	it.each([
		['keeps', undefined, [['1234']], '1234'],
		['reformats', '12-34', [['1234']], '1234'],
		['clears', '', [], ''],
		['replaces', '9876', [], '9876']
	])('oncomplete sees the value after onchange: a parent that %s the code', async (_, next, completed, shown) => {
		const user = userEvent.setup();
		const oncomplete = vi.fn();
		const props = reactive<{
			label: string;
			length: number;
			value: string | undefined;
			onchange: (v: string) => void;
			oncomplete: typeof oncomplete;
		}>({
			label: 'Code',
			length: 4,
			value: undefined,
			onchange: (v) => {
				if (next !== undefined && v === '1234') props.value = next;
			},
			oncomplete
		});
		render(CodeField, { props });
		await user.tab();
		await user.keyboard('1234');
		await flush();
		expect(oncomplete.mock.calls).toEqual(completed);
		expect(props.value).toBe(next ?? '1234');
		expect(digits()).toBe(shown);
		expect(input().value).toBe(shown);
		// the next code completes again
		await user.paste('5555');
		expect(oncomplete).toHaveBeenLastCalledWith('5555');
	});

	it.each(['123 456', '123-456', '１２３４５６', 'Code: 123456!', '12345678'])('pasting %j fills the code', async (text) => {
		const user = userEvent.setup();
		const oncomplete = vi.fn();
		render(CodeField, { label: 'Code', value: '99', oncomplete });
		await select(1);
		await user.paste(text);
		expect(state()).toBe('123456|');
		expect(oncomplete.mock.calls).toEqual([['123456']]);
	});

	it('a piece goes in at the caret, digits that do not fit drop out at the end, the caret stays behind the piece', async () => {
		const user = userEvent.setup();
		render(CodeField, { label: 'Code', value: '1256' });
		await select(2);
		await user.paste('3 4');
		expect(state()).toBe('1234|56');
		await select(1);
		await user.keyboard('9');
		expect(state()).toBe('19|2345');
		await select(6);
		await user.keyboard('8');
		expect(state()).toBe('192345|');
		await user.paste('none');
		expect(state()).toBe('192345|');
	});

	it('edits through execCommand where the browser has it, so undo keeps working', async () => {
		const user = userEvent.setup();
		const execCommand = vi.fn((_command: string, _ui: boolean, text: string) => {
			const el = input();
			el.setRangeText(text, el.selectionStart ?? 0, el.selectionEnd ?? 0, 'end');
			el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }));
			return true;
		});
		Object.defineProperty(document, 'execCommand', { value: execCommand, configurable: true });
		const onchange = vi.fn();
		render(CodeField, { label: 'Code', onchange });
		input().focus();
		await user.paste('12 3');
		expect(execCommand).toHaveBeenCalledWith('insertText', false, '123');
		expect(onchange.mock.calls).toEqual([['123']]);
		expect(state()).toBe('123|');
	});

	it('leaves other edits, cancelled ones and text without data to the browser', async () => {
		render(CodeField, { label: 'Code', value: '12' });
		await select(2);
		const before = (init: InputEventInit) => {
			const e = new InputEvent('beforeinput', { bubbles: true, cancelable: true, ...init });
			input().dispatchEvent(e);
			return e.defaultPrevented;
		};
		expect(before({ inputType: 'insertText', data: '3' })).toBe(false);
		expect(before({ inputType: 'insertText', data: 'x' })).toBe(true);
		expect(before({ inputType: 'insertText', data: 'x', cancelable: false })).toBe(false);
		expect(before({ inputType: 'insertText', data: 'x', isComposing: true })).toBe(false);
		expect(before({ inputType: 'insertLineBreak' })).toBe(false);
		expect(before({ inputType: 'insertFromPaste' })).toBe(false);
		expect(before({ inputType: 'deleteContentBackward' })).toBe(false);
		// Some browsers give pasted text as a data transfer.
		const e = new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType: 'insertFromPaste' });
		Object.defineProperty(e, 'dataTransfer', { value: { getData: () => '3-4' } });
		input().dispatchEvent(e);
		expect(state()).toBe('1234|');
		const veto = (ev: Event) => ev.preventDefault();
		window.addEventListener('beforeinput', veto, true);
		before({ inputType: 'insertFromPaste', data: '5-6' });
		window.removeEventListener('beforeinput', veto, true);
		expect(state()).toBe('1234|');
	});

	it('autofilled text is cleaned and cut, without taking the focus', async () => {
		const onchange = vi.fn();
		render(CodeField, { label: 'Code', onchange });
		await fillIn(' 123-456-7');
		expect(input().value).toBe('123456');
		expect(onchange.mock.calls).toEqual([['123456']]);
		expect(document.activeElement).not.toBe(input());
		expect(marked('active')).toEqual([]);
	});

	it('writes to the input only when cleaning changes the text', async () => {
		render(CodeField, { label: 'Code' });
		const el = input();
		el.focus();
		const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value') as Required<PropertyDescriptor>;
		const writes = vi.fn();
		Object.defineProperty(el, 'value', {
			configurable: true,
			get: () => proto.get.call(el) as string,
			set: (v: string) => {
				writes(v);
				proto.set.call(el, v);
			}
		});
		proto.set.call(el, '12');
		await fireEvent.input(el);
		await flush();
		expect(writes).not.toHaveBeenCalled();
		expect(digits()).toBe('12');
	});

	it('a composition stays as it is until it ends; the cells already show its digits', async () => {
		const onchange = vi.fn();
		render(CodeField, { label: 'Code', onchange });
		const el = input();
		el.focus();
		const compose = async (text: string) => {
			el.value = text;
			el.setSelectionRange(text.length, text.length);
			await fireEvent(el, new InputEvent('input', { bubbles: true, isComposing: true }));
		};
		await compose('１２');
		expect(el.value).toBe('１２');
		expect(digits()).toBe('12');
		expect(marked('active')).toEqual([2]);
		expect(onchange).not.toHaveBeenCalled();
		await fireEvent.compositionEnd(el);
		expect(el.value).toBe('12');
		expect(onchange.mock.calls).toEqual([['12']]);
		// a clean composition (Android keyboards compose plain digits) counts at once
		await compose('123');
		expect(onchange).toHaveBeenLastCalledWith('123');
		// one that ends with the focus
		await compose('123４');
		el.blur();
		await flush();
		expect(el.value).toBe('1234');
		expect(onchange).toHaveBeenLastCalledWith('1234');
	});
});

describe('CodeField: the value from outside', () => {
	it('a number does not throw', () => {
		render(CodeField, { props: { label: 'Code', value: 123456 as unknown as string } });
		expect(input().value).toBe('123456');
	});

	it('page translation leaves the field alone', () => {
		render(CodeField, { label: 'Code', value: '12' });
		expect(cells()[0].closest('[translate="no"]')).not.toBeNull();
	});

	it('shows its digits without a callback and without writing it back', async () => {
		const onchange = vi.fn();
		const props = reactive<{ label: string; value: string | undefined; onchange: typeof onchange }>({
			label: 'Code',
			value: '12-34',
			onchange
		});
		render(CodeField, { props });
		expect(input().value).toBe('1234');
		expect(digits()).toBe('1234');
		expect(props.value).toBe('12-34');
		props.value = '98';
		await flush();
		expect(input().value).toBe('98');
		props.value = undefined;
		await flush();
		expect(input().value).toBe('');
		expect(onchange).not.toHaveBeenCalled();
	});

	it('a binding that refuses the change puts the old digits back', async () => {
		const props = {
			label: 'Code',
			get value() {
				return '12';
			},
			set value(_v: string) {
				/* refused */
			}
		};
		render(CodeField, { props });
		await fillIn('123');
		expect(input().value).toBe('12');
		expect(digits()).toBe('12');
	});
});

describe('CodeField: caret, selection and pointer', () => {
	it('marks the cell of the caret or the selected cells', async () => {
		render(CodeField, { label: 'Code', value: '1234' });
		await select(1);
		expect(marked('active')).toEqual([1]);
		await select(1, 3);
		expect(marked('active')).toEqual([]);
		expect(marked('selected')).toEqual([1, 2]);
		input().blur();
		await flush();
		expect(marked('selected')).toEqual([]);
	});

	it('a mouse click puts the caret before the digit of the cell, and after the last digit elsewhere', async () => {
		render(CodeField, { label: 'Code', value: '123456' });
		layout(3);
		const click = async (x: number, y: number, init: MouseEventInit = {}) => {
			await fireEvent.mouseDown(input(), { clientX: x, clientY: y, buttons: 1, ...init });
			await fireEvent.mouseUp(window);
			return state();
		};
		expect(await click(50, 10)).toBe('1|23456');
		expect(document.activeElement).toBe(input());
		expect(await click(50, 60)).toBe('1234|56');
		expect(await click(85, 60)).toBe('12345|6');
		expect(await click(115, 60)).toBe('123456|');
		expect(await click(400, 60)).toBe('123456|');
		expect(await click(50, 10, { detail: 2 })).toBe('[123456]');
		// the context menu keeps a selection, and moves a caret
		expect(await click(50, 10, { button: 2 })).toBe('[123456]');
		await select(0);
		expect(await click(50, 10, { button: 2 })).toBe('1|23456');
		// the middle button is the browser's
		expect(await fireEvent.mouseDown(input(), { clientX: 10, clientY: 10, button: 1 })).toBe(true);
		expect(state()).toBe('1|23456');
	});

	it('dragging and Shift+click select whole cells in both directions', async () => {
		render(CodeField, { label: 'Code', value: '12345' });
		layout();
		await fireEvent.mouseDown(input(), { clientX: 50, clientY: 10, buttons: 1 });
		await fireEvent.mouseMove(window, { clientX: 60, clientY: 10, buttons: 1 });
		expect(state()).toBe('1|2345');
		await fireEvent.mouseMove(window, { clientX: 130, clientY: 10, buttons: 1 });
		expect(state()).toBe('1[234]5');
		await fireEvent.mouseMove(window, { clientX: 10, clientY: 10, buttons: 1 });
		expect(state()).toBe('[1]2345');
		await fireEvent.mouseMove(window, { clientX: 230, clientY: 10, buttons: 1 });
		expect(state()).toBe('1[2345]');
		// the button was released outside the window
		await fireEvent.mouseMove(window, { clientX: 90, clientY: 10, buttons: 0 });
		await fireEvent.mouseMove(window, { clientX: 90, clientY: 10, buttons: 1 });
		expect(state()).toBe('1[2345]');
		await select(1, 3, 'backward');
		await fireEvent.mouseDown(input(), { clientX: 10, clientY: 10, buttons: 1, shiftKey: true });
		expect(state()).toBe('[123]45');
		// a new press before the release ends the first drag
		await fireEvent.mouseDown(input(), { clientX: 90, clientY: 10, buttons: 1, shiftKey: false });
		expect(state()).toBe('12|345');
		await fireEvent.mouseUp(window);
	});

	it('a tap moves the caret after the browser is done and leaves a selection alone', async () => {
		render(CodeField, { label: 'Code', value: '1234' });
		layout();
		await select(4);
		await fireEvent.pointerDown(input(), { pointerType: 'touch' });
		expect(await fireEvent.mouseDown(input(), { clientX: 50, clientY: 10 })).toBe(true);
		expect(state()).toBe('1234|');
		await fireEvent.click(input(), { clientX: 50, clientY: 10 });
		expect(state()).toBe('1|234');
		await select(0, 4);
		await fireEvent.click(input(), { clientX: 50, clientY: 10 });
		expect(state()).toBe('[1234]');
	});

	it('disabled: no focus, no caret', async () => {
		render(CodeField, { label: 'Code', value: '12', disabled: true });
		await fireEvent.mouseDown(input(), { clientX: 10, clientY: 10 });
		expect(document.activeElement).not.toBe(input());
		expect(marked('active')).toEqual([]);
	});

	it('unmounting during a drag removes the listeners', async () => {
		const { unmount } = render(CodeField, { label: 'Code', value: '12' });
		layout();
		await fireEvent.mouseDown(input(), { clientX: 10, clientY: 10, buttons: 1 });
		unmount();
		await fireEvent.mouseMove(window, { clientX: 60, clientY: 10, buttons: 1 });
		await fireEvent.mouseUp(window);
	});
});

describe('CodeField: in a form', () => {
	function inForm(props: Record<string, unknown>) {
		const form = document.body.appendChild(document.createElement('form'));
		render(CodeField, { props }, { baseElement: form });
		return form;
	}

	it('an empty code is invalid only when required, a partly filled one always', async () => {
		const props = reactive<{ label: string; name: string; value: string; required: boolean }>({
			label: 'Code',
			name: 'otp',
			value: '',
			required: false
		});
		const form = inForm(props);
		expect(form.checkValidity()).toBe(true);
		props.required = true;
		await flush();
		expect(input().validity.valueMissing).toBe(true);
		await fillIn('12 3');
		expect(input().validity.patternMismatch).toBe(true);
		await fillIn('123 456');
		expect(form.checkValidity()).toBe(true);
		expect([...new FormData(form).entries()]).toEqual([['otp', '123456']]);
		form.remove();
	});

	it('form reset empties the value without a callback; a cancelled reset or another form does nothing', async () => {
		const onchange = vi.fn();
		const props = reactive<{ label: string; value: string; onchange: typeof onchange }>({ label: 'Code', value: '123', onchange });
		const form = inForm(props);
		const other = document.body.appendChild(document.createElement('form'));
		other.reset();
		form.addEventListener('reset', (e) => e.preventDefault(), { once: true });
		form.reset();
		await flush();
		expect(props.value).toBe('123');
		form.reset();
		await flush();
		expect(props.value).toBe('');
		expect(digits()).toBe('');
		expect(onchange).not.toHaveBeenCalled();
		form.remove();
		other.remove();
	});
});
