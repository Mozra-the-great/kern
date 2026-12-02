/**
 * <k-navbar actions-in-menu> (#202): below the 720 px breakpoint the `actions` slot moves into the menu panel, under the
 * links, and the menu button shows even without items. On wide widths the bar looks as without the attribute (links
 * left, actions right, no menu button). Keyboard: Enter on the menu button focuses the first link, or without links the
 * first action (a slotted element with its own shadow root); Escape and `el.close()` close the panel and give the focus
 * back to the menu button. axe stays clean with the panel open and closed and nothing scrolls sideways at 320 px, in the
 * eight theme variants. The navbars are on the all-elements page (`#navbar-menu`, `#navbar-menu-bare`), so the matrix
 * specs (axe with the panel open as state `navbar-menu-actions`, reflow, keyboard, forced colours) cover them as well.
 */
import { expect, test, type Page } from '@playwright/test';
import { ALL, openPage, THEMES } from './a11y-shared.js';
import { axeViolations } from './axe.js';

const toggleOf = (page: Page, id: string) => page.locator(`#${id} button[aria-expanded]`);
const action = (page: Page, id: string, name: string) => page.locator(`#${id} [slot=actions]`).filter({ hasText: name });

/** The rows of the bar: the brand, the visible actions and the menu button, grouped by overlapping vertical extent. */
async function barRows(page: Page, id: string): Promise<{ rows: number; height: number }> {
	return page.evaluate((i) => {
		const host = document.getElementById(i);
		const root = host?.shadowRoot;
		if (!host || !root) throw new Error(`#${i} has not rendered`);
		const parts = [host.querySelector('[slot=brand]'), ...host.querySelectorAll('[slot=actions]'), root.querySelector('button.toggle')];
		// a new row starts where a box begins below the bottom of every box of the row before
		const boxes = parts
			.filter((el): el is Element => !!el && el.getClientRects().length > 0)
			.map((el) => el.getBoundingClientRect())
			.sort((a, b) => a.top - b.top);
		let rows = 0;
		let bottom = -Infinity;
		for (const box of boxes) {
			if (box.top >= bottom - 1) {
				rows++;
				bottom = box.bottom;
			} else bottom = Math.max(bottom, box.bottom);
		}
		return { rows, height: Math.round(root.querySelector('.bar')?.getBoundingClientRect().height ?? 0) };
	}, id);
}

for (const theme of THEMES) {
	test.describe(`k-navbar actions-in-menu in ${theme}`, () => {
		test.beforeEach(async ({ page }) => {
			await openPage(page, ALL, { theme, width: 320, height: 640 });
		});

		test('narrow: the actions are behind the menu button, one row; opened they show in the panel', async ({ page }) => {
			for (const id of ['navbar-menu', 'navbar-menu-bare']) {
				await expect(toggleOf(page, id)).toBeVisible();
				await expect(action(page, id, 'Search tools')).toBeHidden();
				expect(await barRows(page, id), id).toMatchObject({ rows: 1 });
				await toggleOf(page, id).click();
				await expect(toggleOf(page, id)).toHaveAttribute('aria-expanded', 'true');
				await expect(action(page, id, 'Search tools')).toBeVisible();
				// the actions sit below the bar, inside the panel, and do not break their labels
				const lines = await action(page, id, 'Search tools').evaluate((el) => {
					const range = document.createRange();
					range.selectNodeContents(el);
					return new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top))).size;
				});
				expect(lines, `${id}: the label stays on one line`).toBe(1);
				const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
				expect(over).toBeLessThanOrEqual(0);
				await page.keyboard.press('Escape');
			}
			// without items there is still no navigation landmark
			await expect(page.locator('#navbar-menu-bare').getByRole('navigation', { includeHidden: true })).toHaveCount(0);
			await expect(page.locator('#navbar-menu').getByRole('navigation', { name: 'Site', includeHidden: true })).toHaveCount(1);
		});

		test('axe is clean with the panels closed and with the panel without links open', async ({ page }) => {
			let findings = await axeViolations(page);
			expect(findings, JSON.stringify(findings, null, 2)).toEqual([]);
			await toggleOf(page, 'navbar-menu-bare').click();
			await expect(action(page, 'navbar-menu-bare', 'English')).toBeVisible();
			findings = await axeViolations(page);
			expect(findings, JSON.stringify(findings, null, 2)).toEqual([]);
		});
	});
}

test.describe('k-navbar actions-in-menu: keyboard and close()', () => {
	test.beforeEach(async ({ page }) => {
		await openPage(page, ALL, { width: 320, height: 640 });
	});

	test('with links: Enter focuses the first link, Tab goes on to the actions, Escape returns the focus', async ({ page }) => {
		const toggle = toggleOf(page, 'navbar-menu');
		await toggle.focus();
		await page.keyboard.press('Enter');
		await expect(toggle).toHaveAttribute('aria-expanded', 'true');
		await expect(page.locator('#navbar-menu nav a').first()).toBeFocused();
		await page.keyboard.press('Tab');
		await expect(page.locator('#navbar-menu nav a').nth(1)).toBeFocused();
		await page.keyboard.press('Tab');
		await expect(action(page, 'navbar-menu', 'Search tools').locator('button')).toBeFocused();
		await page.keyboard.press('Tab');
		await expect(action(page, 'navbar-menu', 'Deutsch').locator('button')).toBeFocused();
		// the menu button comes after the panel in the DOM
		await page.keyboard.press('Tab');
		await expect(toggle).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
		await expect(toggle).toBeFocused();
	});

	test('without links: Enter focuses the first action; el.close() from its handler closes and returns the focus', async ({ page }) => {
		await page.evaluate(() => {
			const nav = document.getElementById('navbar-menu-bare') as HTMLElement & { close: () => void };
			nav.querySelector('[slot=actions]')?.addEventListener('click', () => nav.close());
		});
		const toggle = toggleOf(page, 'navbar-menu-bare');
		await expect(toggle).toHaveAccessibleName('More');
		await toggle.focus();
		await page.keyboard.press('Enter');
		const search = action(page, 'navbar-menu-bare', 'Search tools').locator('button');
		await expect(search).toBeFocused();
		await page.keyboard.press('Enter');
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
		await expect(toggle).toBeFocused();
		await expect(search).toBeHidden();
	});

	test('a click on an action without close() keeps the panel open; a click outside closes it', async ({ page }) => {
		const toggle = toggleOf(page, 'navbar-menu');
		await toggle.click();
		await action(page, 'navbar-menu', 'Deutsch').click();
		await expect(toggle).toHaveAttribute('aria-expanded', 'true');
		await page.locator('h2').first().click();
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
	});

	test('el.close() closes an open panel, does nothing while closed, and fires no event either way', async ({ page }) => {
		await page.evaluate(() => {
			const w = window as unknown as { __navLog: string[] };
			w.__navLog = [];
			const nav = document.getElementById('navbar-menu') as HTMLElement;
			for (const type of ['close', 'toggle', 'change', 'input', 'select', 'click'])
				nav.addEventListener(type, (e) => w.__navLog.push(e.type), true);
		});
		const close = () => page.evaluate(() => (document.getElementById('navbar-menu') as HTMLElement & { close: () => void }).close());
		await close();
		await expect(toggleOf(page, 'navbar-menu')).toHaveAttribute('aria-expanded', 'false');
		await toggleOf(page, 'navbar-menu').focus();
		await page.keyboard.press('Enter');
		await expect(toggleOf(page, 'navbar-menu')).toHaveAttribute('aria-expanded', 'true');
		const before = await page.evaluate(() => (window as unknown as { __navLog: string[] }).__navLog.length);
		await close();
		await expect(toggleOf(page, 'navbar-menu')).toHaveAttribute('aria-expanded', 'false');
		await expect(toggleOf(page, 'navbar-menu')).toBeFocused();
		const after = await page.evaluate(() => (window as unknown as { __navLog: string[] }).__navLog);
		// only the user's own Enter (a click on the menu button) is in the log, close() adds nothing
		expect(after.length).toBe(before);
		expect(after.every((t) => t === 'click')).toBe(true);
	});

	test('a dialog opened by the action that called close() returns the focus to the menu button', async ({ page }) => {
		await page.evaluate(() => {
			const nav = document.getElementById('navbar-menu-bare') as HTMLElement & { close: () => void };
			const dialog = document.createElement('dialog');
			dialog.id = 'nav-dialog';
			const ok = document.createElement('button');
			ok.textContent = 'OK';
			ok.addEventListener('click', () => dialog.close());
			dialog.append(ok);
			document.body.append(dialog);
			nav.querySelector('[slot=actions]')?.addEventListener('click', () => {
				nav.close();
				dialog.showModal();
			});
		});
		const toggle = toggleOf(page, 'navbar-menu-bare');
		await toggle.focus();
		await page.keyboard.press('Enter');
		await expect(action(page, 'navbar-menu-bare', 'Search tools').locator('button')).toBeFocused();
		await page.keyboard.press('Enter');
		await expect(page.locator('#nav-dialog button')).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(page.locator('#nav-dialog')).toBeHidden();
		await expect(toggle).toBeFocused();
		await page.evaluate(() => document.getElementById('nav-dialog')?.remove());
	});

	test('wide: links left, actions right in the bar, no menu button, as without the attribute', async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 800 });
		for (const id of ['navbar-menu', 'navbar-menu-bare']) {
			await expect(toggleOf(page, id)).toBeHidden();
			await expect(action(page, id, 'Search tools')).toBeVisible();
			expect(await barRows(page, id), id).toMatchObject({ rows: 1 });
		}
		await expect(page.locator('#navbar-menu nav a').first()).toBeVisible();
		const [nav, actions] = await page.evaluate(() => {
			const host = document.getElementById('navbar-menu');
			const box = (el: Element | null | undefined) => el?.getBoundingClientRect().toJSON() as DOMRect;
			return [box(host?.shadowRoot?.querySelector('nav')), box(host?.querySelector('[slot=actions]'))];
		});
		expect(actions.left).toBeGreaterThan(nav.left);
	});
});
