import { artUrl } from './mascots.js';
import { isSeasonChoice, isSeasonSet, resolveSeason, type CalendarDate, type SeasonChoice, type SeasonDay } from './seasons.js';
import type { CodeArt } from './code-art.js';

/*
 * The page's season state (#184): which set is active, where the art is served, and whether the visitor
 * switched the decorations off. Off until the consumer calls `setSeason`: no component shows any season art
 * before that. Like the strings and the toast queue, the state lives on a well-known global
 * (`globalThis[Symbol.for('kern.season')]`), so the Svelte package and the custom-elements bundle on one page
 * share it. Nothing here touches `window` or `document`; `localStorage` is read only for a `persist` key.
 */

/**
 * Where the season art is served: the URL of the `assets/code/` folder (as `base` of `Mascot`), or a function
 * that returns the URL of one file from its path under `assets/code/` without `.svg` (`seasonal/deco-snow`), for
 * a bundler that gives every file its own URL. `undefined` from the function leaves that piece out.
 */
export type SeasonArtSource = string | ((path: string) => string | undefined);

/** What `setSeason` takes besides the choice. */
export interface SeasonOptions {
	/** Where the art is served (`SeasonArtSource`); without it nothing is drawn (the theme button still shows). */
	base?: SeasonArtSource | undefined;
	/** The day to show (default: today). A `Date`, a `YYYY-MM-DD` string or a `CalendarDate`. */
	date?: Date | string | CalendarDate | undefined;
	/** IANA time zone in which "today" (or a `Date`) is read; default the device's zone. */
	timeZone?: string | undefined;
	/** `localStorage` key that remembers the visitor's decorations switch (`setSeasonDecorations`). */
	persist?: string | undefined;
}

/** The season state of the page. */
export interface SeasonState {
	/** The consumer's choice; `off` until `setSeason` is called. */
	readonly choice: SeasonChoice;
	/** The active set (`undefined` when off, or on a day without a set). */
	readonly day: SeasonDay | undefined;
	/** Where the art is served, or `undefined`. */
	readonly base: SeasonArtSource | undefined;
	/** `false` when the visitor switched the decorations off. The theme button stays; the art goes. */
	readonly decorations: boolean;
	/** The `persist` key in use, or `undefined`. */
	readonly persist: string | undefined;
}

/** The shared store. Version 1; a store of another shape (another kern copy) is left alone. */
export interface SeasonStore {
	readonly version: 1;
	readonly state: SeasonState;
	readonly revision: number;
	update(next: Partial<SeasonState>): void;
	subscribe(fn: () => void): () => void;
}

const OFF: SeasonState = { choice: 'off', day: undefined, base: undefined, decorations: true, persist: undefined };

/** A new, independent store (off), e.g. for tests. */
export function createSeasonStore(): SeasonStore {
	let state: SeasonState = OFF;
	let revision = 0;
	const listeners = new Set<() => void>();
	return {
		version: 1,
		get state() {
			return state;
		},
		get revision() {
			return revision;
		},
		update(next) {
			state = { ...state, ...next };
			revision++;
			for (const fn of [...listeners]) {
				try {
					fn();
				} catch (error) {
					if (typeof reportError === 'function') reportError(error);
					else console.error(error);
				}
			}
		},
		subscribe(fn) {
			listeners.add(fn);
			return () => listeners.delete(fn);
		}
	};
}

function isSeasonStore(value: unknown): value is SeasonStore {
	if (typeof value !== 'object' || value === null) return false;
	const v = value as Record<string, unknown>;
	return v['version'] === 1 && typeof v['update'] === 'function' && typeof v['subscribe'] === 'function' && typeof v['state'] === 'object';
}

const KEY = Symbol.for('kern.season');
let own: SeasonStore | undefined;

/** The page-wide store: the first kern copy puts it on `globalThis[Symbol.for('kern.season')]`, the others use it. */
export function sharedSeasonStore(): SeasonStore {
	if (own) return own;
	const g = globalThis as typeof globalThis & { [KEY]?: unknown };
	const existing = g[KEY];
	if (isSeasonStore(existing)) return (own = existing);
	own = createSeasonStore();
	if (existing === undefined) g[KEY] = own;
	return own;
}

/** The stored decorations switch: `true`/`false`, or `undefined` when nothing is stored or storage is blocked. */
function readStored(key: string): boolean | undefined {
	try {
		const value = localStorage.getItem(key);
		return value === 'on' ? true : value === 'off' ? false : undefined;
	} catch {
		return undefined;
	}
}

function writeStored(key: string, visible: boolean): void {
	try {
		localStorage.setItem(key, visible ? 'on' : 'off');
	} catch {
		/* private mode or blocked storage: the switch just is not remembered */
	}
}

/**
 * Turns the season sets on for the page: `auto` (the set of the day by the date rules), one set (fixed) or
 * `off`. Returns the active set, or `undefined` when nothing shows. Call it once at start (in the browser, or
 * with the same arguments for every request on the server); call it again to change the choice or the day
 * (a page open over midnight keeps its day until then). With `persist`, the visitor's decorations switch is
 * read from and written to `localStorage` under that key. Anything that is not a choice counts as `off`.
 */
export function setSeason(
	choice: SeasonChoice,
	options: SeasonOptions | null = {},
	store: SeasonStore = sharedSeasonStore()
): SeasonDay | undefined {
	// Plain-JS callers may pass null (or nothing that is an object) as options.
	const opts: SeasonOptions = typeof options === 'object' && options !== null ? options : {};
	const valid: SeasonChoice = isSeasonChoice(choice) ? choice : 'off';
	const day = valid === 'off' ? undefined : resolveSeason(valid, opts.date ?? new Date(), opts.timeZone);
	const persist = typeof opts.persist === 'string' && opts.persist !== '' ? opts.persist : undefined;
	const stored = persist === undefined ? undefined : readStored(persist);
	const base = artSource(opts.base);
	store.update({ choice: valid, day, base, persist, decorations: stored ?? store.state.decorations });
	return day;
}

/** Back to off (nothing shows); the visitor's switch is kept. */
export function resetSeason(store: SeasonStore = sharedSeasonStore()): void {
	store.update({ choice: 'off', day: undefined, base: undefined, persist: undefined });
}

/** The season state of the page (not reactive; Svelte components read `season()` from season.svelte.ts). */
export function getSeason(store: SeasonStore = sharedSeasonStore()): SeasonState {
	return normaliseSeasonState(store.state);
}

/** Only a URL string or a function is an art source; anything else (from untyped code) is ignored. */
function artSource(value: unknown): SeasonArtSource | undefined {
	if (typeof value === 'function') return value as SeasonArtSource;
	return typeof value === 'string' && value !== '' ? value : undefined;
}

/**
 * The state as this copy can use it, whatever wrote it (another kern copy shares the store): a `day` whose set is
 * not one of the 17 sets (`__proto__`, a renamed set) counts as none, only `decorations === false` hides, and a base
 * or a persist key of the wrong type is dropped.
 */
export function normaliseSeasonState(state: unknown): SeasonState {
	const s = typeof state === 'object' && state !== null ? (state as Record<string, unknown>) : {};
	const rawDay = s['day'];
	const day =
		typeof rawDay === 'object' && rawDay !== null && isSeasonSet((rawDay as Record<string, unknown>)['set'])
			? (rawDay as SeasonDay)
			: undefined;
	const candles = day !== undefined && Number.isFinite(day.candles) ? day.candles : 0;
	const persist = s['persist'];
	return {
		choice: isSeasonChoice(s['choice']) ? s['choice'] : 'off',
		day: day === undefined ? undefined : { set: day.set, candles },
		base: artSource(s['base']),
		decorations: s['decorations'] !== false,
		persist: typeof persist === 'string' && persist !== '' ? persist : undefined
	};
}

/**
 * The visitor's switch: `false` hides every decoration (particles, strips, corner, the mascots' accessories),
 * `true` shows them again. Written to `localStorage` when `setSeason` got a `persist` key. The theme button's
 * switch calls it; call it yourself for a switch of your own.
 */
export function setSeasonDecorations(visible: boolean, store: SeasonStore = sharedSeasonStore()): void {
	// eslint-disable-next-line @typescript-eslint/no-unnecessary-boolean-literal-compare -- plain-JS callers may pass null or a string: only `false` hides
	const on = visible !== false;
	const key = normaliseSeasonState(store.state).persist;
	if (key !== undefined) writeStored(key, on);
	if (store.state.decorations !== on) store.update({ decorations: on });
}

/** The URL of one piece of Code art from a `SeasonArtSource`, or `undefined` (no source, or the function has none). */
export function seasonArtUrl(source: SeasonArtSource | undefined, path: CodeArt): string | undefined {
	if (source === undefined) return undefined;
	if (typeof source === 'function') {
		// A throwing source must never break the rendering that asks for the URL: that piece is left out.
		let url: unknown;
		try {
			url = source(path);
		} catch {
			return undefined;
		}
		return typeof url === 'string' && url !== '' ? url : undefined;
	}
	return typeof source === 'string' && source !== '' ? artUrl(source, path) : undefined;
}

/**
 * A CSS `url()` for a URL string: quoted, with quotes, backslashes and line breaks escaped, so a URL from the
 * consumer can never end the value (used for the background tiles of the season art).
 */
export function cssUrl(url: string): string {
	return `url("${url.replace(/["\\\n\r\f]/g, (c) => `\\${c.charCodeAt(0).toString(16)} `)}")`;
}
