/**
 * Stacked cards of `<k-table>` / `<k-data-table>` (#261): next to a long value the label (`td::before`) wraps between words only,
 * also when the page sets `overflow-wrap: anywhere`, which both inherit. A label has the size it has next to a short value.
 */
import { expect, test, type Page } from '@playwright/test';
import { openPage, THEMES } from './a11y-shared.js';

const LONG = 'Account: 2, from User to Moderator, changed by the administrator of this installation';
const TAGS = ['k-table', 'k-data-table'] as const;

interface Line {
	/** Used width of the label in px. Not the height: `Table` stretches the label to that of the cell. */
	width: number;
	/** Room for the value, and how far the content sticks out of the cell. */
	cell: number;
	over: number;
}

/** Adds a table with one column and the values as rows; returns the measures of its cells. */
async function lines(page: Page, tag: (typeof TAGS)[number], label: string, values: string[], wrap: string): Promise<Line[]> {
	await page.evaluate(
		([name, text, rows, overflowWrap]) => {
			document.querySelector('#labels')?.remove();
			const table = Object.assign(document.createElement(name as string), {
				id: 'labels',
				columns: [{ key: 'a', label: text }],
				rows: (rows as string[]).map((a, id) => ({ id, a }))
			});
			table.style.overflowWrap = overflowWrap as string;
			document.body.prepend(table);
		},
		[tag, label, values, wrap] as const
	);
	await expect(page.locator('#labels td')).toHaveCount(values.length);
	return page.locator('#labels td').evaluateAll((cells) =>
		cells.map((td) => {
			return {
				width: parseFloat(getComputedStyle(td, '::before').width),
				cell: td.clientWidth,
				over: td.scrollWidth - td.clientWidth
			};
		})
	);
}

for (const tag of TAGS) {
	for (const theme of THEMES) {
		test(`${tag} in ${theme}: a label of one word stays whole next to a long value`, async ({ page }) => {
			await openPage(page, 'table-headers', { theme, width: 360, height: 900 });
			const [short, long] = await lines(page, tag, 'About', ['x', LONG], 'anywhere');
			expect(short?.width).toBeGreaterThan(0);
			expect(long?.width).toBeCloseTo(short?.width ?? 0, 0);
			expect(long?.over).toBeLessThanOrEqual(0);
		});
	}

	test(`${tag}: a label of several words wraps between them, the longest one stays whole`, async ({ page }) => {
		await openPage(page, 'table-headers', { theme: 'code', width: 320, height: 900 });
		const [word] = await lines(page, tag, 'Administrator', ['x'], 'anywhere');
		const [short, long] = await lines(page, tag, 'Last Administrator', ['x', LONG.repeat(3)], 'anywhere');
		expect(long?.width).toBeGreaterThanOrEqual((word?.width ?? Infinity) - 1);
		expect(long?.width).toBeLessThan((short?.width ?? 0) - 1);
		expect(long?.over).toBeLessThanOrEqual(0);
	});

	test(`${tag}: a word wider than the card breaks and leaves room for the value`, async ({ page }) => {
		await openPage(page, 'table-headers', { theme: 'code', width: 320, height: 900 });
		const [line] = await lines(page, tag, 'Donaudampfschifffahrtsgesellschaftskapitaensmuetze', [LONG], 'anywhere');
		expect(line?.width).toBeLessThanOrEqual((line?.cell ?? 0) * 0.75);
		expect(line?.over).toBeLessThanOrEqual(0);
	});
}
