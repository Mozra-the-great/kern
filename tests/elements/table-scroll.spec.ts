/**
 * A visually hidden header (`labelHidden`) or caption (`captionHidden`) in a table that scrolls sideways (`stack` off, or
 * wider than its container) stays inside the scrolling box (#209). The hidden text is `position: absolute`; without a
 * positioned scroller it resolved against the initial containing block, so the box did not clip it and a 1 px span far to
 * the right widened the page. Page: tests/elements/pages/table-scroll.html, `<k-table>` and `<k-data-table>` at 320 px.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { axeViolations } from './axe.js';
import { openPage, THEMES } from './a11y-shared.js';

const TABLES = ['#wide-table', '#wide-data'] as const;

async function open(page: Page, theme: string): Promise<void> {
	await openPage(page, 'table-scroll', { theme, width: 320, height: 640 });
	for (const id of TABLES) await expect(page.locator(`${id} tbody tr`)).toHaveCount(2);
}

interface Box {
	/** The scrolling box is wider inside than it shows (it scrolls sideways). */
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
	test(`320 px in ${theme}: hidden header and caption of a scrolling table do not widen the page, axe is clean`, async ({ page }) => {
		await open(page, theme);
		for (const id of TABLES) {
			const scroller: Locator = page.locator(`${id} .k-table`);
			const before = await pageFits(page);
			expect(before.scrollWidth, `${id}: page ${before.scrollWidth} px wide`).toBeLessThanOrEqual(before.clientWidth);
			// it still scrolls inside its own box, to the end, and the hidden texts stay inside it
			const box = await scroller.evaluate(atEnd);
			expect(box.scrolls, `${id} scrolls inside its box`).toBe(true);
			expect(box.scrollLeft, `${id} scrolled sideways`).toBeGreaterThan(0);
			expect(box.labelOver, `${id}: hidden header label past the box`).toBeLessThanOrEqual(1);
			expect(box.captionOver, `${id}: hidden caption past the box`).toBeLessThanOrEqual(1);
			const after = await pageFits(page);
			expect(after.scrollWidth, `${id}: page ${after.scrollWidth} px wide after scrolling the table`).toBeLessThanOrEqual(
				after.clientWidth
			);
			expect(after.scrollX, `${id}: the page itself did not scroll`).toBe(0);
			// the hidden header still names its column
			await expect(page.locator(id).getByRole('columnheader', { name: 'Open' })).toHaveCount(1);
			await scroller.evaluate((el) => (el.scrollLeft = 0));
		}
		expect(await axeViolations(page)).toEqual([]);
		expect(await page.evaluate(() => (window as unknown as { errors: string[] }).errors)).toEqual([]);
	});
}

// Canary: without the positioned scroller the page does grow, so the checks above cannot pass because they look at nothing.
test('the check fails when the scrolling box is not positioned (it is not vacuous)', async ({ page }) => {
	await open(page, 'code');
	await page.evaluate(() => {
		for (const id of ['#wide-table', '#wide-data']) {
			const sheet = new CSSStyleSheet();
			sheet.replaceSync('.k-table { position: static !important; }');
			const root = document.querySelector(id)?.shadowRoot;
			if (!root) throw new Error(`${id} has no shadow root`);
			root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
		}
	});
	const fits = await pageFits(page);
	expect(fits.scrollWidth).toBeGreaterThan(fits.clientWidth);
});
