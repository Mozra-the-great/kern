/**
 * Svelte `Table` and `DataTable` counterpart of tests/elements/table-scroll.spec.ts (#209): in the demo section "Breite
 * Tabellen ohne Karten" a table with `stack={false}`, `captionHidden` and a `labelHidden` last column is wider than a 320 px
 * window. It scrolls inside its box; the visually hidden header label and caption (absolutely positioned) must not widen
 * the page, because the scrolling box is their containing block and clips them.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { axeViolations } from '../elements/axe.js';

/** One `data-theme` id per theme family and scheme: the real ids of src/lib/themes/brands/*.css. */
const THEMES = ['code', 'code-light', 'flower', 'flower-wald', 'pop', 'pop-dark', 'line', 'line-light'] as const;
/** The accessible names of the scrolling boxes (their hidden captions). */
const TABLES = ['Breite Tabelle', 'Breite Datentabelle'] as const;

// A desktop window at 400 % zoom, not a phone (see reflow.spec.ts): `isMobile` would widen the layout viewport.
test.use({ viewport: { width: 320, height: 640 }, isMobile: false, hasTouch: false });

async function open(page: Page, theme: string): Promise<void> {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.addInitScript((t) => {
		try {
			localStorage.setItem('kern-theme', t);
		} catch {
			/* storage blocked: the theme is set on <html> below anyway */
		}
	}, theme);
	await page.goto('index.html');
	await page.evaluate((t) => {
		document.documentElement.dataset.theme = t;
	}, theme);
	await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
	for (const name of TABLES) await expect(page.getByRole('region', { name })).toHaveCount(1);
	await page.evaluate(async () => {
		await document.fonts.ready;
		await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
	});
}

interface Box {
	scrolls: boolean;
	scrollLeft: number;
	/** Right edge of the hidden column label / caption minus the right edge of the scrolling box. */
	labelOver: number;
	captionOver: number;
}

/** Scrolls the box to its right end and measures where the hidden texts are. Runs in the browser. */
function atEnd(scroller: Element): Box {
	if (!(scroller instanceof HTMLElement)) throw new Error('no scrolling box');
	scroller.scrollLeft = scroller.scrollWidth;
	const edge = scroller.getBoundingClientRect().right;
	const right = (el: Element | null): number => (el ? el.getBoundingClientRect().right : Number.NaN);
	return {
		scrolls: scroller.scrollWidth > scroller.clientWidth,
		scrollLeft: scroller.scrollLeft,
		labelOver: right(scroller.querySelector('thead .sr')) - edge,
		captionOver: right(scroller.querySelector('caption.sr')) - edge
	};
}

const pageFits = (page: Page): Promise<{ scrollWidth: number; clientWidth: number; scrollX: number }> =>
	page.evaluate(() => ({
		scrollWidth: document.documentElement.scrollWidth,
		clientWidth: document.documentElement.clientWidth,
		scrollX: window.scrollX
	}));

for (const theme of THEMES) {
	test(`320 px in ${theme}: hidden header and caption of a scrolling Table / DataTable do not widen the page, axe is clean`, async ({
		page
	}) => {
		await open(page, theme);
		for (const name of TABLES) {
			const scroller: Locator = page.getByRole('region', { name });
			const before = await pageFits(page);
			expect(before.scrollWidth, `${name}: page ${before.scrollWidth} px wide`).toBeLessThanOrEqual(before.clientWidth);
			const box = await scroller.evaluate(atEnd);
			expect(box.scrolls, `${name} scrolls inside its box`).toBe(true);
			expect(box.scrollLeft, `${name} scrolled sideways`).toBeGreaterThan(0);
			expect(box.labelOver, `${name}: hidden header label past the box`).toBeLessThanOrEqual(1);
			expect(box.captionOver, `${name}: hidden caption past the box`).toBeLessThanOrEqual(1);
			const after = await pageFits(page);
			expect(after.scrollWidth, `${name}: page ${after.scrollWidth} px wide after scrolling the table`).toBeLessThanOrEqual(
				after.clientWidth
			);
			expect(after.scrollX, `${name}: the page itself did not scroll`).toBe(0);
			await expect(scroller.getByRole('columnheader', { name: 'Öffnen' })).toHaveCount(1);
			await scroller.evaluate((el) => (el.scrollLeft = 0));
		}
		expect(await axeViolations(page)).toEqual([]);
	});
}

// Canary: without the positioned scroller the page does grow, so the checks above cannot pass because they look at nothing.
test('the check fails when the scrolling box is not positioned (it is not vacuous)', async ({ page }) => {
	await open(page, 'code');
	await page.addStyleTag({ content: '.k-table { position: static !important; }' });
	const fits = await pageFits(page);
	expect(fits.scrollWidth).toBeGreaterThan(fits.clientWidth);
});
