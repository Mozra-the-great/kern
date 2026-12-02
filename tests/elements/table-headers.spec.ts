/**
 * `<k-table>` / `<k-data-table>` column flags (#198, #199, #200) on tests/elements/pages/table-headers.html:
 * - `rowHeader`: the cells are `th scope=row`, in the browser's accessibility tree as row headers, on a desktop and in
 *   the stacked cards (320 px, where the rows are `display: block`), and the title line of a card;
 * - `labelHidden`: the column header keeps its name but is not painted, and the stacked cells print no label;
 * - `span`: a cell over the remaining columns, one line without a label in the stacked cards.
 * axe in the eight theme variants, desktop and stacked, before and after sorting (the table rules count whatever axe rates
 * them, `empty-table-header` is only "minor"); sorting by keyboard; forced colours.
 */
import { expect, test, type Page } from '@playwright/test';
import { axeViolations } from './axe.js';
import { openPage, THEMES } from './a11y-shared.js';

const PAGE = 'table-headers';
/** axe's table rules, reported whatever their impact. */
const TABLE_RULES = [
	'empty-table-header',
	'th-has-data-cells',
	'td-headers-attr',
	'td-has-header',
	'scope-attr-valid',
	'table-duplicate-name'
];
const WIDTHS = { desktop: 1024, stacked: 320 } as const;

async function open(page: Page, theme: string, width: number): Promise<void> {
	await openPage(page, PAGE, { theme, width, height: 900 });
	// the columns of #macs and #dt are set by a module script
	await expect(page.locator('#macs').getByRole('rowheader')).toHaveCount(3);
	await expect(page.locator('#dt').getByRole('rowheader')).toHaveCount(3);
}

/** Names of the nodes of a role in the browser's own accessibility tree (CDP), so a CSS `display` that drops table semantics shows. */
async function treeNames(page: Page, role: 'rowheader' | 'columnheader' | 'table'): Promise<string[]> {
	const cdp = await page.context().newCDPSession(page);
	const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as {
		nodes: { ignored?: boolean; role?: { value?: string }; name?: { value?: string } }[];
	};
	await cdp.detach();
	return nodes.filter((n) => !n.ignored && n.role?.value === role).map((n) => (n.name?.value ?? '').trim());
}

for (const [layout, width] of Object.entries(WIDTHS)) {
	for (const theme of THEMES) {
		test(`axe: ${layout} in ${theme}, unsorted and sorted`, async ({ page }) => {
			await open(page, theme, width);
			expect(await axeViolations(page, { also: TABLE_RULES })).toEqual([]);
			await page.locator('#props').getByRole('button', { name: 'Property' }).click();
			await page.locator('#dt').getByRole('button', { name: 'Normalised' }).click();
			await expect(page.locator('#dt [aria-sort=ascending]')).toHaveCount(1);
			expect(await axeViolations(page, { also: TABLE_RULES })).toEqual([]);
			expect(await page.evaluate(() => (window as unknown as { errors: string[] }).errors)).toEqual([]);
		});
	}

	test(`${layout}: tables keep their name and row headers in the accessibility tree, the hidden label names its column`, async ({
		page,
		browserName
	}) => {
		test.skip(browserName !== 'chromium', 'reads the accessibility tree over CDP');
		await open(page, 'code', width);
		expect(await treeNames(page, 'table')).toEqual(['URL parts', 'MAC addresses', 'Lines']);
		expect(await treeNames(page, 'rowheader')).toEqual([
			'Host',
			'Port',
			'Path',
			'00:1a:2b:3c:4d:5e',
			'zz:zz',
			'01-00-5e-00-00-fb',
			'b-line',
			'a-line',
			'c-line'
		]);
		// the name as the browser computes it (with the text-transform of Code's column labels)
		const names = (await treeNames(page, 'columnheader')).map((n) => n.toLowerCase());
		expect(names).toContain('copy');
		// a stacked data table keeps only its sort and select-all headers (the others are `display: none` there)
		if (layout === 'desktop') expect(names).toContain('mark');
		await expect(page.locator('#props').getByRole('rowheader', { name: 'Host' })).toHaveAttribute('scope', 'row');
	});
}

test('desktop: the hidden label is not painted, a row header has the cell box and the heading weight', async ({ page }) => {
	await open(page, 'code', WIDTHS.desktop);
	const hidden = page.locator('#props thead th .sr');
	await expect(hidden).toHaveText('Copy');
	const box = await hidden.boundingBox();
	expect(box?.width ?? 0).toBeLessThanOrEqual(1);
	expect(box?.height ?? 0).toBeLessThanOrEqual(1);
	const look = await page
		.locator('#props tbody th')
		.first()
		.evaluate((th) => {
			const td = th.nextElementSibling as HTMLElement;
			const a = getComputedStyle(th);
			const b = getComputedStyle(td);
			return {
				padding: a.padding === b.padding,
				border: a.borderBottom === b.borderBottom,
				transform: a.textTransform,
				weight: Number(a.fontWeight),
				align: a.textAlign
			};
		});
	expect(look.padding).toBe(true);
	expect(look.border).toBe(true);
	expect(look.transform).toBe('none');
	expect(look.weight).toBeGreaterThanOrEqual(500);
	expect(look.align).toBe('left');
	// the spanning cell covers the three columns after the row header
	const spanning = page.locator('#macs tbody tr').nth(1).locator('td');
	await expect(spanning).toHaveCount(1);
	await expect(spanning).toHaveAttribute('colspan', '3');
	const [rowBox, cellBox, headBox] = await Promise.all([
		page.locator('#macs tbody tr').nth(1).boundingBox(),
		spanning.boundingBox(),
		page.locator('#macs tbody tr').nth(1).locator('th').boundingBox()
	]);
	expect(Math.round((cellBox?.width ?? 0) + (headBox?.width ?? 0))).toBe(Math.round(rowBox?.width ?? -1));
});

test('stacked: the row header is the title line of the card, label-less lines print no label', async ({ page }) => {
	await open(page, 'flower', WIDTHS.stacked);
	const facts = await page.evaluate(() => {
		const root = (id: string) => (document.querySelector(id) as HTMLElement).shadowRoot as ShadowRoot;
		const before = (el: Element) => getComputedStyle(el, '::before').content;
		const props = root('#props');
		const macs = root('#macs');
		const dt = root('#dt');
		const card = props.querySelector('tbody tr') as HTMLElement;
		const th = card.querySelector('th') as HTMLElement;
		const spanning = macs.querySelectorAll('tbody tr')[1]?.querySelector('td') as HTMLElement;
		return {
			titleFirst: card.firstElementChild === th && th.getBoundingClientRect().top - card.getBoundingClientRect().top < 4,
			titleFull: Math.abs(th.getBoundingClientRect().width - card.getBoundingClientRect().width) < 4,
			titleLabel: before(th),
			copyLabel: before(card.lastElementChild as Element),
			valueLabel: before(th.nextElementSibling as Element),
			spanLabel: before(spanning),
			spanFull:
				Math.abs(spanning.getBoundingClientRect().width - (spanning.parentElement as HTMLElement).getBoundingClientRect().width) < 4,
			dtMark: before(dt.querySelector('tbody tr td:last-child') as Element),
			overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
		};
	});
	expect(facts.titleFirst).toBe(true);
	expect(facts.titleFull).toBe(true);
	expect(facts.titleLabel).toBe('none');
	expect(facts.copyLabel).toBe('none');
	expect(facts.valueLabel).not.toBe('none');
	expect(facts.spanLabel).toBe('none');
	expect(facts.spanFull).toBe(true);
	expect(facts.dtMark).toBe('none');
	expect(facts.overflow).toBeLessThanOrEqual(0);
});

test('keyboard: the stacked sort buttons reorder the row headers', async ({ page }) => {
	await open(page, 'code', WIDTHS.stacked);
	const sort = page.locator('#dt').getByRole('button', { name: 'Input' });
	await sort.focus();
	await page.keyboard.press('Enter');
	await expect(page.locator('#dt').getByRole('rowheader')).toHaveText(['a-line', 'b-line', 'c-line']);
	await page.keyboard.press('Space');
	await expect(page.locator('#dt').getByRole('rowheader')).toHaveText(['c-line', 'b-line', 'a-line']);
	// the spanning cell moves with its row
	await expect(page.locator('#dt tbody tr').nth(2).locator('td[colspan="2"]')).toHaveText('Not valid');
});

test('forced colours: row headers and spanning cells take the system colours of the cells', async ({ page }) => {
	await page.emulateMedia({ forcedColors: 'active' });
	await open(page, 'pop', WIDTHS.desktop);
	const colours = await page.evaluate(() => {
		const root = (document.querySelector('#macs') as HTMLElement).shadowRoot as ShadowRoot;
		const rows = root.querySelectorAll('tbody tr');
		const c = (el: Element | null | undefined) => (el ? getComputedStyle(el).color : '');
		return { th: c(rows[0]?.querySelector('th')), td: c(rows[0]?.querySelector('td')), span: c(rows[1]?.querySelector('td')) };
	});
	expect(colours.th).toBe(colours.td);
	expect(colours.span).toBe(colours.td);
	expect(await axeViolations(page, { also: TABLE_RULES })).toEqual([]);
});
