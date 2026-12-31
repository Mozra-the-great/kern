import { isSeasonChoice, isSeasonSet } from './season-sets.js';
import type { SeasonChoice, SeasonDay } from './seasons.js';

/*
 * The page's season state (#184), without anything a season brings: the shared store, how it is read, and the
 * visitor's decorations switch. ThemeToggle imports this module in every app, also in one that never calls
 * `setSeason` (#257), so it must not import the date rules, the art, the theme texts or a component
 * (types are fine); `npm run size` fails when one of them comes along. `setSeason` is in season.ts.
 */

/**
 * Where the season art is served: the URL of the `assets/code/` folder (as `base` of `Mascot`), or a function
 * that returns the URL of one file from its path under `assets/code/` without `.svg` (`seasonal/deco-snow`), for
 * a bundler that gives every file its own URL. `undefined` from the function leaves that piece out.
 */
export type SeasonArtSource = string | ((path: string) => string | undefined);

/**
 * Where the season badges of all four styles are served: the URL of the `assets/` folder (the one that holds `code/`,
 * `pop/`, `line/` and `flower/`), or a function that returns the URL of one file from its path under `assets/` without
 * `.svg` (`pop/seasonal/badge-easter`). `undefined` from the function leaves that style with the Code picture.
 */
export type SeasonBadgeSource = string | ((path: string) => string | undefined);

/** The season state of the page. */
export interface SeasonState {
	/** The consumer's choice; `off` until `setSeason` is called. */
	readonly choice: SeasonChoice;
	/** The active set (`undefined` when off, or on a day without a set). */
	readonly day: SeasonDay | undefined;
	/** Where the art is served, or `undefined`. */
	readonly base: SeasonArtSource | undefined;
	/** Where the badges of all four styles are served, or `undefined` (the season button then shows Code's in every theme). */
	readonly badges: SeasonBadgeSource | undefined;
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

const OFF: SeasonState = { choice: 'off', day: undefined, base: undefined, badges: undefined, decorations: true, persist: undefined };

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
export function readStored(key: string): boolean | undefined {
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

/** Back to off (nothing shows); the visitor's switch is kept. */
export function resetSeason(store: SeasonStore = sharedSeasonStore()): void {
	store.update({ choice: 'off', day: undefined, base: undefined, badges: undefined, persist: undefined });
}

/** The season state of the page (not reactive; Svelte components read `season()` from season.svelte.ts). */
export function getSeason(store: SeasonStore = sharedSeasonStore()): SeasonState {
	return normaliseSeasonState(store.state);
}

/** Only a URL string or a function is an art source; anything else (from untyped code) is ignored. */
export function artSource(value: unknown): SeasonArtSource | undefined {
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
		badges: artSource(s['badges']),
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
