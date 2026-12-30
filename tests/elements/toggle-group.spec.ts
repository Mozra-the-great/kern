/**
 * `<k-toggle-group>` (#274) in a real browser: form entries, validity and its message, the focus on a blocked submit, Enter, reset,
 * removal, and the look (no width change, 320 px, touch targets, forced colours, axe) in the eight theme variants. What it shares with
 * every form element is in form-submit.spec.ts and form-disabled.spec.ts, the Svelte component in tests/dom/togglegroup.test.ts.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { axeViolations } from './axe.js';
import { THEMES } from './a11y-shared.js';

const OPTIONS = [
	{ value: 'matte', label: 'Matte' },
	{ value: 'gel', label: 'Gel' },
	{ value: 'holo', label: 'Holo' },
	{ value: 'limited', label: 'Limited', disabled: true }
];
interface ToggleGroupElement extends HTMLElement {
	value: string[];
	options: readonly object[];
	validity: ValidityState;
	validationMessage: string;
}
interface TestWindow {
	log: string[];
	submits: string[][];
}

const group = (attrs = '', options: readonly object[] = OPTIONS): string =>
	`<k-toggle-group id="a" name="f" label="Finish" options='${JSON.stringify(options)}' ${attrs}></k-toggle-group>`;

async function mount(page: Page, html: string): Promise<void> {
	await page.evaluate(async (html) => {
		document.body.innerHTML = `<main><h1>Form</h1><form id="t">${html}<button id="go">Go</button></form></main>`;
		const w = window as unknown as TestWindow;
		Object.assign(w, { log: [], submits: [] });
		const form = document.getElementById('t') as HTMLFormElement;
		form.addEventListener('change', (e) => w.log.push(JSON.stringify((e as CustomEvent<unknown>).detail)));
		form.addEventListener('submit', (e) => {
			e.preventDefault();
			w.submits.push(new FormData(form).getAll('f').map(String));
		});
		await new Promise((r) => setTimeout(r, 50));
	}, html);
}
const read = <K extends keyof TestWindow>(page: Page, key: K): Promise<TestWindow[K]> =>
	page.evaluate(async (k) => {
		await new Promise((r) => setTimeout(r, 30));
		return (window as unknown as TestWindow)[k as K];
	}, key);
const chip = (page: Page, name: string): Locator => page.locator('#a').getByRole('checkbox', { name });
const error = (page: Page): Locator => page.locator('#a .error');
const value = (page: Page): Promise<string[]> => page.locator('#a').evaluate((el) => (el as ToggleGroupElement).value);

test.beforeEach(async ({ page }) => {
	await page.goto('/tests/elements/pages/form.html');
	await page.waitForFunction(() => customElements.get('k-toggle-group'));
});

test('one entry per choice in the order of the options; a locked choice stays and is not sent', async ({ page }) => {
	await mount(page, group(`value='["limited","gone"]'`));
	await expect(chip(page, 'Limited')).toBeChecked();
	await chip(page, 'Holo').click();
	await chip(page, 'Matte').click();
	expect(await value(page)).toEqual(['matte', 'holo', 'limited']);
	await chip(page, 'Limited').click({ force: true });
	expect(await value(page)).toEqual(['matte', 'holo', 'limited']);
	await page.locator('#go').click();
	expect(await read(page, 'submits')).toEqual([['matte', 'holo']]);
	expect(await read(page, 'log')).toEqual(['["holo","limited"]', '["matte","holo","limited"]']);
	expect(await page.locator('#a').getAttribute('value')).toBe('["limited","gone"]');
});

test('value and options as properties fire nothing; the array of the event is a copy', async ({ page }) => {
	await mount(page, '<k-toggle-group id="a" name="f" label="Finish"></k-toggle-group>');
	const same = await page.locator('#a').evaluate(async (el) => {
		const g = el as ToggleGroupElement;
		const mine = Object.freeze(['gel']) as string[];
		g.options = Object.freeze([
			{ value: 'matte', label: 'Matte' },
			{ value: 'gel', label: 'Gel' }
		]);
		g.value = mine;
		await new Promise((r) => setTimeout(r, 30));
		let detail: string[] = [];
		g.addEventListener('change', (e) => (detail = (e as CustomEvent<string[]>).detail));
		g.shadowRoot?.querySelector('input')?.click();
		detail.push('spoiled');
		return [mine, g.value];
	});
	expect(same).toEqual([['gel'], ['matte', 'gel']]);
	expect(await read(page, 'log')).toEqual(['["matte","gel"]']);
});

test('a listener that sets the value back is shown and sent', async ({ page }) => {
	await mount(page, group(`value='["gel"]'`));
	await page.locator('#a').evaluate((el) => el.addEventListener('change', () => ((el as ToggleGroupElement).value = ['gel'])));
	await chip(page, 'Holo').click();
	await expect(chip(page, 'Holo')).not.toBeChecked();
	await chip(page, 'Gel').click();
	await expect(chip(page, 'Gel')).toBeChecked();
	await page.locator('#go').click();
	expect(await read(page, 'submits')).toEqual([['gel']]);
});

test('min and required: flags, message and capping', async ({ page }) => {
	const state = (attrs: string, options?: readonly object[]) =>
		mount(page, group(attrs, options)).then(() =>
			page.locator('#a').evaluate((el) => {
				const { validity, validationMessage } = el as ToggleGroupElement;
				return [validity.valueMissing, validity.rangeUnderflow, validationMessage, (el as HTMLInputElement).form?.checkValidity()];
			})
		);
	const one = 'Choose at least one option.';
	const two = 'Choose at least 2 options.';
	expect(await state('')).toEqual([false, false, '', true]);
	expect(await state('required')).toEqual([true, false, one, false]);
	expect(await state('min="2"')).toEqual([true, false, two, false]);
	expect(await state(`min="2" value='["gel"]'`)).toEqual([false, true, two, false]);
	expect(await state(`min="2" value='["gel","holo"]'`)).toEqual([false, false, '', true]);
	expect(await state('min="2" min-text="{min}!"')).toEqual([true, false, '2!', false]);
	expect(await state('min="9"')).toEqual([true, false, 'Choose at least 3 options.', false]);
	expect(await state('required disabled')).toEqual([false, false, '', true]);
	expect(await state('required', [{ value: 'x', label: 'X', disabled: true }])).toEqual([false, false, '', true]);
});

test('a blocked submit takes the user to the first chip that can be reached and shows the message; checking alone does not', async ({
	page
}) => {
	await mount(
		page,
		group(
			'required',
			OPTIONS.map((o) => ({ ...o, disabled: o.value === 'matte' }))
		)
	);
	await page.evaluate(() => (document.getElementById('t') as HTMLFormElement).checkValidity());
	await chip(page, 'Gel').focus();
	await page.locator('#go').focus();
	await expect(error(page)).toHaveCount(0);
	await page.locator('#go').click();
	await expect(chip(page, 'Gel')).toBeFocused();
	await expect(error(page)).toHaveText('Choose at least one option.');
	expect(await read(page, 'submits')).toEqual([]);
	await page.keyboard.press('Space');
	await expect(error(page)).toHaveCount(0);
	await page.locator('#go').click();
	expect(await read(page, 'submits')).toEqual([['gel']]);
});

test('the last chip can be turned off to swap; the message comes on leaving the group', async ({ page }) => {
	await mount(page, group(`required value='["gel"]'`));
	await chip(page, 'Gel').click();
	expect(await value(page)).toEqual([]);
	await chip(page, 'Holo').hover();
	await expect(error(page)).toHaveCount(0);
	await chip(page, 'Holo').click();
	await chip(page, 'Holo').click();
	await expect(error(page)).toHaveCount(0);
	await page.keyboard.press('Tab');
	await expect(page.locator('#go')).toBeFocused();
	await expect(error(page)).toHaveText('Choose at least one option.');
	await page.evaluate(() => (document.getElementById('t') as HTMLFormElement).reset());
	await expect(error(page)).toHaveCount(0);
	await expect(chip(page, 'Gel')).toBeChecked();
});

test('Enter on a chip submits by the first submit button, or shows why not', async ({ page }) => {
	await mount(page, group('required'));
	await chip(page, 'Matte').focus();
	await page.keyboard.press('Enter');
	expect(await read(page, 'submits')).toEqual([]);
	await expect(error(page)).toHaveText('Choose at least one option.');
	await page.keyboard.press('Space');
	await page.keyboard.press('Enter');
	expect(await read(page, 'submits')).toEqual([['matte']]);
	expect(await value(page)).toEqual(['matte']);
	// cancelled by the page
	await page.locator('#t').evaluate((f) => f.addEventListener('keydown', (e) => e.preventDefault()));
	await page.keyboard.press('Enter');
	expect(await read(page, 'submits')).toHaveLength(1);
});

test('a change listener can submit at once, also right after going below the minimum', async ({ page }) => {
	await mount(page, group('min="2"'));
	await page.locator('#a').evaluate((el) => el.addEventListener('change', () => (el as HTMLInputElement).form?.requestSubmit()));
	await chip(page, 'Matte').click();
	expect(await read(page, 'submits')).toEqual([]);
	await chip(page, 'Gel').click();
	expect(await read(page, 'submits')).toEqual([['matte', 'gel']]);
	await chip(page, 'Gel').click();
	expect(await read(page, 'submits')).toHaveLength(1);
});

test('reset returns to the first value and k-reset fires; a removed and inserted element keeps the choice', async ({ page }) => {
	await mount(page, group(`value='["gel"]' min="1"`));
	await chip(page, 'Holo').click();
	await chip(page, 'Gel').click();
	await page.evaluate(async () => {
		const el = document.getElementById('a') as HTMLElement;
		el.addEventListener('k-reset', () => (window as unknown as TestWindow).log.push('k-reset'));
		el.remove();
		await new Promise((r) => setTimeout(r, 30));
		document.getElementById('t')?.prepend(el);
	});
	await expect(chip(page, 'Holo')).toBeChecked();
	await expect(chip(page, 'Gel')).not.toBeChecked();
	await page.evaluate(() => {
		const form = document.getElementById('t') as HTMLFormElement;
		form.requestSubmit();
		form.reset();
		form.requestSubmit();
	});
	expect(await read(page, 'submits')).toEqual([['holo'], ['gel']]);
	await expect(chip(page, 'Gel')).toBeChecked();
	expect((await read(page, 'log')).slice(2)).toEqual(['k-reset']);
});

for (const theme of THEMES) {
	test(`${theme}: 320 px, touch targets, the same width chosen or not, axe`, async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 640 });
		await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
		const icon = '/assets/pop/tool-icons/hosting-paste.svg';
		await mount(
			page,
			group(`min="1" hint="Any number" value='["long","word"]'`, [
				{ value: 's', label: 'S' },
				{ value: 'gel', label: 'Gel', src: icon },
				{ value: 'long', label: 'A holographic finish that changes its colour with the light and the angle', src: icon },
				{ value: 'word', label: 'Donaudampfschifffahrtsgesellschaftskapitän'.repeat(2) },
				{ value: 'off', label: 'Off', disabled: true }
			])
		);
		const measure = () =>
			page.locator('#a').evaluate((el) => {
				const tap = parseFloat(getComputedStyle(el).getPropertyValue('--k-tap-target')) || 0;
				const right = el.getBoundingClientRect().right;
				return [...(el.shadowRoot?.querySelectorAll('.chip') ?? [])].map((c) => {
					const { width, height, right: r } = c.getBoundingClientRect();
					const hit = c.querySelector('input')?.getBoundingClientRect();
					const inside = r <= right + 0.5 && [...c.children].every((p) => p.getBoundingClientRect().right <= r + 0.5);
					return { width, inside, tall: height >= tap && width >= tap && (hit?.height ?? 0) >= tap - 4 };
				});
			});
		const before = await measure();
		expect(before.every((c) => c.inside && c.tall)).toBe(true);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
		const boxes = page.locator('#a input');
		for (const i of [0, 1, 2, 3]) await boxes.nth(i).click();
		expect(await value(page)).toEqual(['s', 'gel']);
		expect((await measure()).map((c) => c.width)).toEqual(before.map((c) => c.width));
		await page.waitForTimeout(300); // colour transitions
		expect(await axeViolations(page)).toEqual([]);
		// the message
		await boxes.nth(0).click();
		await boxes.nth(1).click();
		await page.locator('#go').focus();
		await expect(error(page)).toBeVisible();
		await page.waitForTimeout(300);
		expect(await axeViolations(page)).toEqual([]);
	});
}

test('the choice shows by a mark, not by colour alone, also in forced colours', async ({ page }) => {
	await mount(page, group(`value='["gel"]'`));
	for (const forcedColors of ['none', 'active'] as const) {
		await page.emulateMedia({ forcedColors });
		await expect(page.locator('#a .chip.on .box svg')).toBeVisible();
		await expect(page.locator('#a .chip:not(.on) .box svg').first()).toBeHidden();
		await chip(page, 'Matte').focus();
		await page.keyboard.press('Tab');
		const ring = await page
			.locator('#a .chip.on')
			.evaluate((el) => [getComputedStyle(el).outlineStyle, parseFloat(getComputedStyle(el).outlineWidth)]);
		expect(ring[0], forcedColors).not.toBe('none');
		expect(ring[1], forcedColors).toBeGreaterThan(1);
	}
});
