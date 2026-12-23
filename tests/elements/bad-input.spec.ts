/**
 * #252: text that is no date, colour or number makes <k-date-picker>, <k-color-picker> and <k-number-input> invalid with the
 * native `badInput` flag: the submit button, Enter and `requestSubmit()` are blocked, committed or still being typed. The
 * checks use the form, not `el.validity`, where the state could lag: reading that brings it up to date first.
 * The Svelte components in a native form are tested by tests/dom/typed-text.test.ts.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';

interface TestWindow {
	submits: string[];
	events: string[];
}
type Field = HTMLInputElement;

/**
 * Replaces the page by a form `#t` with `html` and a submit button; records submits and `change` events. The button comes first:
 * below the field, the error that appears on blur would push it away from under the pointer, and nothing would be clicked.
 */
async function mount(page: Page, html: string, attrs = ''): Promise<void> {
	await page.evaluate(
		async ([html, attrs]) => {
			document.body.innerHTML = `<form id="t" ${attrs}><button id="send">Send</button><fieldset id="fs">${html}</fieldset></form><p id="else">Text</p>`;
			const form = document.getElementById('t') as HTMLFormElement;
			const w = window as unknown as TestWindow;
			Object.assign(w, { submits: [], events: [] });
			const data = () => [...new FormData(form)].map(([k, v]) => `${k}=${v as string}`).join();
			form.addEventListener('submit', (e) => {
				e.preventDefault();
				w.submits.push(data());
				w.events.push('submit');
			});
			form.addEventListener('change', (e) => {
				if (e instanceof CustomEvent)
					w.events.push(`change ${String(e.detail)} ${(e.target as Element).matches(':valid') ? 'valid' : 'invalid'}`);
			});
			await new Promise((r) => setTimeout(r, 50));
		},
		[html, attrs] as const
	);
}
const settle = (page: Page) => page.evaluate(() => new Promise<void>((r) => setTimeout(r, 30)));
async function submits(page: Page): Promise<string[]> {
	await settle(page);
	return page.evaluate(() => (window as unknown as TestWindow).submits);
}
const events = (page: Page): Promise<string[]> => page.evaluate(() => (window as unknown as TestWindow).events);
const field = (page: Page): Locator => page.locator('#a input[type="text"]');
const formValid = (page: Page): Promise<boolean> => page.evaluate(() => (document.getElementById('t') as HTMLFormElement).checkValidity());
const requestSubmit = (page: Page): Promise<void> => page.evaluate(() => (document.getElementById('t') as HTMLFormElement).requestSubmit());
const state = (page: Page) =>
	page.locator('#a').evaluate((el) => {
		const { validity: v, validationMessage: message, value } = el as Field;
		const flags = ['badInput', 'valueMissing', 'rangeOverflow', 'rangeUnderflow', 'customError'] as const;
		return { flags: flags.filter((f) => v[f]), message, value };
	});
/** Types into the inner field by script and runs `then` in the same task, before anything is flushed. */
const typeAnd = (page: Page, text: string, then: 'checkValidity' | 'requestSubmit' | 'reset, checkValidity'): Promise<unknown> =>
	page.evaluate(
		([text, then]) => {
			const input = document.getElementById('a')?.shadowRoot?.querySelector('input[type="text"]') as HTMLInputElement;
			const form = document.getElementById('t') as HTMLFormElement;
			input.value = text;
			input.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
			if (then === 'requestSubmit') return form.requestSubmit();
			if (then !== 'checkValidity') form.reset();
			return form.checkValidity();
		},
		[text, then] as const
	);

let problems: string[];
test.beforeEach(async ({ page, browserName }) => {
	problems = [];
	page.on('pageerror', (e) => problems.push(e.message));
	page.on('console', (m) => {
		// Firefox looks at the host and logs this for every blocked element with a shadow root, also <k-input required>; the focus moves.
		if (browserName === 'firefox' && m.text().includes('is not focusable')) return;
		if (m.type() === 'error') problems.push(m.text());
	});
	await page.goto('/tests/elements/pages/form.html');
	await page.waitForFunction(() => customElements.get('k-input') && customElements.get('k-button'));
	problems.length = 0;
});
test.afterEach(() => expect(problems).toEqual([]));

const CASES = [
	{
		tag: 'k-date-picker',
		attrs: 'locale="en-US"',
		stored: '2026-01-02',
		bad: '99.99.2026',
		good: '3/4/2026',
		value: '2026-03-04',
		empty: 'n=',
		en: 'Enter a valid date.',
		de: 'Gültiges Datum eingeben.'
	},
	{
		tag: 'k-color-picker',
		attrs: '',
		stored: '#112233',
		bad: 'nope',
		good: '#f00',
		value: '#ff0000',
		empty: '',
		en: 'Enter a color as #rgb, #rrggbb or #rrggbbaa.',
		de: 'Farbe als #rgb, #rrggbb oder #rrggbbaa eingeben.'
	}
];
for (const { tag, attrs, stored, bad, good, value, empty, en, de } of CASES) {
	const html = (more = '') => `<${tag} id="a" name="n" label="L" ${attrs} ${more}></${tag}>`;

	test.describe(tag, () => {
		test('invalid text is not submitted by a click, by Enter or by requestSubmit()', async ({ page }) => {
			for (const more of ['', 'required']) {
				await mount(page, html(`value="${stored}" ${more}`));
				await field(page).fill(bad);
				await page.locator('#send').click();
				expect(await submits(page)).toEqual([]);
				await expect(page.locator('#a [role="alert"]')).toContainText(en);
				expect(await page.evaluate(() => document.activeElement?.id)).toBe('a');
				await field(page).press('Enter');
				await requestSubmit(page);
				expect(await submits(page)).toEqual([]);
				expect(await formValid(page)).toBe(false);
				expect(await page.evaluate(() => (document.getElementById('t') as HTMLFormElement).reportValidity())).toBe(false);
				expect(await state(page)).toEqual({ flags: more ? ['badInput', 'valueMissing'] : ['badInput'], message: en, value: '' });
				await expect(field(page)).toHaveValue(bad);
				expect(await events(page)).toEqual(['change  invalid']);
			}
			// a <k-button> as well
			await mount(page, `<k-button id="k" type="submit">Go</k-button>${html()}`);
			await field(page).fill(bad);
			await page.locator('#k').click();
			expect(await submits(page)).toEqual([]);
			expect(await page.evaluate(() => document.activeElement?.id)).toBe('a');
		});

		test('it is invalid while it is typed, in the same task; the value and the attribute wait for the commit', async ({ page }) => {
			await mount(page, html(`value="${stored}"`));
			expect(await typeAnd(page, bad, 'checkValidity')).toBe(false);
			await typeAnd(page, bad, 'requestSubmit');
			expect(await submits(page)).toEqual([]);
			expect((await state(page)).value).toBe(stored);
			await expect(page.locator('#a')).toHaveAttribute('value', stored);
			await expect(page.locator('#a [role="alert"]')).toHaveCount(0);
		});

		test('typed text that was not committed yet is submitted, after its change event', async ({ page }) => {
			await mount(page, html('required'));
			await typeAnd(page, good, 'requestSubmit');
			expect(await submits(page)).toEqual([`n=${value}`]);
			expect(await events(page)).toEqual([`change ${value} valid`, 'submit']);
			// cleared, but not committed: required again
			expect(await typeAnd(page, '', 'checkValidity')).toBe(false);
			// by keys, without leaving the field
			await field(page).fill('');
			await page.keyboard.type(good);
			await requestSubmit(page);
			expect(await submits(page)).toHaveLength(2);
		});

		test('correcting, clearing, a value from outside and a pick in the popup end it', async ({ page }) => {
			await mount(page, html());
			const spoil = async () => {
				await field(page).fill(bad);
				await field(page).press('Tab');
				expect(await formValid(page)).toBe(false);
			};
			await spoil();
			expect(await typeAnd(page, good, 'checkValidity')).toBe(true);
			await spoil();
			await field(page).fill('');
			expect(await formValid(page)).toBe(true);
			await field(page).press('Enter');
			await expect(page.locator('#a [role="alert"]')).toHaveCount(0);
			expect(await submits(page)).toEqual([empty]);
			await spoil();
			expect(
				await page.locator('#a').evaluate((el, v) => {
					(el as Field).value = v;
					return (el as Field).checkValidity() && (document.getElementById('t') as HTMLFormElement).checkValidity();
				}, stored)
			).toBe(true);
			await settle(page);
			await expect(page.locator('#a [role="alert"]')).toHaveCount(0);
			await spoil();
			await page.locator('#a [aria-haspopup="dialog"]').click();
			if (tag === 'k-date-picker') await page.locator('#a [role="gridcell"][tabindex="0"]').press('Enter');
			else await page.locator('#a .area').press('ArrowRight');
			expect(await formValid(page)).toBe(true);
			expect((await state(page)).value).not.toBe('');
		});

		test('form.reset() ends it in the same task and restores the initial value', async ({ page }) => {
			for (const initial of ['', stored]) {
				await mount(page, html(`value="${initial}"`));
				expect(await typeAnd(page, bad, 'reset, checkValidity')).toBe(true);
				await field(page).fill(bad);
				await field(page).press('Tab');
				expect(await formValid(page)).toBe(false);
				await page.evaluate(() => (document.getElementById('t') as HTMLFormElement).reset());
				expect(await formValid(page)).toBe(true);
				expect((await state(page)).value).toBe(initial);
				await expect(field(page)).not.toHaveValue(bad);
				await expect(page.locator('#a [role="alert"]')).toHaveCount(0);
				await requestSubmit(page);
				expect(await submits(page)).toEqual([initial ? `n=${initial}` : empty]);
			}
		});

		test('optional and empty is valid; disabled and in a disabled fieldset it blocks nothing', async ({ page }) => {
			await mount(page, html());
			expect(await formValid(page)).toBe(true);
			await field(page).fill(bad);
			for (const id of ['fs', 'a']) {
				const set = (on: boolean) =>
					page.evaluate(
						([id, on]) => {
							(document.getElementById(id) as HTMLFieldSetElement).disabled = on;
							return (document.getElementById('t') as HTMLFormElement).checkValidity();
						},
						[id, on] as const
					);
				await set(true);
				await settle(page);
				expect(await formValid(page), id).toBe(true);
				expect((await state(page)).flags, id).toEqual([]);
				// enabled again: invalid in the same task for the fieldset, the own property needs its flush
				const now = await set(false);
				if (id === 'fs') expect(now).toBe(false);
				await settle(page);
				expect(await formValid(page), id).toBe(false);
				await expect(field(page)).toHaveValue(bad);
			}
		});

		test('setCustomValidity() of the page works next to it', async ({ page }) => {
			await mount(page, html());
			const custom = (text: string) => page.locator('#a').evaluate((el, t) => (el as Field).setCustomValidity(t), text);
			await custom('Taken');
			await field(page).fill(bad);
			expect(await state(page)).toMatchObject({ flags: ['badInput', 'customError'], message: 'Taken' });
			await field(page).fill(good);
			expect(await state(page)).toMatchObject({ flags: ['customError'], message: 'Taken' });
			await field(page).fill(bad);
			await custom('');
			expect(await state(page)).toMatchObject({ flags: ['badInput'], message: en });
		});

		test('the message follows the language and invalid-text', async ({ page }) => {
			await mount(page, html());
			await field(page).fill(bad);
			await page.evaluate(() => {
				const { kern } = window as unknown as { kern: { strings: { setLocale(tag: string): void } } };
				kern.strings.setLocale('de');
			});
			expect((await state(page)).message).toBe(de);
			await page.locator('#a').evaluate((el) => el.setAttribute('invalid-text', 'Mine'));
			expect((await state(page)).message).toBe('Mine');
			await expect(field(page)).toHaveValue(bad);
		});

		test('removed and inserted again it keeps the text and stays invalid, unless the value was set in between', async ({ page }) => {
			await mount(page, html(`value="${stored}"`));
			await field(page).fill(bad);
			await field(page).press('Tab');
			const reinsert = (value?: string) =>
				page.evaluate(async (value) => {
					const el = document.getElementById('a') as Field;
					el.remove();
					await new Promise((r) => setTimeout(r, 30));
					if (value !== undefined) el.value = value;
					document.getElementById('fs')?.append(el);
					await new Promise((r) => setTimeout(r, 30));
				}, value);
			await reinsert();
			await expect(field(page)).toHaveValue(bad);
			await expect(page.locator('#a [role="alert"]')).toBeVisible();
			expect(await formValid(page)).toBe(false);
			await reinsert(stored);
			await expect(field(page)).not.toHaveValue(bad);
			expect(await formValid(page)).toBe(true);
			// set in the task of the removal
			await field(page).fill(bad);
			await page.evaluate(async (v) => {
				const el = document.getElementById('a') as Field;
				el.value = v;
				el.remove();
				await new Promise((r) => setTimeout(r, 30));
				// inserted and moved on in one task
				document.body.append(el);
				document.getElementById('fs')?.append(el);
				await new Promise((r) => setTimeout(r, 30));
			}, value);
			await expect(field(page)).not.toHaveValue(bad);
			expect(await formValid(page)).toBe(true);
			expect((await state(page)).value).toBe(value);
			await reinsert(stored);
			// typed, but not committed
			await field(page).fill(good);
			await reinsert();
			await requestSubmit(page);
			expect(await submits(page)).toEqual([`n=${value}`]);
		});

		test('with novalidate requestSubmit() sends an empty value, as a native field does', async ({ page }) => {
			await mount(page, html(`value="${stored}"`), 'novalidate');
			await typeAnd(page, bad, 'requestSubmit');
			expect(await submits(page)).toEqual([empty]);
		});
	});
}

test('<k-color-picker no-field>: no text field, nothing to be invalid', async ({ page }) => {
	await mount(page, '<k-color-picker id="a" name="n" no-field value="red"></k-color-picker>');
	expect(await formValid(page)).toBe(true);
});

test('native badInput for comparison: the browser blocks the click and requestSubmit() too', async ({ page }) => {
	await mount(page, '<input id="a" name="n" type="number">');
	await page.locator('#a').focus();
	await page.keyboard.type('1e');
	expect((await state(page)).flags).toEqual(['badInput']);
	await requestSubmit(page);
	await page.locator('#send').click();
	expect(await submits(page)).toEqual([]);
});

test.describe('k-number-input', () => {
	const html = (more = '') => `<k-number-input id="a" name="n" label="L" locale="en-US" ${more}></k-number-input>`;

	test('text that is no number is invalid while it is typed; the last number stays the value', async ({ page }) => {
		await mount(page, html('value="7"'));
		expect(await typeAnd(page, '7x', 'checkValidity')).toBe(false);
		await typeAnd(page, '7x', 'requestSubmit');
		expect(await submits(page)).toEqual([]);
		expect(await state(page)).toEqual({ flags: ['badInput'], message: 'Enter a number.', value: 7 });
		await page.evaluate(() => {
			const { kern } = window as unknown as { kern: { strings: { setLocale(tag: string): void } } };
			kern.strings.setLocale('de');
		});
		expect((await state(page)).message).toBe('Zahl eingeben.');
		await typeAnd(page, '8', 'requestSubmit');
		expect(await submits(page)).toEqual(['n=8']);
		expect(await typeAnd(page, '', 'checkValidity')).toBe(true);
	});

	for (const [text, shown, flag] of [
		['500', '10', 'rangeOverflow'],
		['0', '1', 'rangeUnderflow'],
		['7x', '7', 'badInput']
	]) {
		test(`"${text}" becomes ${shown}: Enter and the click show it, the next one submits`, async ({ page }) => {
			for (const button of ['#send', '#k']) {
				await mount(page, `${html('value="7" min="1" max="10"')}<k-button id="k" type="submit">Go</k-button>`);
				await field(page).fill(text);
				await requestSubmit(page);
				expect((await state(page)).flags).toEqual([flag]);
				await field(page).press('Enter');
				expect(await submits(page)).toEqual([]);
				await expect(field(page)).toHaveValue(shown);
				await field(page).press('Enter');
				expect(await submits(page)).toEqual([`n=${shown}`]);

				await field(page).fill(text);
				await page.locator(button).click();
				expect(await submits(page)).toHaveLength(1);
				await expect(field(page)).toHaveValue(shown);
				// the browser shows the reason at the field, until the next action
				expect(await page.evaluate(() => document.activeElement?.id)).toBe('a');
				expect((await state(page)).flags).toEqual([flag]);
				await page.locator(button).click();
				expect(await submits(page)).toEqual([`n=${shown}`, `n=${shown}`]);
			}
		});
	}

	test('leaving the field by Tab or by a click elsewhere holds nothing back', async ({ page }) => {
		await mount(page, html('value="7" max="10"'));
		await field(page).fill('500');
		await field(page).press('Tab');
		expect(await formValid(page)).toBe(true);
		await field(page).fill('500');
		await page.locator('#else').click();
		await settle(page);
		expect(await formValid(page)).toBe(true);
		await requestSubmit(page);
		expect(await submits(page)).toEqual(['n=10']);
	});

	test('a value from outside and form.reset() end it, also while the field has the focus', async ({ page }) => {
		await mount(page, html('value="7" max="10"'));
		await field(page).fill('x');
		await page.locator('#a').evaluate((el) => ((el as HTMLElement & { value: number }).value = 3));
		expect(await formValid(page)).toBe(true);
		await expect(field(page)).toHaveValue('3');
		for (const text of ['x', '500', '7']) {
			expect(await typeAnd(page, text, 'reset, checkValidity')).toBe(true);
			await expect(field(page)).toHaveValue('7');
			expect((await state(page)).value).toBe(7);
		}
	});

	test('disabled, required, setCustomValidity() and removal', async ({ page }) => {
		await mount(page, html('required'));
		await field(page).fill('x');
		expect((await state(page)).flags).toEqual(['badInput', 'valueMissing']);
		await page.locator('#a').evaluate((el) => (el as Field).setCustomValidity('Taken'));
		expect(await state(page)).toMatchObject({ flags: ['badInput', 'valueMissing', 'customError'], message: 'Taken' });
		await page.locator('#a').evaluate((el) => ((el as Field).disabled = true));
		await settle(page);
		expect(await formValid(page)).toBe(true);
		// like leaving the field: the last number comes back
		await mount(page, html('value="7"'));
		await field(page).fill('7x');
		await page.evaluate(async () => {
			const el = document.getElementById('a') as HTMLElement;
			el.remove();
			await new Promise((r) => setTimeout(r, 30));
			document.getElementById('fs')?.append(el);
			await new Promise((r) => setTimeout(r, 30));
		});
		await expect(field(page)).toHaveValue('7');
		await requestSubmit(page);
		expect(await submits(page)).toEqual(['n=7']);
	});
});

test('a change listener that rejects the edit during the submit: the form is checked again', async ({ page }) => {
	await mount(page, '<k-date-picker id="a" name="n" required></k-date-picker>');
	await page.locator('#a').evaluate((el) => el.addEventListener('change', () => ((el as Field).value = '')));
	await typeAnd(page, '2026-03-04', 'requestSubmit');
	expect(await submits(page)).toEqual([]);
});

test('a change listener that makes another element invalid during the submit', async ({ page }) => {
	for (const [tag, reject] of [
		['k-date-picker', 'empty'],
		['k-date-picker', 'message'],
		['k-input', 'empty']
	]) {
		await mount(page, `<k-date-picker id="a" name="from"></k-date-picker><${tag} id="b" name="to" required value="2026-05-05"></${tag}>`);
		await page.evaluate((reject) => {
			const other = document.getElementById('b') as Field;
			document.getElementById('a')?.addEventListener('change', () => {
				if (reject === 'empty') other.value = '';
				else other.setCustomValidity('no');
			});
		}, reject);
		await typeAnd(page, '2026-03-04', 'requestSubmit');
		expect(await submits(page), `${tag} ${reject}`).toEqual([]);
	}
});

test('moved into a shadow root in one task, a submit there still takes over the edit; the reason of a held click stays', async ({
	page
}) => {
	await mount(page, '<k-date-picker id="a" name="n"></k-date-picker><k-number-input id="b" name="m" value="7" max="10"></k-number-input>');
	await page.evaluate(() => {
		const host = document.createElement('div');
		document.body.append(host);
		const root = host.attachShadow({ mode: 'open' });
		root.append(document.getElementById('t') as HTMLElement);
		const input = root.querySelector('k-date-picker')?.shadowRoot?.querySelector('input[type="text"]') as HTMLInputElement;
		input.value = '2026-03-04';
		input.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
		(root.getElementById('t') as HTMLFormElement).requestSubmit();
	});
	expect(await submits(page)).toEqual(['n=2026-03-04,m=7']);
	await page.locator('#b input[type="text"]').fill('500');
	await page.locator('#send').click();
	expect(await submits(page)).toHaveLength(1);
	expect(await page.locator('#b').evaluate((el) => (el as Field).validationMessage)).toBe('Enter a number of at most 10.');
	await page.locator('#send').click();
	expect(await submits(page)).toEqual(['n=2026-03-04,m=7', 'n=2026-03-04,m=10']);
});

test('a form outside, tied by the form attribute, and a form in a shadow root', async ({ page }) => {
	await mount(page, '');
	const result = await page.evaluate(async () => {
		const out: string[] = [];
		const host = document.createElement('div');
		document.body.append(host);
		for (const root of [document.body, host.attachShadow({ mode: 'open' })]) {
			const box = document.createElement('div');
			box.innerHTML = '<form id="far"></form><k-date-picker name="n" form="far"></k-date-picker>';
			root.append(box);
			await new Promise((r) => setTimeout(r, 30));
			const form = box.querySelector('form') as HTMLFormElement;
			form.addEventListener('submit', (e) => {
				e.preventDefault();
				out.push(new FormData(form).get('n') as string);
			});
			const input = box.querySelector('k-date-picker')?.shadowRoot?.querySelector('input[type="text"]') as HTMLInputElement;
			for (const text of ['x', '2026-03-04']) {
				input.value = text;
				input.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
				form.requestSubmit();
			}
		}
		return out;
	});
	expect(result).toEqual(['2026-03-04', '2026-03-04']);
});
