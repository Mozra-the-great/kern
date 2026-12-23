/**
 * #253: a disabled <fieldset> disables the inner controls of every form-associated element, as with native fields: on the
 * first render, after a move, nested, not in the first <legend>; without an event and without touching the element's own
 * `disabled`. The look is compared with the element's own disabled look, in every theme and in forced colours.
 * #254: `complete` fires only when the value is still the code after `change`.
 */
import { expect, test, type Page } from '@playwright/test';
import { axeViolations } from './axe.js';
import { THEMES } from './a11y-shared.js';

const options = `options='[{"value":"x","label":"Xylo"},{"value":"y","label":"Yam"}]'`;
/** Attributes of each form-associated element; `value` is what the form submits while it is enabled. */
const CASES: Record<string, { attrs: string; value?: string }> = {
	'k-input': { attrs: 'value="abc"', value: 'abc' },
	'k-textarea': { attrs: 'value="abc"', value: 'abc' },
	'k-select': { attrs: `value="y" ${options}`, value: 'y' },
	'k-checkbox': { attrs: 'checked', value: 'on' },
	'k-switch': { attrs: 'checked', value: 'on' },
	'k-slider': { attrs: 'value="40"', value: '40' },
	'k-radio-group': { attrs: `value="x" ${options}`, value: 'x' },
	'k-segmented-control': { attrs: `value="x" ${options}`, value: 'x' },
	'k-rating': { attrs: 'value="3"', value: '3' },
	'k-number-input': { attrs: 'value="5"', value: '5' },
	'k-date-picker': { attrs: 'value="2026-03-04"', value: '2026-03-04' },
	'k-color-picker': { attrs: 'value="#ff0000"', value: '#ff0000' },
	'k-combobox': { attrs: `value="x" ${options}`, value: 'x' },
	'k-tag-input': { attrs: `value='["red"]'`, value: 'red' },
	'k-pin-input': { attrs: 'value="12" length="2"', value: '12' },
	'k-code-field': { attrs: 'value="12" length="2"', value: '12' },
	'k-file-drop': { attrs: 'button-label="Choose"' },
	'k-button': { attrs: '' }
};
const make = (tag: string, id: string, more = ''): string =>
	`<${tag} id="${id}" name="n" ${tag === 'k-button' ? '' : 'label="Label"'} ${CASES[tag].attrs} ${more}>${tag === 'k-button' ? 'Go' : ''}</${tag}>`;

interface TestWindow {
	fired: string[];
}

/** Replaces the page and records every event kern elements dispatch in it. */
async function mount(page: Page, html: string): Promise<void> {
	await page.evaluate(async (html) => {
		const fired: string[] = [];
		(window as unknown as TestWindow).fired = fired;
		document.body.innerHTML = `<main><h1>Form</h1><form id="t">${html}</form></main>`;
		for (const type of ['input', 'change', 'complete', 'files', 'reject', 'submit'])
			document.getElementById('t')?.addEventListener(type, (e) => {
				if (type === 'submit') e.preventDefault();
				if (type === 'submit' || e instanceof CustomEvent) fired.push(type);
			});
		await new Promise((r) => setTimeout(r, 50));
	}, html);
}
/** Runs `act` in the page and waits until everything it queued is done. */
async function run(page: Page, act: () => void): Promise<void> {
	await page.evaluate(act);
	await page.evaluate(() => new Promise((r) => setTimeout(r, 30)));
}
const fired = (page: Page): Promise<string[]> => page.evaluate(() => (window as unknown as TestWindow).fired);
const setDisabled = (page: Page, id: string, on: boolean): Promise<void> =>
	page
		.locator(`#${id}`)
		.evaluate((el, on) => ((el as HTMLFieldSetElement).disabled = on), on)
		.then(() => page.evaluate(() => new Promise<void>((r) => setTimeout(r, 30))));

/** Per inner control whether it is disabled (`all`, `none`, or the list when they differ). */
const inner = (page: Page, id = 'a'): Promise<string> =>
	page.locator(`#${id}`).evaluate((el) => {
		const all = [...(el.shadowRoot?.querySelectorAll('input:not([type="hidden"]), select, textarea, button') ?? [])];
		const off = all.filter((c) => c.matches(':disabled')).length;
		return all.length === 0 ? 'no controls' : off === all.length ? 'all' : off === 0 ? 'none' : `${off} of ${all.length}`;
	});
/** The element's own `disabled`: property and attribute. */
const own = (page: Page, id = 'a'): Promise<[unknown, boolean]> =>
	page.locator(`#${id}`).evaluate((el) => [(el as HTMLElement & { disabled: unknown }).disabled ?? false, el.hasAttribute('disabled')]);

test.beforeEach(async ({ page }) => {
	await page.goto('/tests/elements/pages/form.html');
	await page.waitForFunction(() => customElements.get('k-input') && customElements.get('k-button'));
});

test('every form element of the bundle is covered', async ({ page }) => {
	const forms = await page.evaluate(() =>
		[...new Set([...document.querySelectorAll('*')].map((e) => e.localName))].filter(
			(t) => (customElements.get(t) as { formAssociated?: boolean } | undefined)?.formAssociated
		)
	);
	// the page has all of them but the file drop, which form-submit.spec.ts checks against the manifest
	expect(Object.keys(CASES).sort()).toEqual([...forms, 'k-file-drop'].sort());
});

for (const [tag, { value }] of Object.entries(CASES)) {
	test(`${tag}: follows the fieldset, keeps its own disabled and fires nothing`, async ({ page }) => {
		const data = () => page.evaluate(() => new FormData(document.getElementById('t') as HTMLFormElement).get('n'));
		// disabled on the first render
		await mount(page, `<fieldset id="fs" disabled>${make(tag, 'a')}</fieldset>`);
		expect(await inner(page)).toBe('all');
		expect(await own(page)).toEqual([false, false]);
		expect(await data()).toBeNull();
		await setDisabled(page, 'fs', false);
		expect(await inner(page)).toBe('none');
		expect(await data()).toBe(value ?? null);
		await setDisabled(page, 'fs', true);
		expect(await inner(page)).toBe('all');
		expect(await own(page)).toEqual([false, false]);

		// its own `disabled`, set and cleared while the fieldset is disabled
		await run(page, () => ((document.getElementById('a') as HTMLButtonElement).disabled = true));
		expect(await own(page)).toEqual([true, true]);
		await setDisabled(page, 'fs', false);
		expect(await inner(page)).toBe('all');
		expect(await own(page)).toEqual([true, true]);
		await setDisabled(page, 'fs', true);
		await run(page, () => document.getElementById('a')?.removeAttribute('disabled'));
		expect(await inner(page)).toBe('all');
		expect(await own(page)).toEqual([false, false]);
		await setDisabled(page, 'fs', false);
		expect(await inner(page)).toBe('none');
		// and without a fieldset
		await run(page, () => ((document.getElementById('a') as HTMLButtonElement).disabled = true));
		expect(await inner(page)).toBe('all');
		await run(page, () => ((document.getElementById('a') as HTMLButtonElement).disabled = false));
		expect(await inner(page)).toBe('none');
		expect(await fired(page)).toEqual([]);
	});

	test(`${tag}: a disabled fieldset looks like its own disabled, in every theme and in forced colours`, async ({ page }) => {
		await mount(
			page,
			`<fieldset id="fs" disabled>${make(tag, 'a')}</fieldset><fieldset>${make(tag, 'b', 'disabled')}${make(tag, 'c')}</fieldset>`
		);
		/** Computed styles of everything in the shadow root. */
		const look = (id: string) =>
			page.locator(`#${id}`).evaluate((el) =>
				[...(el.shadowRoot?.querySelectorAll('*:not(style)') ?? [])].map((e) => {
					const cs = getComputedStyle(e);
					return [e.localName, cs.opacity, cs.color, cs.backgroundColor, cs.borderTopColor, cs.cursor, cs.fill, cs.stroke].join(' ');
				})
			);
		for (const forcedColors of ['none', 'active'] as const) {
			await page.emulateMedia({ forcedColors, reducedMotion: 'reduce' });
			for (const theme of THEMES) {
				await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
				await page.evaluate(() => new Promise((r) => setTimeout(r, 30)));
				const disabled = await look('a');
				expect(disabled, `${theme}, forced colours ${forcedColors}`).toEqual(await look('b'));
				expect(disabled, `${theme}, forced colours ${forcedColors}`).not.toEqual(await look('c'));
			}
		}
	});
}

test('axe finds nothing on the elements of a disabled fieldset, in every theme and in forced colours', async ({ page }) => {
	const all = Object.keys(CASES).map((tag, i) => make(tag, `e${i}`));
	await mount(page, `<fieldset disabled><legend>All</legend>${all.join('')}</fieldset>`);
	for (const theme of THEMES) {
		await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
		expect(await axeViolations(page), theme).toEqual([]);
	}
	await page.emulateMedia({ forcedColors: 'active' });
	expect(await axeViolations(page), 'forced colours').toEqual([]);
});

test('Tab skips the elements of a disabled fieldset', async ({ page }) => {
	const all = Object.keys(CASES).map((tag, i) => make(tag, `e${i}`));
	await mount(
		page,
		`<button type="button" id="before">B</button><fieldset disabled>${all.join('')}</fieldset><button id="after">A</button>`
	);
	await page.locator('#before').focus();
	await page.keyboard.press('Tab');
	expect(await page.evaluate(() => document.activeElement?.id)).toBe('after');
});

test('moves, removal and insertion, nested fieldsets and the first legend', async ({ page }) => {
	for (const tag of ['k-input', 'k-radio-group', 'k-file-drop', 'k-button']) {
		await mount(
			page,
			`<div id="free">${make(tag, 'a')}</div>
			<fieldset id="outer" disabled><legend id="first"></legend><legend id="second"></legend>
				<fieldset id="nested"><legend id="deep"></legend></fieldset></fieldset>`
		);
		const move = async (to: string) => {
			await page.evaluate((to) => document.getElementById(to)?.append(document.getElementById('a') as HTMLElement), to);
			await page.evaluate(() => new Promise((r) => setTimeout(r, 30)));
			return inner(page);
		};
		expect(await inner(page), tag).toBe('none');
		expect(await move('outer'), tag).toBe('all');
		expect(await move('first'), tag).toBe('none');
		expect(await move('second'), tag).toBe('all');
		expect(await move('nested'), tag).toBe('all');
		// the legend exempts only from its own fieldset
		expect(await move('deep'), tag).toBe('all');
		await setDisabled(page, 'nested', true);
		await setDisabled(page, 'outer', false);
		expect(await inner(page), tag).toBe('none');
		expect(await move('nested'), tag).toBe('all');
		await setDisabled(page, 'nested', false);
		expect(await inner(page), tag).toBe('none');
		await setDisabled(page, 'outer', true);
		expect(await inner(page), tag).toBe('all');

		// removed for longer than a task: Svelte builds the component anew
		const reinsert = (to: string) =>
			page
				.evaluate(async (to) => {
					const el = document.getElementById('a') as HTMLElement;
					el.remove();
					await new Promise((r) => setTimeout(r, 30));
					document.getElementById(to)?.append(el);
					await new Promise((r) => setTimeout(r, 30));
				}, to)
				.then(() => inner(page));
		expect(await reinsert('free'), tag).toBe('none');
		expect(await reinsert('outer'), tag).toBe('all');
		expect(await reinsert('first'), tag).toBe('none');
		expect(await own(page), tag).toEqual([false, false]);
		expect(await fired(page), tag).toEqual([]);
	}
});

test('an element in a disabled fieldset is barred from validation, and invalid again once it is enabled', async ({ page }) => {
	await mount(
		page,
		'<fieldset id="fs" disabled><k-input id="a" required></k-input><k-radio-group id="b" label="L" required></k-radio-group></fieldset>'
	);
	const valid = () =>
		page.evaluate(() => {
			const el = document.getElementById('a') as HTMLInputElement;
			return [(document.getElementById('t') as HTMLFormElement).checkValidity(), el.willValidate, el.validity.valid];
		});
	expect(await valid()).toEqual([true, false, true]);
	// read in the same task
	expect(
		await page.evaluate(() => {
			(document.getElementById('fs') as HTMLFieldSetElement).disabled = false;
			return ['a', 'b'].map((id) => (document.getElementById(id) as HTMLInputElement).validity.valueMissing);
		})
	).toEqual([true, true]);
	expect(await valid()).toEqual([false, true, false]);
	await setDisabled(page, 'fs', true);
	expect(await valid()).toEqual([true, false, true]);
});

test('text typed before the fieldset is disabled is kept and reported once, as by a native field', async ({ page }) => {
	const problems: string[] = [];
	page.on('pageerror', (e) => problems.push(e.message));
	page.on('console', (m) => void (m.type() === 'error' && problems.push(m.text())));
	await mount(page, '<fieldset id="fs"><k-input id="a" name="n"></k-input><input id="native"></fieldset>');
	await page
		.locator('#native')
		.evaluate((el) => el.addEventListener('change', () => (window as unknown as TestWindow).fired.push('native')));
	await page.locator('#native').focus();
	await page.keyboard.type('abc');
	await setDisabled(page, 'fs', true);
	await setDisabled(page, 'fs', false);
	await page.locator('#a input').focus();
	await page.keyboard.type('abc');
	await setDisabled(page, 'fs', true);
	expect(await fired(page)).toEqual(['native', 'change']);
	expect(problems).toEqual([]);
	expect(await page.evaluate(() => document.activeElement?.localName)).toBe('body');
	await page.keyboard.type('def');
	await setDisabled(page, 'fs', false);
	expect(await page.locator('#a').evaluate((el) => (el as HTMLInputElement).value)).toBe('abc');
});

test('an open popup closes when the element is disabled, without an event, and stays closed afterwards', async ({ page }) => {
	const popups: [tag: string, more: string, open: (page: Page) => Promise<void>, popup: string][] = [
		['k-date-picker', '', (p) => p.locator('#a button.cal').click(), '[role="dialog"]'],
		['k-color-picker', '', (p) => p.locator('#a .swatch-btn').click(), '[role="dialog"]'],
		['k-color-picker', 'no-field', (p) => p.locator('#a .swatch-btn').click(), '[role="dialog"]'],
		['k-combobox', '', (p) => p.locator('#a input[type="text"]').press('ArrowDown'), '[role="listbox"]'],
		['k-tag-input', `suggestions='["blue","green"]'`, (p) => p.locator('#a input[type="text"]').press('ArrowDown'), '[role="listbox"]']
	];
	for (const [tag, more, open, popup] of popups) {
		for (const by of ['fs', 'a']) {
			const name = `${tag} ${more} disabled by ${by}`;
			await mount(page, `<fieldset id="fs">${make(tag, 'a', more)}</fieldset>`);
			await open(page);
			await expect(page.locator(`#a ${popup}`), name).toBeVisible();
			await setDisabled(page, by, true);
			await expect(page.locator(`#a ${popup}`), name).toBeHidden();
			for (const key of ['ArrowDown', 'Enter']) await page.keyboard.press(key);
			await setDisabled(page, by, false);
			await expect(page.locator(`#a ${popup}`), name).toBeHidden();
			expect(await fired(page), name).toEqual([]);
			await open(page);
			await expect(page.locator(`#a ${popup}`), name).toBeVisible();
		}
	}
});

test('<k-button> in a disabled fieldset does not submit; a link stays usable, like a native one', async ({ page }) => {
	await mount(
		page,
		'<fieldset id="fs" disabled><k-button id="a" type="submit">Go</k-button><k-button id="l" href="#there">Link</k-button><k-button id="o" href="#no" disabled>Off</k-button></fieldset>'
	);
	const click = (id: string) => page.locator(`#${id} .k-button`).click({ force: true });
	await click('a');
	await page.evaluate(() => (document.querySelector('#a')?.shadowRoot?.querySelector('button') as HTMLButtonElement).click());
	expect(await fired(page)).toEqual([]);
	await click('o');
	expect(new URL(page.url()).hash).toBe('');
	await expect(page.locator('#o a')).toHaveAttribute('aria-disabled', 'true');
	await click('l');
	expect(new URL(page.url()).hash).toBe('#there');
	await setDisabled(page, 'fs', false);
	await click('a');
	expect(await fired(page)).toEqual(['submit']);
});

test.describe('complete after change (#254)', () => {
	for (const tag of ['k-pin-input', 'k-code-field']) {
		for (const [name, next, order] of [
			['keeps', undefined, ['change', 'change', 'change', 'complete']],
			['clears', '', ['change', 'change', 'change']],
			['replaces', '987', ['change', 'change', 'change']]
		] as const) {
			test(`${tag}: a change listener that ${name} the value`, async ({ page }) => {
				await mount(page, `<${tag} id="a" name="n" length="3"></${tag}>`);
				await page.locator('#a').evaluate((el, next) => {
					el.addEventListener('change', (e) => {
						if (next !== undefined && (e as CustomEvent<string>).detail === '123') (el as HTMLInputElement).value = next;
					});
				}, next);
				await page.locator('#a input').first().focus();
				await page.keyboard.type('123');
				await page.evaluate(() => new Promise((r) => setTimeout(r, 30)));
				expect(await fired(page)).toEqual(order);
				const shown = next ?? '123';
				expect(await page.evaluate(() => new FormData(document.getElementById('t') as HTMLFormElement).get('n'))).toBe(shown);
				expect(await page.locator('#a input').evaluateAll((all) => all.map((i) => (i as HTMLInputElement).value).join(''))).toBe(shown);
			});
		}

		test(`${tag}: a form reset in the change listener also stops complete`, async ({ page }) => {
			await mount(page, `<${tag} id="a" name="n" length="3"></${tag}>`);
			await page.locator('#a').evaluate((el) =>
				el.addEventListener('change', (e) => {
					if ((e as CustomEvent<string>).detail.length === 3) (document.getElementById('t') as HTMLFormElement).reset();
				})
			);
			await page.locator('#a input').first().focus();
			await page.keyboard.type('123');
			expect(await fired(page)).toEqual(['change', 'change', 'change']);
		});
	}
});
