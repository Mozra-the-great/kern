/**
 * Form behaviour of the custom elements that only a real browser shows: inside `change` and `complete` the form already
 * has the value and the validity the event reports (#248), and Enter in a one-line text field submits the form by the
 * browser's own rules (#249).
 */
import { readFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';

interface Submit {
	data: string[];
	submitter: string | null;
}
interface TestWindow {
	submits: Submit[];
	seen: { type: string; data: string[]; valid: boolean }[];
	order: string[];
}

/** Puts `html` into a fresh form `#t` and records its submits, clicks and the `change` events in it. */
async function mount(page: Page, html: string, attrs = ''): Promise<void> {
	await page.evaluate(
		async ([html, attrs]) => {
			document.body.innerHTML = `<form id="t" ${attrs}>${html}</form>`;
			const form = document.getElementById('t') as HTMLFormElement;
			const w = window as unknown as TestWindow;
			Object.assign(w, { submits: [], seen: [], order: [] });
			const entries = () => [...new FormData(form)].map(([k, v]) => `${k}=${typeof v === 'string' ? v : v.name}`);
			form.addEventListener('submit', (e) => {
				e.preventDefault();
				w.order.push('submit');
				w.submits.push({ data: entries(), submitter: e.submitter?.id ?? null });
			});
			for (const type of ['input', 'change', 'complete', 'files'])
				form.addEventListener(type, (e) => {
					// native events of light-DOM controls carry no detail
					if (!(e instanceof CustomEvent)) return;
					w.order.push(type);
					w.seen.push({ type, data: entries(), valid: (e.target as Element).matches(':valid') });
				});
			await new Promise((r) => setTimeout(r, 50));
		},
		[html, attrs] as const
	);
}
const read = <K extends keyof TestWindow>(page: Page, key: K): Promise<TestWindow[K]> =>
	page.evaluate((k) => (window as unknown as TestWindow)[k as K], key);
/** The submits so far, after everything a key press may still have queued. */
async function submits(page: Page): Promise<Submit[]> {
	await page.evaluate(() => new Promise((r) => setTimeout(r, 30)));
	return read(page, 'submits');
}
const field = (page: Page, id = 'a'): Locator => page.locator(`#${id} input:not([type="hidden"])`).first();

test.beforeEach(async ({ page }) => {
	await page.goto('/tests/elements/pages/form.html');
	await page.waitForFunction(() => customElements.get('k-input') && customElements.get('k-button'));
});

test.describe('form value and validity inside the events (#248)', () => {
	const options = `options='[{"value":"x","label":"Xylo"},{"value":"y","label":"Yam"}]'`;
	const type =
		(text: string, key = 'Tab') =>
		async (page: Page) => {
			await field(page).focus();
			await page.keyboard.type(text);
			await page.keyboard.press(key);
		};
	const press = (key: string) => async (page: Page) => {
		await field(page).focus();
		await page.keyboard.press(key);
	};
	/** One user action per form element; the last event has to see exactly this entry. */
	const cases: Record<string, { html: string; act: (page: Page) => Promise<void>; entry: string; event?: string }> = {
		'k-input': { html: '<k-input id="a" name="n" required></k-input>', act: type('abc'), entry: 'n=abc' },
		'k-textarea': {
			html: '<k-textarea id="a" name="n" required></k-textarea>',
			act: async (page) => {
				await page.locator('#a textarea').pressSequentially('abc');
				await page.keyboard.press('Tab');
			},
			entry: 'n=abc'
		},
		'k-select': {
			html: `<k-select id="a" name="n" required placeholder="Pick" ${options}></k-select>`,
			act: async (page) => {
				await page.locator('#a select').focus();
				await page.keyboard.press('y');
			},
			entry: 'n=y'
		},
		'k-checkbox': { html: '<k-checkbox id="a" name="n" label="L" required></k-checkbox>', act: press('Space'), entry: 'n=on' },
		'k-switch': { html: '<k-switch id="a" name="n" label="L" required></k-switch>', act: press('Space'), entry: 'n=on' },
		'k-slider': { html: '<k-slider id="a" name="n" value="40"></k-slider>', act: press('ArrowRight'), entry: 'n=41' },
		'k-radio-group': { html: `<k-radio-group id="a" name="n" required ${options}></k-radio-group>`, act: press('Space'), entry: 'n=x' },
		'k-segmented-control': {
			html: `<k-segmented-control id="a" name="n" value="x" ${options}></k-segmented-control>`,
			act: press('ArrowRight'),
			entry: 'n=y'
		},
		'k-rating': { html: '<k-rating id="a" name="n" required></k-rating>', act: press('Space'), entry: 'n=1' },
		'k-number-input': { html: '<k-number-input id="a" name="n" required></k-number-input>', act: press('ArrowUp'), entry: 'n=1' },
		'k-date-picker': { html: '<k-date-picker id="a" name="n" required></k-date-picker>', act: type('2026-03-04'), entry: 'n=2026-03-04' },
		'k-color-picker': { html: '<k-color-picker id="a" name="n" required></k-color-picker>', act: type('#ff0000'), entry: 'n=#ff0000' },
		'k-combobox': { html: `<k-combobox id="a" name="n" required ${options}></k-combobox>`, act: type('yam', 'Enter'), entry: 'n=y' },
		'k-tag-input': { html: '<k-tag-input id="a" name="n" required></k-tag-input>', act: type('red', 'Enter'), entry: 'n=red' },
		'k-toggle-group': { html: `<k-toggle-group id="a" name="n" required ${options}></k-toggle-group>`, act: press('Space'), entry: 'n=x' },
		'k-pin-input': {
			html: '<k-pin-input id="a" name="n" required length="3"></k-pin-input>',
			act: type('123'),
			entry: 'n=123',
			event: 'complete'
		},
		'k-code-field': {
			html: '<k-code-field id="a" name="n" required length="3"></k-code-field>',
			act: type('123'),
			entry: 'n=123',
			event: 'complete'
		},
		'k-file-drop': {
			html: '<k-file-drop id="a" name="n" required></k-file-drop>',
			act: (page) =>
				page.locator('#a input[type="file"]').setInputFiles({ name: 'f.txt', mimeType: 'text/plain', buffer: Buffer.from('x') }),
			entry: 'n=f.txt',
			event: 'files'
		}
	};
	for (const [tag, { html, act, entry, event = 'change' }] of Object.entries(cases)) {
		test(`${tag}: ${event} sees the new form value and validity`, async ({ page }) => {
			await mount(page, html);
			await act(page);
			const seen = await read(page, 'seen');
			expect(seen.at(-1)).toEqual({ type: event, data: [entry], valid: true });
			// the event before `complete` is the `change` of the same character
			if (event === 'complete') expect(seen.at(-2)).toEqual({ type: 'change', data: [entry], valid: true });
			if (tag === 'k-slider') expect(seen[0]).toEqual({ type: 'input', data: [entry], valid: true });
		});
	}

	test('every form element of the bundle is covered', async ({ page }) => {
		const manifest = JSON.parse(readFileSync(new URL('../../custom-elements.json', import.meta.url), 'utf8')) as {
			modules: { declarations?: { tagName?: string }[] }[];
		};
		const tags = manifest.modules.flatMap((m) => (m.declarations ?? []).flatMap((d) => d.tagName ?? []));
		const forms = await page.evaluate(
			(tags) => tags.filter((t) => (customElements.get(t) as { formAssociated?: boolean } | undefined)?.formAssociated),
			tags
		);
		// a button has no value
		expect(Object.keys(cases).sort()).toEqual(forms.filter((t) => t !== 'k-button').sort());
	});

	// A password manager or a script fires `input` and `change` in one task, so nothing is flushed in between.
	for (const [tag, inner, set, entry] of [
		['k-input', 'input', { value: 'abc' }, 'n=abc'],
		['k-textarea', 'textarea', { value: 'abc' }, 'n=abc'],
		['k-select', 'select', { value: 'y' }, 'n=y'],
		['k-slider', 'input', { value: '70' }, 'n=70'],
		['k-checkbox', 'input', { checked: true }, 'n=on'],
		['k-switch', 'input', { checked: true }, 'n=on'],
		['k-radio-group', 'input', { checked: true }, 'n=x']
	] as const) {
		test(`${tag}: change after input in the same task sees the new form value`, async ({ page }) => {
			await mount(page, cases[tag].html);
			await page
				.locator(`#a ${inner}`)
				.first()
				.evaluate((el, set) => {
					Object.assign(el, set);
					el.dispatchEvent(new Event('input', { bubbles: true }));
					el.dispatchEvent(new Event('change', { bubbles: true }));
				}, set);
			expect((await read(page, 'seen')).at(-1)).toEqual({ type: 'change', data: [entry], valid: true });
		});
	}

	const submitOn = (page: Page, type: string) =>
		page.evaluate((t) => {
			document.getElementById('a')?.addEventListener(t, () => (document.getElementById('t') as HTMLFormElement).requestSubmit());
		}, type);
	for (const novalidate of [false, true]) {
		test(`<k-pin-input>: submitting from complete sends the full code${novalidate ? ' with novalidate' : ''}`, async ({ page }) => {
			await mount(page, '<k-pin-input id="a" name="n" required></k-pin-input>', novalidate ? 'novalidate' : '');
			await submitOn(page, 'complete');
			await field(page).focus();
			await page.keyboard.type('123456');
			expect((await submits(page)).map((s) => s.data)).toEqual([['n=123456']]);
			// a corrected last character
			await page.keyboard.press('Backspace');
			await page.keyboard.type('7');
			expect((await submits(page)).map((s) => s.data)).toEqual([['n=123456'], ['n=123457']]);
		});
	}

	test('<k-pin-input>: submitting from change with novalidate sends each state, with validation only the full code', async ({ page }) => {
		for (const [attrs, sent] of [
			['novalidate', ['n=1', 'n=12', 'n=123', 'n=12']],
			['', ['n=123']]
		] as const) {
			await mount(page, '<k-pin-input id="a" name="n" required length="3"></k-pin-input>', attrs);
			await submitOn(page, 'change');
			for (const [i, key] of ['1', '2', '3', 'Backspace'].entries()) {
				await page.locator('#a input.box').nth(Math.min(i, 2)).press(key);
			}
			expect((await submits(page)).flatMap((s) => s.data)).toEqual(sent);
		}
	});

	test('<k-pin-input>: the name can be set as a property, as frameworks do', async ({ page }) => {
		await mount(page, '<k-pin-input id="a" value="12" length="2"></k-pin-input>');
		await page.evaluate(() => ((document.getElementById('a') as HTMLElement & { name: string }).name = 'code'));
		await expect(page.locator('#a')).toHaveAttribute('name', 'code');
		expect(await page.evaluate(() => [...new FormData(document.getElementById('t') as HTMLFormElement)])).toEqual([['code', '12']]);
	});

	test('a value set from code fires no event', async ({ page }) => {
		await mount(page, '<k-pin-input id="a" name="n"></k-pin-input><k-input id="b" name="m"></k-input>');
		await page.evaluate(() => {
			for (const id of ['a', 'b']) (document.getElementById(id) as HTMLElement & { value: string }).value = '123456';
		});
		await submits(page);
		expect(await read(page, 'order')).toEqual([]);
	});
});

test.describe('Enter submits (#249)', () => {
	const send = '<k-button id="send" type="submit">Send</k-button>';
	const options = `options='[{"value":"x","label":"Xylo"},{"value":"y","label":"Yam"}]'`;
	const enter = async (page: Page, id = 'a') => {
		await field(page, id).focus();
		await page.keyboard.press('Enter');
	};

	for (const html of [
		'<k-input id="a" name="n" value="1"></k-input>',
		'<k-input id="a" name="n" value="1" type="password"></k-input>',
		'<k-input id="a" name="n" value="1" type="number"></k-input>',
		'<k-input id="a" name="n" value="1" readonly></k-input>',
		'<k-pin-input id="a" name="n" value="1" length="1"></k-pin-input>',
		'<k-code-field id="a" name="n" value="1" length="1"></k-code-field>',
		'<k-number-input id="a" name="n" value="1"></k-number-input>',
		`<k-combobox id="a" name="n" value="1" options='[{"value":"1","label":"One"}]'></k-combobox>`,
		`<k-tag-input id="a" name="n" value='["1"]'></k-tag-input>`
	]) {
		test(`once, through the submit button and without one: ${html}`, async ({ page }) => {
			await mount(page, html + send);
			await enter(page);
			expect(await submits(page)).toEqual([{ data: ['n=1'], submitter: null }]);
			await mount(page, html);
			await enter(page);
			expect(await submits(page)).toEqual([{ data: ['n=1'], submitter: null }]);
		});
	}
	test('date and colour field: the typed text is committed, then the form is submitted', async ({ page }) => {
		for (const [tag, text, value] of [
			['k-date-picker', '2026-03-04', '2026-03-04'],
			['k-color-picker', 'f00', '#ff0000']
		]) {
			await mount(page, `<${tag} id="a" name="n"></${tag}>${send}`);
			await field(page).focus();
			await page.keyboard.type(text);
			await page.keyboard.press('Enter');
			expect(await submits(page)).toEqual([{ data: [`n=${value}`], submitter: null }]);
			expect(await read(page, 'order')).toEqual(['change', 'submit']);
		}
	});

	test('the change of a pending edit comes before the submit', async ({ page }) => {
		for (const tag of ['k-input', 'k-number-input']) {
			await mount(page, `<${tag} id="a" name="n"></${tag}>${send}`);
			await field(page).focus();
			await page.keyboard.type('42');
			await page.keyboard.press('Enter');
			expect(await submits(page)).toEqual([{ data: ['n=42'], submitter: null }]);
			expect(await read(page, 'order')).toEqual(['change', 'submit']);
			await page.keyboard.press('Tab');
			expect(await read(page, 'order')).toEqual(['change', 'submit']);
		}
	});

	test('the first submit button of the form is clicked: native ones are the submitter', async ({ page }) => {
		const input = '<k-input id="a" name="n" value="1"></k-input><k-input name="m"></k-input>';
		for (const [html, submitter] of [
			[`${input}<button type="button">No</button><button id="one">Go</button><button id="two">Other</button>`, 'one'],
			[`${input}<input type="submit" id="one"><button id="two">Other</button>`, 'one'],
			[`<input type="image" id="one" alt="Go">${input}<button id="two">Other</button>`, 'one'],
			[`${input}<k-button id="one" type="submit">Go</k-button><button id="two">Other</button>`, null],
			// no submit buttons: a link, a plain <k-button>, a button of another form
			[
				`${input}<k-button type="submit" href="#x">Link</k-button><k-button>Plain</k-button><button form="other">No</button><button id="two">Go</button>`,
				'two'
			]
		] as const) {
			await mount(page, html);
			await enter(page);
			expect(
				(await submits(page)).map((s) => s.submitter),
				html
			).toEqual([submitter]);
		}
		// outside the form, tied to it by the form attribute; a listener on the <k-button> sees the click
		await mount(page, input);
		await page.evaluate(() => {
			document.body.insertAdjacentHTML('afterbegin', '<k-button id="far" type="submit" form="t">Go</k-button><form id="other"></form>');
			document.getElementById('far')?.addEventListener('click', () => (window as unknown as TestWindow).order.push('click'));
		});
		await enter(page);
		expect(await submits(page)).toHaveLength(1);
		expect(await read(page, 'order')).toContain('click');
	});

	test('a disabled or loading submit button blocks it', async ({ page }) => {
		for (const button of [
			'<k-button type="submit" disabled>Go</k-button>',
			'<k-button type="submit" loading>Go</k-button>',
			'<fieldset disabled><k-button type="submit">Go</k-button></fieldset>',
			'<button disabled>Go</button>',
			'<fieldset disabled><button>Go</button></fieldset>'
		]) {
			await mount(page, `<k-input id="a" name="n"></k-input>${button}<button>Second</button>`);
			await enter(page);
			expect(await submits(page), button).toEqual([]);
		}
	});

	test('without a submit button only a form with a single text field submits', async ({ page }) => {
		const one = '<k-input id="a" name="n" value="1"></k-input>';
		for (const [other, count] of [
			['<k-textarea></k-textarea><k-checkbox label="C"></k-checkbox><k-slider></k-slider><k-color-picker no-field></k-color-picker>', 1],
			['<input type="hidden"><input type="checkbox"><textarea></textarea>', 1],
			['<k-input></k-input>', 0],
			['<k-input disabled></k-input>', 0],
			['<k-number-input></k-number-input>', 0],
			['<input>', 0],
			['<input type="date">', 0]
		] as const) {
			await mount(page, one + other);
			await enter(page);
			expect(await submits(page), other).toHaveLength(count);
		}
	});

	test('validation: an invalid form is not submitted and shows the field, novalidate and formnovalidate skip it', async ({ page }) => {
		const html = '<k-input id="a" name="n" value="1"></k-input><k-pin-input id="b" name="m" required></k-pin-input>';
		await mount(page, html + send);
		await enter(page);
		expect(await submits(page)).toEqual([]);
		expect(await page.evaluate(() => document.activeElement?.id)).toBe('b');
		await mount(page, html + send, 'novalidate');
		await enter(page);
		expect(await submits(page)).toHaveLength(1);
		await mount(page, `${html}<button formnovalidate>Go</button>`);
		await enter(page);
		expect(await submits(page)).toHaveLength(1);
	});

	test('a cancelled keydown or keypress submits nothing, wherever it is cancelled', async ({ page }) => {
		for (const type of ['keydown', 'keypress'])
			for (const where of ['a', 't', 'document']) {
				await mount(page, `<k-input id="a" name="n"></k-input>${send}`);
				await page.evaluate(
					([type, where]) => {
						const at: EventTarget | null = where === 'document' ? document : document.getElementById(where);
						at?.addEventListener(type, (e) => e.preventDefault(), { once: true });
					},
					[type, where] as const
				);
				await enter(page);
				expect(await submits(page), `${type} on ${where}`).toEqual([]);
				await enter(page);
				expect(await submits(page), 'the next one').toHaveLength(1);
			}
	});

	test('an Enter that ends an IME composition submits nothing', async ({ page, browserName }) => {
		test.skip(browserName !== 'chromium', 'compositions are driven over CDP');
		await mount(page, `<k-input id="a" name="n"></k-input>${send}`);
		await field(page).focus();
		const cdp = await page.context().newCDPSession(page);
		await cdp.send('Input.imeSetComposition', { text: 'に', selectionStart: 1, selectionEnd: 1 });
		// what the browser sends for a key the IME takes: key code 229 and no character
		await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 229 });
		await cdp.send('Input.insertText', { text: '二' });
		await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
		await expect(field(page)).toHaveValue('二');
		expect(await submits(page)).toEqual([]);
		await page.keyboard.press('Enter');
		expect(await submits(page)).toEqual([{ data: ['n=二'], submitter: null }]);
	});

	test('where Enter has a meaning it keeps it: option, free text, tag, calendar day, colour panel', async ({ page }) => {
		await mount(page, `<k-combobox id="a" name="n" ${options}></k-combobox>${send}`);
		await field(page).focus();
		await page.keyboard.press('ArrowDown');
		await page.keyboard.press('Enter');
		expect(await submits(page)).toEqual([]);
		await page.keyboard.press('Enter');
		expect(await submits(page)).toEqual([{ data: ['n=x'], submitter: null }]);

		await mount(page, `<k-combobox id="a" name="n" allow-custom></k-combobox>${send}`);
		await field(page).focus();
		await page.keyboard.type('new');
		await page.keyboard.press('Enter');
		expect(await submits(page)).toEqual([]);
		await page.keyboard.press('Enter');
		expect(await submits(page)).toEqual([{ data: ['n=new'], submitter: null }]);

		await mount(page, `<k-tag-input id="a" name="n"></k-tag-input>${send}`);
		await field(page).focus();
		await page.keyboard.type('red');
		await page.keyboard.press('Enter');
		expect(await submits(page)).toEqual([]);
		await page.keyboard.press('Enter');
		expect(await submits(page)).toEqual([{ data: ['n=red'], submitter: null }]);

		await mount(page, `<k-date-picker id="a" name="n"></k-date-picker>${send}`);
		await field(page).focus();
		await page.keyboard.press('Alt+ArrowDown');
		await expect(page.locator('#a [role="gridcell"][tabindex="0"]')).toBeFocused();
		await page.keyboard.press('Enter');
		await expect(page.locator('#a [role="dialog"]')).toHaveCount(0);
		expect(await submits(page)).toEqual([]);

		await mount(page, `<k-color-picker id="a" name="n" value="#ff0000"></k-color-picker>${send}`);
		await page.locator('#a .swatch-btn').focus();
		await page.keyboard.press('Enter');
		await expect(page.locator('#a .area')).toBeFocused();
		await page.keyboard.press('Enter');
		await page.keyboard.press('Tab');
		await page.keyboard.press('Enter');
		expect(await submits(page)).toEqual([]);
	});

	test('a held Enter chooses or adds once; its key repeat submits nothing', async ({ page }) => {
		for (const [html, text, entry] of [
			[`<k-combobox id="a" name="n" ${options}></k-combobox>`, 'yam', 'n=y'],
			['<k-tag-input id="a" name="n"></k-tag-input>', 'red', 'n=red']
		]) {
			await mount(page, html + send);
			await field(page).focus();
			await page.keyboard.type(text);
			for (let i = 0; i < 3; i++) await page.keyboard.down('Enter');
			await page.keyboard.up('Enter');
			expect(await submits(page)).toEqual([]);
			await page.keyboard.press('Enter');
			expect((await submits(page)).map((s) => s.data)).toEqual([[entry]]);
		}
		// a plain field: the first press submits, the repeats do not submit again
		await mount(page, `<k-input id="a" name="n"></k-input>${send}`);
		await field(page).focus();
		for (let i = 0; i < 3; i++) await page.keyboard.down('Enter');
		await page.keyboard.up('Enter');
		expect(await submits(page)).toHaveLength(1);
	});

	test('a field in a disabled fieldset submits nothing, an enabled one next to it does', async ({ page }) => {
		await mount(
			page,
			`<fieldset disabled><k-input id="a" name="n"></k-input></fieldset><k-input id="b" name="m" value="1"></k-input>${send}`
		);
		await enter(page);
		expect(await submits(page)).toEqual([]);
		await enter(page, 'b');
		expect((await submits(page)).map((s) => s.data)).toEqual([['m=1']]);
	});

	test('text that is no date, colour or number is not submitted; the error or the old number shows', async ({ page }) => {
		for (const [tag, stored, bad] of [
			['k-date-picker', '2026-03-04', '99.99.2026'],
			['k-color-picker', '#112233', 'nope']
		]) {
			await mount(page, `<${tag} id="a" name="n" value="${stored}"></${tag}>${send}`);
			await field(page).fill(bad);
			await page.keyboard.press('Enter');
			await expect(page.locator('#a [role="alert"]')).toBeVisible();
			// also when the text was committed before
			await page.keyboard.press('Enter');
			expect(await submits(page), tag).toEqual([]);
			await expect(field(page)).toHaveValue(bad);
		}
		await mount(page, `<k-number-input id="a" name="n" value="7"></k-number-input>${send}`);
		await field(page).fill('7x');
		await page.keyboard.press('Enter');
		expect(await submits(page)).toEqual([]);
		await expect(field(page)).toHaveValue('7');
		await page.keyboard.press('Enter');
		expect((await submits(page)).map((s) => s.data)).toEqual([['n=7']]);
	});

	test('form controls named like the methods used do not get in the way', async ({ page }) => {
		await mount(
			page,
			'<k-input id="a" name="n"></k-input><input type="hidden" name="getRootNode"><input type="hidden" name="requestSubmit"><input type="hidden" name="elements">'
		);
		await enter(page);
		expect(await submits(page)).toHaveLength(1);
	});

	test('a <k-textarea>, a field without a form and Ctrl+Enter submit nothing; a slotted field only once', async ({ page }) => {
		await mount(page, `<k-textarea id="a" name="n"></k-textarea><k-input id="b" name="m"></k-input>${send}`);
		await page.locator('#a textarea').press('Enter');
		await expect(page.locator('#a textarea')).toHaveValue('\n');
		await field(page, 'b').press('Control+Enter');
		await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<k-input id="c"></k-input>'));
		await enter(page, 'c');
		expect(await submits(page)).toEqual([]);
		await mount(page, `<k-checkbox>Other: <input id="slotted"></k-checkbox><button id="go">Go</button>`);
		await page.locator('#slotted').press('Enter');
		expect(await submits(page)).toHaveLength(1);
	});
});

test.describe('removed and inserted again', () => {
	const options = `options='[{"value":"x","label":"Xylo"},{"value":"y","label":"Yam"}]'`;
	/** Per element: markup with an initial value, what it submits at first, a user action, what it submits then. */
	const cases: Record<string, [html: string, before: string[], act: (page: Page) => Promise<void>, after: string[]]> = {
		'k-input': ['value="ab"', ['n=ab'], (page) => field(page).fill('typed'), ['n=typed']],
		'k-pin-input': ['value="12" length="3"', ['n=12'], (page) => page.locator('#a input.box').nth(2).press('3'), ['n=123']],
		'k-code-field': ['value="12" length="3"', ['n=12'], (page) => field(page).fill('123'), ['n=123']],
		'k-textarea': ['value="ab"', ['n=ab'], (page) => page.locator('#a textarea').fill('typed'), ['n=typed']],
		'k-number-input': ['value="1"', ['n=1'], (page) => field(page).press('ArrowUp'), ['n=2']],
		'k-date-picker': [
			'value="2026-01-01"',
			['n=2026-01-01'],
			async (page) => {
				await field(page).fill('2026-03-04');
				await field(page).press('Tab');
			},
			['n=2026-03-04']
		],
		'k-color-picker': [
			'value="#000000"',
			['n=#000000'],
			async (page) => {
				await field(page).fill('#ff0000');
				await field(page).press('Tab');
			},
			['n=#ff0000']
		],
		'k-combobox': [
			`value="x" ${options}`,
			['n=x'],
			async (page) => {
				await field(page).fill('yam');
				await field(page).press('Enter');
			},
			['n=y']
		],
		'k-tag-input': [
			`value='["a"]'`,
			['n=a'],
			async (page) => {
				await field(page).fill('b');
				await field(page).press('Enter');
			},
			['n=a', 'n=b']
		],
		'k-select': [`value="x" ${options}`, ['n=x'], async (page) => void (await page.locator('#a select').selectOption('y')), ['n=y']],
		'k-radio-group': [`value="x" ${options}`, ['n=x'], (page) => page.locator('#a input').first().press('ArrowDown'), ['n=y']],
		'k-segmented-control': [`value="x" ${options}`, ['n=x'], (page) => page.locator('#a input').first().press('ArrowRight'), ['n=y']],
		'k-toggle-group': [`value='["y"]' ${options}`, ['n=y'], (page) => field(page).press('Space'), ['n=x', 'n=y']],
		'k-slider': ['value="40"', ['n=40'], (page) => field(page).press('ArrowRight'), ['n=41']],
		'k-rating': ['value="1"', ['n=1'], (page) => page.locator('#a input').first().press('ArrowRight'), ['n=2']],
		'k-checkbox': ['label="L"', [], (page) => field(page).press('Space'), ['n=on']],
		'k-switch': ['label="L"', [], (page) => field(page).press('Space'), ['n=on']],
		'k-file-drop': [
			'',
			[],
			(page) => page.locator('#a input[type="file"]').setInputFiles({ name: 'f.txt', mimeType: 'text/plain', buffer: Buffer.from('x') }),
			['n=f.txt']
		]
	};
	const entries = (page: Page) =>
		page.evaluate(() =>
			[...new FormData(document.getElementById('t') as HTMLFormElement)].map(([k, v]) => `${k}=${typeof v === 'string' ? v : v.name}`)
		);
	/** Takes `#a` out and puts it back, `later` in a task of its own (then Svelte builds the component anew). */
	const reinsert = (page: Page, later: boolean) =>
		page.evaluate(async (later) => {
			const el = document.getElementById('a') as HTMLElement;
			const tick = () => new Promise((r) => setTimeout(r, 20));
			el.remove();
			if (later) await tick();
			document.getElementById('t')?.append(el);
			await tick();
		}, later);

	for (const [tag, [attrs, before, act, after]] of Object.entries(cases)) {
		test(`${tag} keeps what the user entered, a reset restores the first value`, async ({ page }) => {
			await mount(page, `<${tag} id="a" name="n" ${attrs}></${tag}>`);
			const markup = await page.locator('#a').getAttribute('value');
			await act(page);
			expect(await entries(page)).toEqual(after);
			for (const later of [false, true, true]) {
				await reinsert(page, later);
				expect(await entries(page), later ? 'later' : 'same task').toEqual(after);
			}
			if (['k-input', 'k-pin-input', 'k-code-field', 'k-tag-input'].includes(tag))
				expect(await page.locator('#a').getAttribute('value')).toBe(markup);
			await page.evaluate(() => (document.getElementById('t') as HTMLFormElement).reset());
			await expect.poll(() => entries(page)).toEqual(before);
			expect(await read(page, 'order')).not.toContain('submit');
		});
	}

	test('the field shows the text again, and a value set while it is out wins', async ({ page }) => {
		await mount(page, '<k-input id="a" name="n"></k-input>');
		await field(page).fill('typed');
		await reinsert(page, true);
		await expect(field(page)).toHaveValue('typed');
		await page.evaluate(async () => {
			const el = document.getElementById('a') as HTMLElement & { value: string };
			el.remove();
			await new Promise((r) => setTimeout(r, 20));
			el.value = 'set';
			document.getElementById('t')?.append(el);
		});
		await expect(field(page)).toHaveValue('set');
	});
});

test.describe('form value', () => {
	test('reset and submit in one task send the initial value', async ({ page }) => {
		await mount(page, '<k-input id="a" name="n" value="old"></k-input><k-tag-input id="b" name="m" value=\'["x"]\'></k-tag-input>');
		await field(page).fill('typed');
		await field(page, 'b').fill('y');
		await field(page, 'b').press('Enter');
		await page.evaluate(() => {
			const form = document.getElementById('t') as HTMLFormElement;
			form.reset();
			form.requestSubmit();
		});
		expect((await submits(page)).map((s) => s.data)).toEqual([['n=old', 'm=x']]);
	});

	test('the browser gets no state to keep for a field', async ({ page }) => {
		const states = await page.evaluate(async () => {
			const seen: unknown[] = [];
			const proto = ElementInternals.prototype;

			const real = proto.setFormValue;
			proto.setFormValue = function (...args) {
				seen.push(args.length > 1 ? args[1] : 'missing');
				real.apply(this, args);
			};
			document.body.insertAdjacentHTML('beforeend', '<k-input value="x"></k-input><k-pin-input value="1"></k-pin-input>');
			await new Promise((r) => setTimeout(r, 50));
			return seen;
		});
		expect(states.length).toBeGreaterThan(1);
		expect([...new Set(states)]).toEqual([null]);
	});

	test('an error in an effect that an event flushes is reported, and the event still fires', async ({ page }) => {
		await mount(page, '<k-pin-input id="a" name="n"></k-pin-input>');
		const reported = page.waitForEvent('pageerror');
		await page.evaluate(() => {
			const { internals } = document.getElementById('a') as HTMLElement & { internals: ElementInternals };
			const real = internals.setFormValue.bind(internals);
			internals.setFormValue = () => {
				internals.setFormValue = real;
				throw new Error('effect failed');
			};
		});
		await field(page).press('1');
		expect((await reported).message).toContain('effect failed');
		expect(await read(page, 'seen')).toEqual([{ type: 'change', data: ['n=1'], valid: false }]);
	});
});

test.describe('typed text stays out of the markup', () => {
	for (const [html, preset] of [
		['<k-input id="a" name="n" type="password"></k-input>', null],
		['<k-input id="a" name="n" value="77"></k-input>', '77'],
		['<k-pin-input id="a" name="n"></k-pin-input>', null],
		['<k-pin-input id="a" name="n" value="77"></k-pin-input>', '77']
	] as const) {
		test(`the attribute keeps what the markup says, reset goes back to it: ${html}`, async ({ page }) => {
			const attribute = () => page.evaluate(() => document.getElementById('a')?.getAttribute('value'));
			await mount(page, html);
			await expect(page.locator('#a')).toHaveJSProperty('value', preset ?? '');
			await page
				.locator('#a input:not([type="hidden"])')
				.nth(html.startsWith('<k-pin') && preset ? 2 : 0)
				.focus();
			if (html.startsWith('<k-input')) await page.keyboard.press('End');
			await page.keyboard.type('1234');
			await expect(page.locator('#a')).toHaveJSProperty('value', `${preset ?? ''}1234`);
			expect(await attribute()).toBe(preset);
			// nor in an attribute of the shadow DOM
			expect(
				await page.evaluate(() => {
					const inputs = document.getElementById('a')?.shadowRoot?.querySelectorAll('input') ?? [];
					return Array.from(inputs, (i) => i.getAttribute('value') ?? '').join('');
				})
			).not.toContain('1234');
			expect(await page.evaluate(() => [...new FormData(document.getElementById('t') as HTMLFormElement)])).toEqual([
				['n', `${preset ?? ''}1234`]
			]);

			await page.evaluate(() => (document.getElementById('t') as HTMLFormElement).reset());
			await expect(page.locator('#a')).toHaveJSProperty('value', preset ?? '');
			expect(await attribute()).toBe(preset);
			await page.evaluate(() => document.getElementById('a')?.setAttribute('value', '55'));
			await expect(page.locator('#a')).toHaveJSProperty('value', '55');
		});
	}
});
