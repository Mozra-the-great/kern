/**
 * #260: the number <k-number-input> shows, reports and submits is the same one: typed text by locale, a value the page sets
 * during an edit, the reported value written back, `readonly` set during an edit. Text that is not a number: bad-input.spec.ts.
 */
import { expect, test, type Page } from '@playwright/test';

type NumberField = HTMLElement & { value: number | null; readonly: boolean };
interface TestWindow {
	submits: string[];
	changes: (number | null)[];
}

async function mount(page: Page, attrs: string): Promise<void> {
	await page.evaluate(async (attrs) => {
		document.body.innerHTML = `<form id="t"><k-number-input id="a" name="n" label="L" ${attrs}></k-number-input><button id="send">Send</button></form>`;
		const form = document.getElementById('t') as HTMLFormElement;
		const w = window as unknown as TestWindow;
		Object.assign(w, { submits: [], changes: [] });
		form.addEventListener('submit', (e) => {
			e.preventDefault();
			w.submits.push(new FormData(form).get('n') as string);
		});
		form.addEventListener('change', (e) => {
			if (e instanceof CustomEvent) w.changes.push(e.detail as number | null);
		});
		await new Promise((r) => setTimeout(r, 50));
	}, attrs);
}
const field = (page: Page) => page.locator('#a input[type="text"]');
/** Runs `act` on the element and tells what is shown, set, submitted and reported after everything settled. */
async function state(page: Page): Promise<{ shown: string; value: number | null; submits: string[]; changes: (number | null)[] }> {
	return page.evaluate(async () => {
		await new Promise((r) => setTimeout(r, 30));
		const el = document.getElementById('a') as NumberField;
		const { submits, changes } = window as unknown as TestWindow;
		const shown = el.shadowRoot?.querySelector<HTMLInputElement>('input[type="text"]')?.value ?? '';
		return { shown, value: el.value, submits, changes };
	});
}
const set = (page: Page, props: Partial<Pick<NumberField, 'value' | 'readonly'>>, then?: 'blur' | 'requestSubmit') =>
	page.evaluate(
		([props, then]) => {
			const el = Object.assign(document.getElementById('a') as NumberField, props);
			if (then === 'blur') (el.shadowRoot?.activeElement as HTMLElement).blur();
			if (then === 'requestSubmit') (document.getElementById('t') as HTMLFormElement).requestSubmit();
		},
		[props, then] as const
	);

let problems: string[];
test.beforeEach(async ({ page }) => {
	problems = [];
	page.on('pageerror', (e) => problems.push(e.message));
	await page.goto('/tests/elements/pages/form.html');
	await page.waitForFunction(() => customElements.get('k-number-input'));
});
test.afterEach(() => expect(problems).toEqual([]));

for (const [locale, text, value, shown] of [
	['en', '1,5', 1.5, '1.5'],
	['en', '1,000', 1000, '1000'],
	['en-IN', '1,00,000', 100000, '100000'],
	['de', '1.5', 1.5, '1,5'],
	['de', '1.000', 1000, '1000'],
	['de-CH', "1'234.5", 1234.5, '1234.5'],
	['de-CH', '1’234.5', 1234.5, '1234.5'],
	['fr', '1 234,5', 1234.5, '1234,5'],
	['es', '1.234,5', 1234.5, '1234,5'],
	['pl', '1 234,5', 1234.5, '1234,5']
] as const) {
	test(`${locale}: "${text}" is ${value} with Enter, on blur and with the button`, async ({ page }) => {
		for (const act of [
			() => field(page).press('Enter'),
			async () => {
				await field(page).press('Tab');
				await set(page, {}, 'requestSubmit');
			},
			() => page.locator('#send').click()
		]) {
			await mount(page, `locale="${locale}"`);
			await field(page).pressSequentially(text);
			await act();
			expect(await state(page)).toEqual({ shown, value, submits: [String(value)], changes: [value] });
		}
	});
}

test('separators in impossible places are no number and nothing is sent', async ({ page }) => {
	for (const [locale, text] of [
		['en', '1,00,5'],
		['de', '1.00.5'],
		['de-CH', "1'5"],
		['fr', '1 00 5']
	]) {
		await mount(page, `locale="${locale}" value="7"`);
		await field(page).fill(text);
		await set(page, {}, 'requestSubmit');
		expect(await state(page)).toEqual({ shown: text, value: 7, submits: [], changes: [] });
		await field(page).press('Enter');
		expect(await state(page)).toEqual({ shown: '7', value: 7, submits: [], changes: [] });
	}
});

test('formatted values of the browser are read back', async ({ page }) => {
	for (const locale of ['en', 'en-IN', 'de', 'de-CH', 'fr', 'es', 'pl', 'ar-EG']) {
		for (const format of [
			{ style: 'currency', currency: 'EUR' },
			{ style: 'percent', maximumFractionDigits: 2 },
			{ style: 'unit', unit: 'kilometer' }
		]) {
			for (const n of [1234.5, -1234567.25, 0.5]) {
				await mount(page, `locale="${locale}" format='${JSON.stringify(format)}' value="${n}"`);
				const { shown } = await state(page);
				await field(page).fill('');
				await field(page).fill(shown);
				await field(page).press('Tab');
				expect(await state(page), `${locale} ${shown}`).toMatchObject({ shown, value: n, changes: [] });
			}
		}
	}
});

test('a value from the page during an edit wins: shown, submitted, and not overwritten on blur', async ({ page }) => {
	for (const text of ['12', '1x', '500']) {
		for (const then of [undefined, 'blur'] as const) {
			await mount(page, 'value="7" max="100"');
			await field(page).fill(text);
			await set(page, { value: 3 }, then);
			await expect(field(page)).toHaveValue('3');
			await set(page, {}, 'requestSubmit');
			await field(page).press('Tab');
			expect(await state(page)).toEqual({ shown: '3', value: 3, submits: ['3'], changes: [] });
		}
	}
	await mount(page, 'value="7"');
	await field(page).fill('12');
	await set(page, { value: 3 }, 'requestSubmit');
	expect(await state(page)).toEqual({ shown: '3', value: 3, submits: ['3'], changes: [] });
});

test('the reported value written back on every key keeps the text and the caret', async ({ page }) => {
	await mount(page, 'locale="en" value="7"');
	await page.locator('#a').evaluate((el) => {
		el.addEventListener('input', () => {
			const field = el as NumberField;
			const now = field.value;
			queueMicrotask(() => (field.value = now));
		});
	});
	await field(page).fill('');
	for (const [key, text, value] of [
		['1', '1', 1],
		['.', '1.', 1],
		['5', '1.5', 1.5],
		['0', '1.50', 1.5]
	] as const) {
		await field(page).press(key);
		expect(await state(page)).toMatchObject({ shown: text, value, changes: [] });
	}
	// in the middle: the caret does not jump to the end
	await field(page).press('ArrowLeft');
	await field(page).press('ArrowLeft');
	await field(page).pressSequentially('23');
	expect(await state(page)).toMatchObject({ shown: '1.2350', value: 1.235 });
});

test('readonly set during an edit shows the value, without an event', async ({ page }) => {
	for (const [text, value] of [
		['12', 12],
		['12abc', 12],
		['500', 100]
	] as const) {
		for (const then of [undefined, 'blur'] as const) {
			await mount(page, 'value="7" max="100"');
			await field(page).fill('');
			await field(page).pressSequentially(text);
			await set(page, { readonly: true }, then);
			await expect(field(page)).toHaveValue(String(value));
			await set(page, {}, 'requestSubmit');
			expect(await state(page)).toEqual({ shown: String(value), value, submits: [String(value)], changes: [] });
		}
	}
});
