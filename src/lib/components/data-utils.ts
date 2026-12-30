/** Replaces `{name}` placeholders in a text template. Unknown placeholders stay as they are. */
export function fill(template: string, vars: Record<string, string | number>): string {
	return template.replace(/\{(\w+)\}/g, (m, k: string) => (Object.hasOwn(vars, k) ? String(vars[k]) : m));
}

/**
 * Horizontal centre and top edge of `target`, relative to `wrap`. The centre is
 * clamped so a tooltip of `tipWidth` stays inside `wrap` (centred if it is wider).
 */
export function tipAnchor(wrap: HTMLElement, target: HTMLElement, tipWidth: number): { x: number; y: number } {
	const w = wrap.getBoundingClientRect();
	const t = target.getBoundingClientRect();
	const half = tipWidth / 2;
	const centre = t.left - w.left + t.width / 2;
	const x = tipWidth >= w.width ? w.width / 2 : Math.max(half, Math.min(w.width - half, centre));
	return { x, y: t.top - w.top };
}

/** Number formatter that never throws on a bad locale tag. */
export function numberFormat(locale: string | undefined, options?: Intl.NumberFormatOptions): Intl.NumberFormat {
	try {
		return new Intl.NumberFormat(locale, options);
	} catch {
		return new Intl.NumberFormat(undefined, options);
	}
}

/** Date formatter that never throws on a bad locale tag. */
export function dateFormat(locale: string | undefined, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
	try {
		return new Intl.DateTimeFormat(locale, options);
	} catch {
		return new Intl.DateTimeFormat(undefined, options);
	}
}

/**
 * `defaults` with every key of `overrides` whose value is not `undefined`. Unlike a spread, an
 * explicit `undefined` (allowed for optional fields) keeps the default instead of replacing it.
 */
export function withDefaults<T extends object>(defaults: T, overrides: { [K in keyof T]?: T[K] | undefined } | undefined): T {
	const out = { ...defaults };
	if (!overrides) return out;
	for (const key of Object.keys(overrides) as (keyof T)[]) {
		const value = overrides[key];
		if (value !== undefined) out[key] = value;
	}
	return out;
}

/**
 * The usable entries of a list of options: objects only, every value a string and there once (the first one wins). A
 * repeated value would otherwise throw in a keyed list and take the whole component with it.
 */
export function uniqueOptions<O extends { value: string }>(options: readonly O[] | null | undefined): O[] {
	const seen = new Map<string, O>();
	for (const o of Array.isArray(options) ? (options as readonly (O | null | undefined)[]) : []) {
		if (typeof o !== 'object' || o === null) continue;
		// From JSON or untyped code it may be a number.
		const value = String((o.value as string | number | null | undefined) ?? '');
		if (!seen.has(value)) seen.set(value, o.value === value ? o : { ...o, value });
	}
	return [...seen.values()];
}

/** Space-separated id list for `aria-describedby`, without empty or repeated ids; `undefined` when none is left. */
export function joinIds(...ids: readonly (string | null | undefined)[]): string | undefined {
	const present: string[] = [];
	for (const list of ids) for (const id of (list ?? '').split(/\s+/)) if (id !== '' && !present.includes(id)) present.push(id);
	return present.length ? present.join(' ') : undefined;
}

/** A column of a table row whose cell is rendered, and how many columns that cell covers (`colspan`). */
export interface RowCell<C> {
	column: C;
	span: number;
}

/**
 * The cells of one table row (#200): every column that no spanning cell before it covers, with the number of columns
 * its cell covers. A column's `span(row)` that is below 1 or not a number counts as 1; one that reaches past the last
 * column covers the rest of the row (`Infinity` = all the remaining columns). Without `span` every column is one cell.
 */
export function rowCells<R, C extends { span?: ((row: R) => number) | undefined }>(columns: readonly C[], row: R): RowCell<C>[] {
	const cells: RowCell<C>[] = [];
	for (let i = 0; i < columns.length;) {
		const column = columns[i];
		const wanted = column.span ? Math.floor(column.span(row)) : 1;
		const span = Math.min(columns.length - i, wanted >= 1 ? wanted : 1);
		cells.push({ column, span });
		i += span;
	}
	return cells;
}
