/**
 * <k-code-field> (#246) in a real browser: what jsdom has no engine for. Paste, undo, selection and caret of the one
 * input, the cells that mirror them, the mouse and touch mapping from cell to caret, form submission, and that the text
 * of the real input is never painted (also with autofill colours and forced colours).
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { openPage } from './a11y-shared.js';

interface CodeWindow {
	log: [string, string][];
	submitted: [string, string][] | null;
}

const input = (page: Page, id = 'otp'): Locator => page.locator(`#${id} input`);
const cell = (page: Page, i: number, id = 'otp'): Locator => page.locator(`#${id} .cell`).nth(i);
const log = (page: Page): Promise<[string, string][]> => page.evaluate(() => (window as unknown as CodeWindow).log);

/** `123|456` = caret, `1[23]4` = selection of the real input. */
function state(page: Page, id = 'otp'): Promise<string> {
	return input(page, id).evaluate((node) => {
		const el = node as HTMLInputElement;
		const [a, b] = [el.selectionStart ?? 0, el.selectionEnd ?? 0];
		const v = el.value;
		return a === b ? `${v.slice(0, a)}|${v.slice(a)}` : `${v.slice(0, a)}[${v.slice(a, b)}]${v.slice(b)}`;
	});
}
/** The same picture read from the cells: the marked cells and the digits drawn. */
function drawn(page: Page, id = 'otp'): Promise<{ text: string; active: number[]; selected: number[] }> {
	return page.locator(`#${id} .cell`).evaluateAll((cells) => {
		const having = (c: string) => cells.flatMap((el, i) => (el.classList.contains(c) ? [i] : []));
		return { text: cells.map((el) => el.textContent).join(''), active: having('active'), selected: having('selected') };
	});
}
/** Copies `text` through a plain field and pastes it into the focused code field with the keyboard. */
async function paste(page: Page, text: string, id = 'otp'): Promise<void> {
	const before = await input(page, id).evaluate((el) => [(el as HTMLInputElement).selectionStart, (el as HTMLInputElement).selectionEnd]);
	await page.locator('#scratch').fill(text);
	await page.locator('#scratch').selectText();
	await page.keyboard.press('ControlOrMeta+c');
	await input(page, id).focus();
	await input(page, id).evaluate((el, [a, b]) => (el as HTMLInputElement).setSelectionRange(a, b), before);
	await page.keyboard.press('ControlOrMeta+v');
}
async function clickCell(page: Page, i: number, id = 'otp', part = 0.4): Promise<void> {
	const box = await cell(page, i, id).boundingBox();
	if (!box) throw new Error('no cell');
	await page.mouse.click(box.x + box.width * part, box.y + box.height / 2);
}

test.beforeEach(async ({ page }) => {
	// tall: the mouse tests read positions, nothing may scroll
	await openPage(page, 'code-field', { width: 1280, height: 1600 });
});

test.describe('paste and undo', () => {
	for (const text of ['123 456', '123-456', ' 123456\t', '１２３４５６', 'Code: 123456']) {
		test(`pasting ${JSON.stringify(text)} fills the code, one undo takes it back`, async ({ page }) => {
			await paste(page, text);
			expect(await state(page)).toBe('123456|');
			expect(await drawn(page)).toEqual({ text: '123456', active: [5], selected: [] });
			expect(await log(page)).toEqual([
				['change', '123456'],
				['complete', '123456']
			]);
			await page.keyboard.press('ControlOrMeta+z');
			await expect(input(page)).toHaveValue('');
			expect((await drawn(page)).text).toBe('');
			await page.keyboard.press('ControlOrMeta+Shift+z');
			await expect(input(page)).toHaveValue('123456');
			expect((await drawn(page)).text).toBe('123456');
		});
	}

	test('a whole code replaces a partly filled one wherever the caret is; a piece goes in at the caret', async ({ page }) => {
		await input(page).focus();
		await page.keyboard.type('12');
		await paste(page, '654 321');
		expect(await state(page)).toBe('654321|');
		await input(page).fill('1256');
		await input(page).evaluate((el) => (el as HTMLInputElement).setSelectionRange(2, 2));
		await paste(page, '3 4');
		expect(await state(page)).toBe('1234|56');
		await page.keyboard.press('ControlOrMeta+z');
		await expect(input(page)).toHaveValue('1256');
	});

	test('a digit in the middle of a full code pushes the last one out, the caret stays behind it, undo restores', async ({ page }) => {
		await input(page).focus();
		await page.keyboard.type('123456');
		await page.keyboard.type('9');
		expect(await state(page)).toBe('123456|');
		for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowLeft');
		await page.keyboard.type('9');
		expect(await state(page)).toBe('129|345');
		await page.keyboard.press('ControlOrMeta+z');
		await expect(input(page)).toHaveValue('123456');
	});

	test('a character that is not a digit changes nothing: value, caret, selection and undo stay', async ({ page }) => {
		await input(page).focus();
		await page.keyboard.type('123');
		await page.keyboard.press('ArrowLeft');
		await page.keyboard.type('x -');
		expect(await state(page)).toBe('12|3');
		await page.keyboard.press('Shift+ArrowLeft');
		await page.keyboard.type('x');
		expect(await state(page)).toBe('1[2]3');
		expect(await log(page)).toEqual([
			['change', '1'],
			['change', '12'],
			['change', '123']
		]);
	});

	test('dropped text is cleaned', async ({ page }) => {
		await page.locator('#scratch').fill('98 76');
		await page.locator('#scratch').selectText();
		await page.locator('#scratch').dragTo(input(page), { sourcePosition: { x: 12, y: 10 } });
		await expect(input(page)).toHaveValue('9876');
		expect((await drawn(page)).text).toBe('9876');
	});
});

test('an IME composition is left alone until it ends', async ({ page, browserName }) => {
	test.skip(browserName !== 'chromium', 'compositions are driven over CDP');
	await input(page).focus();
	const cdp = await page.context().newCDPSession(page);
	await cdp.send('Input.imeSetComposition', { text: '１２', selectionStart: 2, selectionEnd: 2 });
	await expect(input(page)).toHaveValue('１２');
	expect(await drawn(page)).toEqual({ text: '12', active: [2], selected: [] });
	expect(await log(page)).toEqual([]);
	await cdp.send('Input.insertText', { text: '１２' });
	await expect(input(page)).toHaveValue('12');
	expect(await state(page)).toBe('12|');
	expect(await log(page)).toEqual([['change', '12']]);
});

test.describe('caret and selection', () => {
	test('the cells follow the keyboard', async ({ page }) => {
		await input(page, 'partial').focus();
		await page.keyboard.press('End');
		expect(await drawn(page, 'partial')).toEqual({ text: '123', active: [3], selected: [] });
		await page.keyboard.press('ArrowLeft');
		await expect(cell(page, 2, 'partial')).toHaveClass(/active/);
		await page.keyboard.press('Shift+Home');
		await expect.poll(() => drawn(page, 'partial')).toEqual({ text: '123', active: [], selected: [0, 1] });
		await page.keyboard.press('ControlOrMeta+a');
		await expect.poll(() => drawn(page, 'partial')).toEqual({ text: '123', active: [], selected: [0, 1, 2] });
		await page.keyboard.type('7');
		expect(await state(page, 'partial')).toBe('7|');
		await page.keyboard.press('Tab');
		await expect.poll(() => drawn(page, 'partial')).toEqual({ text: '7', active: [], selected: [] });
	});

	test('a click puts the caret at the cell, an empty cell or the space beside the cells after the last digit', async ({ page }) => {
		for (const [i, part, expected] of [
			[0, 0.8, '|123'],
			[1, 0.2, '1|23'],
			[2, 0.8, '12|3'],
			[3, 0.5, '123|'],
			[5, 0.5, '123|']
		] as const) {
			await clickCell(page, i, 'partial', part);
			expect(await state(page, 'partial'), `cell ${i}`).toBe(expected);
		}
		await clickCell(page, 5, 'full', 0.2);
		expect(await state(page, 'full')).toBe('12345|6');
		await clickCell(page, 5, 'full', 0.8);
		expect(await state(page, 'full')).toBe('123456|');
		// the separator belongs to the field
		const sep = await page.locator('#full .sep').boundingBox();
		if (!sep) throw new Error('no separator');
		await page.mouse.click(sep.x + sep.width - 1, sep.y + sep.height / 2);
		expect(await state(page, 'full')).toMatch(/^12\|3456$|^123\|456$/);
		// a wrapped code: the second row
		await clickCell(page, 15, 'long', 0.4);
		expect(await state(page, 'long')).toBe('123456789012345|67890');
	});

	test('dragging, Shift+click and double click select cells', async ({ page }) => {
		const a = await cell(page, 1, 'full').boundingBox();
		const b = await cell(page, 4, 'full').boundingBox();
		if (!a || !b) throw new Error('no cells');
		await page.mouse.move(a.x + a.width / 2, a.y + 10);
		await page.mouse.down();
		await page.mouse.move(b.x + b.width / 2, b.y + 10, { steps: 6 });
		await page.mouse.up();
		expect(await state(page, 'full')).toBe('1[2345]6');
		expect((await drawn(page, 'full')).selected).toEqual([1, 2, 3, 4]);
		// released: moving on does not change it
		await page.mouse.move(a.x, a.y);
		expect(await state(page, 'full')).toBe('1[2345]6');
		await page.keyboard.press('Backspace');
		expect(await state(page, 'full')).toBe('1|6');
		await input(page, 'full').fill('123456');
		await clickCell(page, 4, 'full');
		await page.keyboard.down('Shift');
		await clickCell(page, 2, 'full');
		expect(await state(page, 'full')).toBe('12[34]56');
		await clickCell(page, 5, 'full');
		expect(await state(page, 'full')).toBe('1234[56]');
		await page.keyboard.up('Shift');
		await cell(page, 0, 'full').dblclick({ force: true });
		expect(await state(page, 'full')).toBe('[123456]');
	});

	test('the context menu button keeps a selection and otherwise places the caret', async ({ page }) => {
		await clickCell(page, 2, 'full');
		const box = await cell(page, 4, 'full').boundingBox();
		if (!box) throw new Error('no cell');
		await page.mouse.click(box.x + 5, box.y + 5, { button: 'right' });
		expect(await state(page, 'full')).toBe('1234|56');
		await page.keyboard.press('Escape');
		await input(page, 'full').selectText();
		await page.mouse.click(box.x + 5, box.y + 5, { button: 'right' });
		expect(await state(page, 'full')).toBe('[123456]');
	});

	test('right to left: the digits stay left to right and the arrow keys follow them', async ({ page }) => {
		const boxes = await page.locator('#rtl .cell').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().left));
		expect([...boxes].sort((x, y) => x - y)).toEqual(boxes);
		await clickCell(page, 1, 'rtl');
		expect(await state(page, 'rtl')).toBe('1|234');
		await page.keyboard.press('ArrowRight');
		expect(await state(page, 'rtl')).toBe('12|34');
		await page.keyboard.press('ArrowLeft');
		expect(await state(page, 'rtl')).toBe('1|234');
	});
});

test.describe('touch', () => {
	test.use({ hasTouch: true });
	test('a tap puts the caret at the cell', async ({ page }) => {
		for (const [i, expected] of [
			[1, '1|23456'],
			[4, '1234|56'],
			[2, '12|3456']
		] as const) {
			const box = await cell(page, i, 'full').boundingBox();
			if (!box) throw new Error('no cell');
			await page.touchscreen.tap(box.x + box.width * 0.6, box.y + box.height / 2);
			await expect.poll(() => state(page, 'full')).toBe(expected);
			await expect(cell(page, i, 'full')).toHaveClass(/active/);
		}
	});
});

test.describe('form', () => {
	test('empty and partly filled codes block the submit, a full one is sent as digits, reset empties the cells', async ({ page }) => {
		const submitted = () => page.evaluate(() => (window as unknown as CodeWindow).submitted);
		const flags = () =>
			page.evaluate(() => {
				const { validity } = document.getElementById('otp') as HTMLElement & { validity: ValidityState };
				return [validity.valueMissing, validity.patternMismatch, validity.valid];
			});
		await page.locator('#submit button').click();
		expect(await submitted()).toBeNull();
		expect(await flags()).toEqual([true, false, false]);
		await input(page).pressSequentially('123');
		expect(await flags()).toEqual([false, true, false]);
		await page.locator('#submit button').click();
		expect(await submitted()).toBeNull();
		// the browser takes the user to the field it complains about
		await expect(input(page)).toBeFocused();
		await page.keyboard.press('End');
		await page.keyboard.type('-456');
		expect(await flags()).toEqual([false, false, true]);
		await page.locator('#submit button').click();
		await expect.poll(submitted).toEqual([['otp', '123456']]);
		await page.evaluate(() => (window as unknown as CodeWindow).log.splice(0));
		await page.locator('#reset button').click();
		await expect(input(page)).toHaveValue('');
		await expect.poll(async () => (await drawn(page)).text).toBe('');
		expect(await log(page)).toEqual([]);
	});

	/** Submits from the handler of the event and records what each submit carried. */
	async function submitOn(page: Page, type: 'change' | 'complete', novalidate = false): Promise<() => Promise<string[]>> {
		await page.evaluate(
			([t, off]) => {
				const form = document.getElementById('f') as HTMLFormElement;
				form.noValidate = off;
				const sent: string[] = [];
				(window as unknown as { sent: string[] }).sent = sent;
				form.addEventListener('submit', () => sent.push(String(new FormData(form).get('otp'))));
				document.getElementById('otp')?.addEventListener(t, () => form.requestSubmit());
			},
			[type, novalidate] as const
		);
		return () => page.evaluate(() => (window as unknown as { sent: string[] }).sent);
	}

	test('submitting from `complete` passes the validation and sends the full code', async ({ page }) => {
		const sent = await submitOn(page, 'complete');
		await input(page).focus();
		await page.keyboard.type('123456');
		expect(await sent()).toEqual(['123456']);
	});

	test('submitting from `complete` with novalidate sends the full code, from `change` each state', async ({ page }) => {
		const sent = await submitOn(page, 'complete', true);
		await input(page).focus();
		await page.keyboard.type('123456');
		expect(await sent()).toEqual(['123456']);
		const each = await submitOn(page, 'change', true);
		await page.keyboard.press('Backspace');
		expect(await each()).toEqual(['12345']);
	});

	test('submitting from `complete` after a corrected last digit sends the new code', async ({ page }) => {
		await input(page).focus();
		await page.keyboard.type('123456');
		const sent = await submitOn(page, 'complete');
		await page.keyboard.press('Shift+ArrowLeft');
		await page.keyboard.type('7');
		expect(await sent()).toEqual(['123457']);
	});

	test('in `change` the element already has the new validity, in both directions', async ({ page }) => {
		await page.evaluate(() => {
			const el = document.getElementById('otp') as HTMLElement & { validity: ValidityState };
			const seen: [string, boolean][] = [];
			(window as unknown as { seen: unknown }).seen = seen;
			// the form reads the internals, not the synchronising getters of the element
			el.addEventListener('change', (e) => seen.push([(e as CustomEvent<string>).detail, el.matches(':valid')]));
		});
		await input(page).focus();
		await page.keyboard.type('123456');
		await page.keyboard.press('Backspace');
		const seen = await page.evaluate(() => (window as unknown as { seen: [string, boolean][] }).seen);
		expect(seen.slice(-3)).toEqual([
			['12345', false],
			['123456', true],
			['12345', false]
		]);
	});

	test('the code never shows up in the value attribute of the element; reset restores the initial value', async ({ page }) => {
		await expect(page.locator('#otp')).not.toHaveAttribute('value');
		await input(page).focus();
		await page.keyboard.type('123456');
		await expect(page.locator('#otp')).toHaveJSProperty('value', '123456');
		await expect(page.locator('#otp')).not.toHaveAttribute('value');
		await page.locator('#reset button').click();
		await expect(input(page)).toHaveValue('');
		await expect(page.locator('#otp')).toHaveJSProperty('value', '');
		// one with a value from the markup, in the same form
		await page.evaluate(() =>
			document
				.getElementById('f')
				?.insertAdjacentHTML('beforeend', '<k-code-field id="preset" label="Preset" name="preset" value="123"></k-code-field>')
		);
		await input(page, 'preset').focus();
		await page.keyboard.press('End');
		await page.keyboard.type('456');
		await expect(page.locator('#preset')).toHaveJSProperty('value', '123456');
		await expect(page.locator('#preset')).toHaveAttribute('value', '123');
		await page.locator('#reset button').click();
		await expect(input(page, 'preset')).toHaveValue('123');
		await expect(page.locator('#preset')).toHaveAttribute('value', '123');
	});

	test('a value from code reaches the cells and the form without an event; junk is not sent', async ({ page }) => {
		const sent = await page.evaluate(async () => {
			(document.getElementById('otp') as HTMLElement & { value: string }).value = '12 34-56 7';
			await new Promise((r) => setTimeout(r));
			return new FormData(document.getElementById('f') as HTMLFormElement).get('otp');
		});
		expect(sent).toBe('123456');
		expect((await drawn(page)).text).toBe('123456');
		expect(await log(page)).toEqual([]);
	});

	test('groups as text or list; numbers that do not fit give one group', async ({ page }) => {
		const separators = async (groups: unknown): Promise<number> => {
			await page.evaluate((g) => ((document.getElementById('otp') as HTMLElement & { groups: unknown }).groups = g), groups);
			return page.locator('#otp .sep').count();
		};
		expect(await separators('2 2 2')).toBe(2);
		expect(await separators('2,4')).toBe(1);
		expect(await separators([1, 2, 3])).toBe(2);
		for (const bad of ['3-4', '3--3', 'three', [3, -3, 6], [], null, 6]) expect(await separators(bad), JSON.stringify(bad)).toBe(0);
	});
});

test.describe('the text of the real input is never painted', () => {
	for (const forced of [false, true]) {
		test(forced ? 'in forced colours' : 'with the colours autofill forces on it', async ({ page }) => {
			if (forced) await page.emulateMedia({ forcedColors: 'active' });
			const field = page.locator('#full .k-code-field');
			const before = await field.screenshot({ animations: 'disabled' });
			await input(page, 'full').evaluate((el) => {
				// what the browser's own rule for :autofill sets, plus a text colour nobody can miss
				for (const [name, value] of [
					['background-color', 'rgb(232, 240, 254)'],
					['color', 'rgb(255, 0, 0)'],
					['-webkit-text-fill-color', 'rgb(255, 0, 0)']
				])
					el.style.setProperty(name, value, 'important');
			});
			expect((await field.screenshot({ animations: 'disabled' })).equals(before)).toBe(true);
			// canary: without the mask the same colours would show
			await input(page, 'full').evaluate((el) => {
				el.style.setProperty('mask-image', 'none', 'important');
				el.style.setProperty('-webkit-mask-image', 'none', 'important');
			});
			expect((await field.screenshot({ animations: 'disabled' })).equals(before)).toBe(false);
		});
	}
});

test('the input covers the whole field and is as high as a control', async ({ page }) => {
	for (const width of [1280, 320]) {
		await page.setViewportSize({ width, height: 800 });
		for (const id of ['otp', 'eight', 'long', 'rtl']) {
			const [field, el] = [await page.locator(`#${id} .k-code-field`).boundingBox(), await input(page, id).boundingBox()];
			expect(el, `${id} at ${width}`).toEqual(field);
			expect(el?.height ?? 0).toBeGreaterThanOrEqual(44);
		}
		// up to eight digits stay in one row
		for (const id of ['otp', 'eight']) {
			const tops = await page
				.locator(`#${id} .cell`)
				.evaluateAll((els) => new Set(els.map((el) => Math.round(el.getBoundingClientRect().top))).size);
			expect(tops, `${id} at ${width}`).toBe(1);
		}
	}
});
