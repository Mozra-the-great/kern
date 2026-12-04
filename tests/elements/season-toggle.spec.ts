/**
 * <k-theme-toggle> as the season button alone and in a size (#228), against the built elements (season-toggle.html):
 * `theme-control="false"` has no switch and no menu (no `button[aria-pressed]`, no select), leaves data-theme alone, still
 * shows the season button while a set is active and renders nothing when none is; `size="sm"` makes the switch, the menu and
 * the season button as high as a small k-button and never below the touch target; the season button has no margin that
 * indents it when a row wraps (Navbar `actions-in-menu` at 320 px); its accessible name starts with its visible text
 * (WCAG 2.5.3). axe on the page in every theme, and with both navbar menus open at 320 px, is in a11y.spec.ts; reflow of
 * the page in every theme is in a11y-reflow.spec.ts.
 */
import { expect, test, type Page } from '@playwright/test';
import { elementsReady, load, openPage, settle, THEMES } from './a11y-shared.js';

interface ToggleWindow {
	errors: string[];
	themeChanges: string[];
	kern: { season: { set(choice: string, options?: Record<string, unknown>): unknown } };
}

/** What a toggle shows: the parts of its shadow root and the boxes of its controls. */
async function parts(page: Page, id: string) {
	return page.evaluate((i) => {
		const root = document.getElementById(i)?.shadowRoot;
		if (!root) throw new Error(`#${i} has not rendered`);
		const box = (el: Element | null | undefined) => {
			const r = el?.getBoundingClientRect();
			return r ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height } : null;
		};
		const season = root.querySelector<HTMLElement>('.k-theme-season');
		const trigger = season?.querySelector<HTMLElement>('.trigger') ?? null;
		const control = root.querySelector<HTMLElement>('.k-theme-toggle');
		return {
			children: [...root.children].filter((c) => c.tagName !== 'STYLE').length,
			pressed: root.querySelectorAll('button[aria-pressed]').length,
			selects: root.querySelectorAll('select').length,
			buttons: root.querySelectorAll('button').length,
			group: root.querySelector('.k-theme-group:not(.solo)') !== null,
			season: season !== null,
			seasonMargin: season ? getComputedStyle(season).marginInlineStart : null,
			name: trigger?.getAttribute('aria-label') ?? null,
			visible: trigger?.querySelector('.season-name')?.textContent?.trim() ?? null,
			controlBox: box(control),
			triggerBox: box(trigger),
			seasonBox: box(season)
		};
	}, id);
}

const buttonHeight = (page: Page, id: string): Promise<number> =>
	page.evaluate((i) => document.getElementById(i)?.shadowRoot?.querySelector('.k-button')?.getBoundingClientRect().height ?? -1, id);

/** A length token in px at the page root, e.g. `--k-tap-target` (0 on fine pointers unless the theme sets it) or `--k-control-h-sm`. */
const token = (page: Page, name: string): Promise<number> =>
	page.evaluate((n) => {
		const probe = document.createElement('div');
		probe.style.minHeight = `var(${n})`;
		document.body.append(probe);
		const px = parseFloat(getComputedStyle(probe).minHeight) || 0;
		probe.remove();
		return px;
	}, name);
const tapTarget = (page: Page): Promise<number> => token(page, '--k-tap-target');

test.describe('theme-control="false": the season button alone', () => {
	for (const theme of THEMES) {
		test(`has no switch and no menu, only the season button, in ${theme}`, async ({ page }) => {
			await openPage(page, 'season-toggle', { theme });
			for (const id of ['only', 'only-list']) {
				const p = await parts(page, id);
				expect(p, id).toMatchObject({ pressed: 0, selects: 0, buttons: 1, group: false, season: true, seasonMargin: '0px' });
				await expect(page.locator(`#${id}`).getByRole('button')).toHaveCount(1);
				await expect(page.locator(`#${id}`).getByRole('combobox')).toHaveCount(0);
				await expect(page.locator(`#${id}`).getByRole('button', { name: 'Advent (season)' })).toBeVisible();
			}
			// with a switch next to it, the season button is spaced by the group gap, not by a margin
			const full = await parts(page, 'full');
			expect(full).toMatchObject({ pressed: 1, group: true, season: true, seasonMargin: '0px' });
		});
	}

	test('leaves the page theme alone and fires no event', async ({ page }) => {
		await openPage(page, 'season-toggle', { theme: 'flower' });
		await page.locator('#only .k-theme-season .trigger').click();
		await page.keyboard.press('Escape');
		expect(await page.evaluate(() => document.documentElement.dataset['theme'])).toBe('flower');
		expect(await page.evaluate(() => (window as unknown as ToggleWindow).themeChanges)).toEqual([]);
		expect(await page.evaluate(() => (window as unknown as ToggleWindow).errors)).toEqual([]);
		// the toggle next to it still switches (and fires)
		await page.locator('#full').getByRole('button', { name: 'Dark mode' }).click();
		expect(await page.evaluate(() => document.documentElement.dataset['theme'])).toBe('flower-wald');
		expect(await page.evaluate(() => (window as unknown as ToggleWindow).themeChanges)).toEqual(['full:flower-wald']);
	});

	test('renders nothing while no set is active, and the button comes and goes with the set', async ({ page }) => {
		await openPage(page, 'season-toggle');
		await page.evaluate(() => (window as unknown as ToggleWindow).kern.season.set('off'));
		await expect(page.locator('#only .k-theme-season')).toHaveCount(0);
		const none = await parts(page, 'only');
		expect(none).toMatchObject({ children: 0, buttons: 0, pressed: 0, selects: 0, season: false });
		expect((await parts(page, 'only-list')).children).toBe(0);
		// the empty toggle takes no room: the row holds only its label
		const row = await page.evaluate(() => {
			const host = document.getElementById('only');
			const r = host?.getBoundingClientRect();
			return { width: r?.width ?? -1, height: r?.height ?? -1 };
		});
		expect(row).toEqual({ width: 0, height: 0 });
		// the full toggle still has its switch
		expect(await parts(page, 'full')).toMatchObject({ pressed: 1, season: false, group: false });
		await page.evaluate(() => (window as unknown as ToggleWindow).kern.season.set('pride', { base: '/assets/code' }));
		await expect(page.locator('#only').getByRole('button', { name: 'Pride (season)' })).toBeVisible();
	});

	test('starts without a set: nothing renders from the start', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await load(page, '/tests/elements/pages/season-toggle.html?set=off');
		await elementsReady(page);
		await settle(page);
		expect((await parts(page, 'only')).children).toBe(0);
		expect(await page.locator('#only-row .k-theme-season, #only-list-row .k-theme-season').count()).toBe(0);
	});
});

test.describe('season button name and size', () => {
	for (const theme of THEMES) {
		test(`the name starts with the visible text and the size follows the small buttons in ${theme}`, async ({ page }) => {
			await openPage(page, 'season-toggle', { theme });
			const tap = await tapTarget(page);
			const small = await buttonHeight(page, 'sm-button');
			const medium = await buttonHeight(page, 'md-button');
			const smallToken = await token(page, '--k-control-h-sm');
			expect(small).toBeGreaterThanOrEqual(Math.max(smallToken, tap) - 0.5);
			for (const id of ['sm', 'sm-only']) {
				const p = await parts(page, id);
				expect(p.name, id).toBe('Advent (season)');
				expect(p.visible, id).toBe('Advent');
				expect(p.name?.startsWith(p.visible ?? '?'), `${id}: name starts with the visible text`).toBe(true);
				// as high as a small button, and a full touch target
				expect(p.triggerBox?.height, `${id} trigger`).toBeCloseTo(small, 0);
				expect(p.triggerBox?.height ?? 0, `${id} trigger tap target`).toBeGreaterThanOrEqual(tap - 0.5);
				expect(p.triggerBox?.width ?? 0).toBeGreaterThanOrEqual(Math.max(40, tap) - 0.5);
			}
			const sm = await parts(page, 'sm');
			expect(sm.controlBox?.height, 'small switch').toBeCloseTo(small, 0);
			expect(sm.controlBox?.height ?? 0).toBeGreaterThanOrEqual(tap - 0.5);
			const menu = await parts(page, 'sm-menu');
			expect(menu.selects).toBe(1);
			expect(menu.controlBox?.height, 'small menu').toBeCloseTo(small, 0);
			// the default size is unchanged: as high as before and not smaller than the small one
			const md = await parts(page, 'full');
			expect(md.triggerBox?.height ?? 0).toBeGreaterThanOrEqual(44 - 0.5);
			expect(md.triggerBox?.height ?? 0).toBeGreaterThanOrEqual(small - 0.5);
			expect(medium).toBeGreaterThan(0);
			// the group centres its parts on one line
			expect(
				Math.abs(
					(sm.controlBox?.top ?? 0) + (sm.controlBox?.height ?? 0) / 2 - ((sm.triggerBox?.top ?? 0) + (sm.triggerBox?.height ?? 0) / 2)
				)
			).toBeLessThan(1);
		});
	}

	test('the gap between the switch and the season button is the group gap (8 px), the same in both sizes', async ({ page }) => {
		await openPage(page, 'season-toggle');
		for (const id of ['full', 'sm']) {
			const p = await parts(page, id);
			expect((p.seasonBox?.left ?? 0) - (p.controlBox?.right ?? 0), id).toBeCloseTo(8, 0);
		}
	});
});

test.describe('in a Navbar with actions-in-menu at 320 px', () => {
	for (const theme of THEMES) {
		test(`the season button is not indented where the row wraps, in ${theme}`, async ({ page }) => {
			await openPage(page, 'season-toggle', { theme, width: 320, height: 640 });
			await page.locator('#nav').getByRole('button', { name: 'Menu' }).click();
			const toggle = await parts(page, 'nav-toggle');
			expect(toggle).toMatchObject({ group: true, seasonMargin: '0px' });
			// the menu of the first navbar covers the second one: close it before opening the other
			await page.locator('#nav').getByRole('button', { name: 'Menu' }).click();
			await page.locator('#nav-only').getByRole('button', { name: 'More' }).click();
			// the season button alone sits at the edge of its host: nothing indents it
			const hostLeft = await page.evaluate(() => document.getElementById('nav-season')?.getBoundingClientRect().left ?? -1);
			const only = await parts(page, 'nav-season');
			expect(only.seasonMargin).toBe('0px');
			expect(only.seasonBox?.left).toBeCloseTo(hostLeft, 0);
			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
			await expect(page.locator('#nav-season').getByRole('button', { name: 'Advent (season)' })).toBeVisible();
		});
	}

	test('a group that is too narrow wraps the season button to the start of the next line, not indented', async ({ page }) => {
		await openPage(page, 'season-toggle', { width: 320, height: 640 });
		await page.evaluate(() => ((document.getElementById('sm') as HTMLElement).style.maxWidth = '150px'));
		const p = await parts(page, 'sm');
		expect(p.seasonBox?.top ?? 0, 'the season button wrapped below the switch').toBeGreaterThanOrEqual((p.controlBox?.bottom ?? 0) - 1);
		expect(p.seasonBox?.left).toBeCloseTo(p.controlBox?.left ?? -1, 0);
	});

	test('the small switch and season button stay inside the actions row of the open menu', async ({ page }) => {
		await openPage(page, 'season-toggle', { width: 320, height: 640 });
		await page.locator('#nav').getByRole('button', { name: 'Menu' }).click();
		const row = await page.evaluate(() => {
			const actions = document.getElementById('nav')?.shadowRoot?.querySelector<HTMLElement>('.menu .actions');
			const r = actions?.getBoundingClientRect();
			const host = document.getElementById('nav-toggle')?.getBoundingClientRect();
			return { left: r?.left ?? -1, right: r?.right ?? -1, hostLeft: host?.left ?? -1, hostRight: host?.right ?? -1 };
		});
		expect(row.hostRight).toBeLessThanOrEqual(row.right + 0.5);
		expect(row.hostLeft).toBeGreaterThanOrEqual(row.left - 0.5);
	});
});

test('a name that follows the language: German strings give "Advent (Saison)"', async ({ page }) => {
	await openPage(page, 'season-toggle');
	await page.evaluate(() => {
		const k = (window as unknown as { kern: { strings: { set(...i: unknown[]): void; de: unknown } } }).kern;
		k.strings.set(k.strings.de);
	});
	await expect(page.locator('#sm .k-theme-season .trigger')).toHaveAccessibleName('Advent (Saison)');
	await expect(page.locator('#sm .k-theme-season .trigger')).toContainText('Advent');
});

test('a long German set name wraps inside 320 px instead of overflowing, and keeps its name', async ({ page }) => {
	await openPage(page, 'season-toggle', { width: 320, height: 640 });
	await page.evaluate(() => {
		const k = (window as unknown as ToggleWindow & { kern: { strings: { set(...i: unknown[]): void; de: unknown } } }).kern;
		k.strings.set(k.strings.de);
		k.season.set('unityDay', { base: '/assets/code' });
	});
	await expect(page.locator('#sm-only .k-theme-season .trigger')).toHaveAccessibleName('Tag der Deutschen Einheit (Saison)');
	await page.locator('#nav button[aria-expanded]').first().click();
	for (const id of ['sm-only', 'nav-toggle']) {
		const p = await parts(page, id);
		expect(p.triggerBox?.right ?? 999, `${id} trigger inside the screen`).toBeLessThanOrEqual(320);
		expect(p.triggerBox?.left ?? -1).toBeGreaterThanOrEqual(0);
	}
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
	expect(await page.evaluate(() => (window as unknown as ToggleWindow).errors)).toEqual([]);
});

test('the keyboard reaches the season button after the switch, opens the card and Escape returns the focus', async ({ page }) => {
	await openPage(page, 'season-toggle');
	await page.locator('#sm').getByRole('button', { name: 'Dark mode' }).focus();
	await page.keyboard.press('Tab');
	const trigger = page.locator('#sm .k-theme-season .trigger');
	await expect(trigger).toBeFocused();
	await page.keyboard.press('Enter');
	const dialog = page.getByRole('dialog', { name: 'Advent (season)' });
	await expect(dialog).toBeVisible();
	await expect(dialog.getByRole('switch', { name: 'Show decorations' })).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
	await expect(trigger).toBeFocused();
	// the season button alone: Space opens it as well
	const only = page.locator('#sm-only .k-theme-season .trigger');
	await only.focus();
	await page.keyboard.press('Space');
	await expect(page.getByRole('dialog', { name: 'Advent (season)' })).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(only).toBeFocused();
});

test.describe('coarse pointer', () => {
	test.use({ hasTouch: true, isMobile: true });
	test('every size keeps a 44 px touch target in a theme that sets none of its own', async ({ page }) => {
		await openPage(page, 'season-toggle', { theme: 'flower' });
		expect(await tapTarget(page)).toBeGreaterThanOrEqual(44);
		for (const id of ['sm', 'sm-menu', 'sm-only', 'full']) {
			const p = await parts(page, id);
			expect(p.controlBox?.height ?? p.triggerBox?.height ?? 0, `${id} control`).toBeGreaterThanOrEqual(44 - 0.5);
			if (p.triggerBox) expect(p.triggerBox.height, `${id} season button`).toBeGreaterThanOrEqual(44 - 0.5);
		}
	});
});

test('forced colours: the small season button keeps a visible edge and focus ring', async ({ page }) => {
	await page.emulateMedia({ forcedColors: 'active' });
	await openPage(page, 'season-toggle');
	const edge = await page.evaluate(() => {
		const t = document.getElementById('sm-only')?.shadowRoot?.querySelector<HTMLElement>('.k-theme-season .trigger');
		if (!t) return null;
		t.focus();
		const style = getComputedStyle(t);
		return { border: style.borderTopStyle, width: parseFloat(style.borderTopWidth), outline: style.outlineStyle };
	});
	expect(edge?.border).toBe('solid');
	expect(edge?.width).toBeGreaterThan(0);
	expect(edge?.outline).not.toBe('none');
});

test('the season button wrapper is exactly as high as its trigger, so the group centres it whatever the font line box (linux CI, #228)', async ({
	page
}) => {
	await openPage(page, 'season-toggle', { theme: 'flower' });
	// a tall line box stands in for a font with a large ascent/descent: an inline-block wrapper would grow by the gap
	await page.evaluate(() => (document.body.style.lineHeight = '3'));
	for (const id of ['sm', 'full', 'sm-only']) {
		const p = await parts(page, id);
		expect(p.seasonBox?.height, `${id} wrapper`).toBeCloseTo(p.triggerBox?.height ?? -1, 1);
	}
	const sm = await parts(page, 'sm');
	const centre = (b: { top: number; height: number } | null): number => (b?.top ?? 0) + (b?.height ?? 0) / 2;
	expect(Math.abs(centre(sm.controlBox) - centre(sm.triggerBox))).toBeLessThan(0.5);
});
