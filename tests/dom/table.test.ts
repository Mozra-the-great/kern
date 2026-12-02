/**
 * Table: caption as accessible name (visible or visually hidden), column alignment and mono cells, sortable
 * headers (button, `aria-sort` none / ascending / descending, numeric and string order, missing values), the
 * custom `cell` snippet, the empty row (default and own text), the stacked layout switch, and the column flags `rowHeader`
 * (`th scope=row`, #198), `labelHidden` (#199) and `span` (`colspan`, #200).
 */
import { render, screen, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Table, { type Column } from '../../src/lib/components/Table.svelte';
import { de } from '../../src/lib/components/strings-de.js';
import { resetStrings, setStrings } from '../../src/lib/components/strings.js';
import { triggerResize } from './env.js';
import { flush, mapSnippet, scrollBox } from './helpers.js';

/** The element a selector finds, or a failure that names the selector. */
function find(root: ParentNode, selector: string): HTMLElement {
	const el = root.querySelector<HTMLElement>(selector);
	if (el === null) throw new Error(`nothing matches ${selector}`);
	return el;
}

interface Row extends Record<string, unknown> {
	name: string | undefined;
	size: number;
	tag?: string | null | undefined;
}

const columns: Column<Row>[] = [
	{ key: 'name', label: 'Name', sortable: true },
	{ key: 'size', label: 'Size', align: 'end', mono: true, sortable: true },
	{ key: 'tag', label: 'Tag', align: 'center' }
];
const rows: Row[] = [
	{ name: 'file10', size: 30, tag: 'b' },
	{ name: 'file2', size: 5, tag: null },
	{ name: undefined, size: 12 }
];

function column(index: number): string[] {
	return screen
		.getAllByRole('row')
		.slice(1)
		.map((row) => within(row).getAllByRole('cell')[index]?.textContent.trim() ?? '');
}

describe('Table', () => {
	it('is named by its caption and renders headers, cells and alignment', () => {
		render(Table<Row>, { columns, rows, caption: 'Files', class: 'mine' });
		const table = screen.getByRole('table', { name: 'Files' });
		expect(table.querySelector('caption')?.classList.contains('sr')).toBe(false);
		expect(document.querySelector('.k-table')?.classList.contains('mine')).toBe(true);
		expect(document.querySelector('.k-table')?.classList.contains('stack')).toBe(true);
		expect(document.querySelector('.k-table')?.classList.contains('sortable')).toBe(true);
		const headers = screen.getAllByRole('columnheader');
		expect(headers.map((h) => h.getAttribute('data-align'))).toEqual(['start', 'end', 'center']);
		expect(headers.map((h) => h.getAttribute('aria-sort'))).toEqual(['none', 'none', null]);
		expect(within(headers[2] as HTMLElement).queryByRole('button')).toBeNull();
		expect(column(0)).toEqual(['file10', 'file2', '']);
		expect(column(2)).toEqual(['b', '', '']);
		const size = screen.getAllByRole('cell')[1] as HTMLElement;
		expect(size.classList.contains('mono')).toBe(true);
		expect(size.dataset['label']).toBe('Size');
		expect(size.dataset['align']).toBe('end');
	});

	it('hides the caption visually, turns stacking off and has no sortable class without sortable columns', () => {
		render(Table<Row>, {
			columns: [{ key: 'name', label: 'Name' }],
			rows,
			caption: 'Files',
			captionHidden: true,
			stack: false
		});
		expect(screen.getByRole('table', { name: 'Files' }).querySelector('caption')?.classList.contains('sr')).toBe(true);
		const root = document.querySelector('.k-table');
		expect(root?.classList.contains('stack')).toBe(false);
		expect(root?.classList.contains('sortable')).toBe(false);
		expect(screen.getByRole('columnheader').getAttribute('data-align')).toBe('start');
	});

	it('without a caption renders none', () => {
		render(Table<Row>, { columns, rows });
		expect(document.querySelector('caption')).toBeNull();
	});

	it('sorts numbers and strings, toggles the direction and moves between columns', async () => {
		const user = userEvent.setup();
		render(Table<Row>, { columns, rows, caption: 'Files' });
		const sizeButton = screen.getByRole('button', { name: 'Size' });
		const nameButton = screen.getByRole('button', { name: 'Name' });
		const [nameHeader, sizeHeader] = screen.getAllByRole('columnheader') as [HTMLElement, HTMLElement];

		await user.click(sizeButton);
		expect(sizeHeader.getAttribute('aria-sort')).toBe('ascending');
		expect(nameHeader.getAttribute('aria-sort')).toBe('none');
		expect(column(1)).toEqual(['5', '12', '30']);
		expect(sizeButton.querySelector('svg')?.classList.contains('active')).toBe(true);
		expect(sizeButton.querySelector('svg')?.classList.contains('desc')).toBe(false);

		await user.click(sizeButton);
		expect(sizeHeader.getAttribute('aria-sort')).toBe('descending');
		expect(column(1)).toEqual(['30', '12', '5']);
		expect(sizeButton.querySelector('svg')?.classList.contains('desc')).toBe(true);

		await user.click(sizeButton);
		expect(sizeHeader.getAttribute('aria-sort')).toBe('ascending');

		// A new column starts ascending again; strings sort numerically and a missing value sorts first.
		await user.click(nameButton);
		expect(nameHeader.getAttribute('aria-sort')).toBe('ascending');
		expect(sizeHeader.getAttribute('aria-sort')).toBe('none');
		expect(column(0)).toEqual(['', 'file2', 'file10']);
		await user.click(nameButton);
		expect(column(0)).toEqual(['file10', 'file2', '']);
	});

	it('sorts mixed types by their string form', async () => {
		const user = userEvent.setup();
		const mixed: Row[] = [
			{ name: 'b', size: 2, tag: 'x' },
			{ name: 'a', size: 1, tag: undefined },
			{ name: 'c', size: 3, tag: 'a' },
			{ name: 'd', size: 4, tag: null }
		];
		render(Table<Row>, {
			columns: [{ key: 'tag', label: 'Tag', sortable: true }],
			rows: mixed
		});
		await user.click(screen.getByRole('button', { name: 'Tag' }));
		expect(column(0)).toEqual(['', '', 'a', 'x']);
	});

	it('renders cells through the cell snippet', () => {
		render(Table<Row>, {
			columns,
			rows: [{ name: 'a', size: 1, tag: 't' }],
			cell: mapSnippet<{ row: Row; column: Column<Row>; value: unknown }>(({ column: c, value }) => `${c.key}=${String(value)}`)
		});
		expect(column(0)).toEqual(['name=a']);
		expect(column(1)).toEqual(['size=1']);
	});

	it('shows the empty row with the default and with its own text', () => {
		const { unmount } = render(Table<Row>, { columns, rows: [] });
		const cell = screen.getByRole('cell');
		expect(cell.textContent.trim()).toBe('No entries');
		expect(cell.getAttribute('colspan')).toBe('3');
		unmount();
		render(Table<Row>, { columns, rows: [], empty: 'Nothing here' });
		expect(screen.getByRole('cell').textContent.trim()).toBe('Nothing here');
	});
});

describe('Table: a wrapper that scrolls without tabbable content (#137)', () => {
	const plain: Column<Row>[] = [
		{ key: 'name', label: 'Name' },
		{ key: 'size', label: 'Size', align: 'end' }
	];
	const wrapper = (): HTMLElement => find(document, '.k-table');
	/** The wrapper is 400px wide and its table 900px. */
	async function overflow(): Promise<void> {
		scrollBox(wrapper(), { clientWidth: 400, scrollWidth: 900 });
		triggerResize(wrapper());
		await flush();
	}

	afterEach(() => {
		resetStrings();
	});

	it('is a tab stop with role region, named by the caption, while it scrolls sideways', async () => {
		render(Table<Row>, { columns: plain, rows, caption: 'Files', stack: false });
		expect(wrapper().hasAttribute('tabindex')).toBe(false);
		expect(wrapper().hasAttribute('role')).toBe(false);
		await overflow();
		await vi.waitFor(() => expect(wrapper().getAttribute('tabindex')).toBe('0'));
		const region = screen.getByRole('region', { name: 'Files' });
		expect(region).toBe(wrapper());
		expect(region.getAttribute('aria-labelledby')).toBe(find(document, 'caption').id);
		expect(region.hasAttribute('aria-label')).toBe(false);
		region.focus();
		expect(document.activeElement).toBe(region);
	});

	it('is named by a visually hidden caption too', async () => {
		render(Table<Row>, { columns: plain, rows, caption: 'Files', captionHidden: true });
		await overflow();
		await vi.waitFor(() => expect(screen.getByRole('region', { name: 'Files' })).toBe(wrapper()));
	});

	it('is named by the catalogue text without a caption, in English and German', async () => {
		const { unmount } = render(Table<Row>, { columns: plain, rows });
		await overflow();
		await vi.waitFor(() => expect(screen.getByRole('region', { name: 'Scrollable table' })).toBe(wrapper()));
		expect(wrapper().hasAttribute('aria-labelledby')).toBe(false);
		unmount();
		setStrings(de);
		render(Table<Row>, { columns: plain, rows, caption: '' });
		await overflow();
		await vi.waitFor(() => expect(screen.getByRole('region', { name: 'Scrollbare Tabelle' })).toBe(wrapper()));
	});

	it('is no tab stop and no region while the table fits', async () => {
		render(Table<Row>, { columns: plain, rows, caption: 'Files', stack: false });
		scrollBox(wrapper(), { clientWidth: 400, scrollWidth: 400 });
		triggerResize(wrapper());
		await flush();
		expect(wrapper().hasAttribute('tabindex')).toBe(false);
		expect(screen.queryByRole('region')).toBeNull();
	});

	it('is no scroller where the content spills (stacked rows): no stop', async () => {
		render(Table<Row>, { columns: plain, rows, caption: 'Files' });
		scrollBox(wrapper(), { clientWidth: 400, scrollWidth: 900 });
		wrapper().style.overflow = 'visible';
		triggerResize(wrapper());
		await flush();
		expect(wrapper().hasAttribute('tabindex')).toBe(false);
		expect(screen.queryByRole('region')).toBeNull();
	});

	it('adds no stop next to a sortable header or a link in a cell', async () => {
		const { unmount } = render(Table<Row>, { columns, rows, caption: 'Files', stack: false });
		await overflow();
		expect(wrapper().hasAttribute('tabindex')).toBe(false);
		unmount();
		render(Table<Row>, {
			columns: plain,
			rows,
			caption: 'Files',
			stack: false,
			cell: createRawSnippet(() => ({ render: () => '<a href="#x">open</a>' }))
		});
		await overflow();
		expect(wrapper().hasAttribute('tabindex')).toBe(false);
		expect(screen.queryByRole('region')).toBeNull();
	});

	it('follows the content: sortable headers remove the stop, plain ones bring it back', async () => {
		const { rerender } = render(Table<Row>, { columns: plain, rows, caption: 'Files', stack: false });
		await overflow();
		await vi.waitFor(() => expect(wrapper().getAttribute('tabindex')).toBe('0'));
		await rerender({ columns });
		await vi.waitFor(() => expect(wrapper().hasAttribute('tabindex')).toBe(false));
		await rerender({ columns: plain });
		await vi.waitFor(() => expect(wrapper().getAttribute('tabindex')).toBe('0'));
	});

	it('keeps the focus when the table starts to fit while the stop has it: focusable, but not a stop', async () => {
		render(Table<Row>, { columns: plain, rows, caption: 'Files', stack: false });
		await overflow();
		await vi.waitFor(() => expect(wrapper().getAttribute('tabindex')).toBe('0'));
		wrapper().focus();
		scrollBox(wrapper(), { clientWidth: 400, scrollWidth: 400 });
		triggerResize(wrapper());
		await vi.waitFor(() => expect(wrapper().getAttribute('tabindex')).toBe('-1'));
		expect(document.activeElement).toBe(wrapper());
		expect(wrapper().hasAttribute('role')).toBe(false);
		wrapper().blur();
		await vi.waitFor(() => expect(wrapper().hasAttribute('tabindex')).toBe(false));
	});
});

describe('Table: row headers, hidden header labels and spanning cells (#198, #199, #200)', () => {
	interface Prop extends Record<string, unknown> {
		name: string;
		value: string;
		copy: string;
	}
	const props: Prop[] = [
		{ name: 'Host', value: 'example.org', copy: '' },
		{ name: 'Port', value: '443', copy: '' },
		{ name: 'Path', value: '/a', copy: '' }
	];
	const propColumns: Column<Prop>[] = [
		{ key: 'name', label: 'Property', rowHeader: true, sortable: true },
		{ key: 'value', label: 'Value', mono: true },
		{ key: 'copy', label: 'Copy', labelHidden: true }
	];

	it('renders the cells of a rowHeader column as th scope=row, found by the role rowheader', () => {
		render(Table<Prop>, { columns: propColumns, rows: props, caption: 'URL' });
		const headers = screen.getAllByRole('rowheader');
		expect(headers.map((h) => h.textContent.trim())).toEqual(['Host', 'Port', 'Path']);
		for (const h of headers) {
			expect(h.tagName).toBe('TH');
			expect(h.getAttribute('scope')).toBe('row');
			expect(h.dataset['label']).toBe('Property');
			expect(h.closest('tbody')).not.toBeNull();
		}
		// the other cells stay data cells, and every body row has its header first
		expect(screen.getAllByRole('cell')).toHaveLength(6);
		for (const row of screen.getAllByRole('row').slice(1)) expect(row.firstElementChild?.getAttribute('scope')).toBe('row');
		expect(screen.getAllByRole('columnheader')).toHaveLength(3);
	});

	it('sorts the row headers with their rows and renders them through the cell snippet', async () => {
		const user = userEvent.setup();
		const { unmount } = render(Table<Prop>, { columns: propColumns, rows: props });
		await user.click(screen.getByRole('button', { name: 'Property' }));
		expect(screen.getAllByRole('rowheader').map((h) => h.textContent.trim())).toEqual(['Host', 'Path', 'Port']);
		expect(screen.getAllByRole('row').map((r) => r.querySelector('td')?.textContent.trim())).toEqual([
			undefined,
			'example.org',
			'/a',
			'443'
		]);
		unmount();
		render(Table<Prop>, {
			columns: propColumns,
			rows: props,
			cell: mapSnippet<{ row: Prop; column: Column<Prop>; value: unknown }>(({ column: c, value }) => `${c.key}:${String(value)}`)
		});
		expect(screen.getAllByRole('rowheader').map((h) => h.textContent.trim())).toEqual(['name:Host', 'name:Port', 'name:Path']);
	});

	it('keeps the label of a labelHidden column for assistive technology only, and prints none in the stacked cells', () => {
		render(Table<Prop>, { columns: propColumns, rows: props, caption: 'URL' });
		const header = screen.getByRole('columnheader', { name: 'Copy' });
		expect(find(header, 'span.sr').textContent).toBe('Copy');
		expect(header.textContent.trim()).toBe('Copy');
		const copyCells = screen
			.getAllByRole('row')
			.slice(1)
			.map((r) => r.lastElementChild as HTMLElement);
		expect(copyCells.every((c) => c.classList.contains('nolabel'))).toBe(true);
		// the other columns keep their visible label and their stacked label
		expect(screen.getByRole('columnheader', { name: 'Value' }).querySelector('.sr')).toBeNull();
		expect(screen.getAllByRole('cell').filter((c) => c.classList.contains('nolabel'))).toHaveLength(3);
	});

	it('ignores labelHidden on a sortable column: the sort button keeps its visible text', () => {
		render(Table<Prop>, { columns: [{ key: 'name', label: 'Property', sortable: true, labelHidden: true }], rows: props });
		const button = screen.getByRole('button', { name: 'Property' });
		expect(button.querySelector('.sr')).toBeNull();
		expect(document.querySelector('tbody .nolabel')).toBeNull();
	});

	interface Mac extends Record<string, unknown> {
		input: string;
		normal?: string | undefined;
		type?: string | undefined;
		oui?: string | undefined;
		error?: string | undefined;
	}
	const macs: Mac[] = [
		{ input: 'aa:bb:cc:dd:ee:ff', normal: 'AA:BB:CC:DD:EE:FF', type: 'unicast', oui: 'AABBCC' },
		{ input: 'zz', error: 'Not a MAC address' }
	];
	const macColumns: Column<Mac>[] = [
		{ key: 'input', label: 'Input', rowHeader: true },
		{ key: 'normal', label: 'Normalised', span: (r) => (r.error ? Infinity : 1) },
		{ key: 'type', label: 'Type' },
		{ key: 'oui', label: 'OUI' }
	];
	// what a consumer writes: the spanning cell shows the reason, every other cell its value
	const errorCell = mapSnippet<{ row: Mac; column: Column<Mac>; value: unknown }>(({ row, column: c, value }) =>
		c.key === 'normal' && row.error !== undefined ? row.error : typeof value === 'string' ? value : ''
	);

	it('lets a cell span the remaining columns of its row and leaves the covered cells out', () => {
		render(Table<Mac>, { columns: macColumns, rows: macs, caption: 'MACs', cell: errorCell });
		const [, ok, bad] = screen.getAllByRole('row') as [HTMLElement, HTMLElement, HTMLElement];
		expect(within(ok).getAllByRole('cell')).toHaveLength(3);
		expect(ok.querySelector('[colspan]')).toBeNull();
		expect(ok.querySelector('.spans')).toBeNull();
		const cells = within(bad).getAllByRole('cell');
		expect(cells).toHaveLength(1);
		const spanning = cells[0] as HTMLElement;
		expect(spanning.getAttribute('colspan')).toBe('3');
		expect(spanning.classList.contains('spans')).toBe(true);
		expect(spanning.textContent.trim()).toBe('Not a MAC address');
		expect(within(bad).getByRole('rowheader').textContent.trim()).toBe('zz');
	});

	it('cuts a span at the end of the row and treats a span of one as a plain cell', () => {
		render(Table<Mac>, {
			columns: [
				{ key: 'input', label: 'Input', span: () => 1 },
				{ key: 'type', label: 'Type', span: () => 5 }
			],
			rows: macs
		});
		const cells = screen.getAllByRole('cell');
		expect(cells).toHaveLength(4);
		expect(cells.some((c) => c.hasAttribute('colspan') || c.classList.contains('spans'))).toBe(false);
	});
});
