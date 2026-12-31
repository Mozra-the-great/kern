/**
 * The season state of a page (#184), node side: off until setSeason, the choices, the art source (folder or
 * function), the visitor's decorations switch and its persistence, the shared store on globalThis, and cssUrl.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	createSeasonStore,
	cssUrl,
	getSeason,
	normaliseSeasonState,
	resetSeason,
	seasonArtUrl,
	seasonBadgeUrl,
	setSeason,
	setSeasonDecorations,
	sharedSeasonStore
} from '../../src/lib/components/season.js';

afterEach(() => {
	resetSeason();
	setSeasonDecorations(true);
	vi.unstubAllGlobals();
});

describe('setSeason', () => {
	it('is off until called', () => {
		const store = createSeasonStore();
		expect(store.state).toEqual({
			choice: 'off',
			day: undefined,
			base: undefined,
			badges: undefined,
			decorations: true,
			persist: undefined
		});
	});

	it('keeps where the badges of the styles are served until the next call or resetSeason', () => {
		const store = createSeasonStore();
		setSeason('easter', { base: '/assets/code', badges: '/assets' }, store);
		expect(store.state).toMatchObject({ base: '/assets/code', badges: '/assets' });
		setSeason('easter', { base: '/assets/code' }, store);
		expect(store.state.badges).toBeUndefined();
		const badges = (path: string): string => `/hashed/${path}`;
		setSeason('easter', { badges }, store);
		expect(store.state.badges).toBe(badges);
		resetSeason(store);
		expect(store.state.badges).toBeUndefined();
	});

	it('resolves auto by the given day and keeps a fixed set', () => {
		const store = createSeasonStore();
		expect(setSeason('auto', { date: '2026-12-14', base: '/art' }, store)).toEqual({ set: 'advent', candles: 3 });
		expect(store.state).toMatchObject({ choice: 'auto', day: { set: 'advent', candles: 3 }, base: '/art' });
		expect(setSeason('auto', { date: '2026-07-01' }, store)).toBeUndefined();
		expect(store.state.choice).toBe('auto');
		expect(setSeason('halloween', {}, store)).toEqual({ set: 'halloween', candles: 0 });
		expect(store.state.base).toBeUndefined();
	});

	it('reads today in the given time zone', () => {
		vi.useFakeTimers({ toFake: ['Date'] });
		vi.setSystemTime(new Date(Date.UTC(2026, 11, 5, 23, 30)));
		try {
			const store = createSeasonStore();
			expect(setSeason('auto', { timeZone: 'Europe/Berlin' }, store)?.set).toBe('stNicholas');
			expect(setSeason('auto', { timeZone: 'America/New_York' }, store)?.set).toBe('advent');
		} finally {
			vi.useRealTimers();
		}
	});

	it('treats anything that is not a choice as off', () => {
		const store = createSeasonStore();
		expect(setSeason('summer' as never, { date: '2026-12-24' }, store)).toBeUndefined();
		expect(store.state.choice).toBe('off');
		setSeason('christmas', { base: '' }, store);
		expect(store.state.base).toBeUndefined();
	});

	it('notifies subscribers and goes back to off with resetSeason, keeping the visitor switch', () => {
		const store = createSeasonStore();
		const seen: string[] = [];
		const stop = store.subscribe(() => seen.push(store.state.choice));
		setSeason('pride', {}, store);
		setSeasonDecorations(false, store);
		resetSeason(store);
		stop();
		setSeason('winter', {}, store);
		expect(seen).toEqual(['pride', 'pride', 'off']);
		expect(store.state.decorations).toBe(false);
		expect(store.revision).toBe(4);
	});

	it('keeps notifying when a subscriber throws', () => {
		const store = createSeasonStore();
		const report = vi.fn();
		vi.stubGlobal('reportError', report);
		store.subscribe(() => {
			throw new Error('boom');
		});
		const after = vi.fn();
		store.subscribe(after);
		setSeason('easter', {}, store);
		expect(report).toHaveBeenCalledOnce();
		expect(after).toHaveBeenCalledOnce();
	});
});

describe('the visitor switch', () => {
	function fakeStorage(initial: Record<string, string> = {}) {
		const data = new Map(Object.entries(initial));
		return {
			getItem: (k: string) => data.get(k) ?? null,
			setItem: (k: string, v: string) => void data.set(k, v),
			data
		};
	}

	it('hides and shows; only false hides', () => {
		const store = createSeasonStore();
		setSeasonDecorations(false, store);
		expect(store.state.decorations).toBe(false);
		setSeasonDecorations(null as never, store);
		expect(store.state.decorations).toBe(true);
		const revision = store.revision;
		setSeasonDecorations(true, store);
		expect(store.revision).toBe(revision); // no change, no notification
	});

	it('is read from and written to localStorage with a persist key', () => {
		const storage = fakeStorage({ k: 'off' });
		vi.stubGlobal('localStorage', storage);
		const store = createSeasonStore();
		setSeason('christmas', { persist: 'k' }, store);
		expect(store.state.decorations).toBe(false);
		setSeasonDecorations(true, store);
		expect(storage.data.get('k')).toBe('on');
		setSeason('christmas', {}, store);
		setSeasonDecorations(false, store);
		expect(storage.data.get('k')).toBe('on'); // no key any more: not written
	});

	it('ignores unknown stored values and blocked storage', () => {
		vi.stubGlobal('localStorage', fakeStorage({ k: 'maybe' }));
		const store = createSeasonStore();
		setSeason('christmas', { persist: 'k' }, store);
		expect(store.state.decorations).toBe(true);
		vi.stubGlobal('localStorage', {
			getItem: () => {
				throw new Error('blocked');
			},
			setItem: () => {
				throw new Error('blocked');
			}
		});
		setSeason('christmas', { persist: 'k' }, store);
		expect(() => setSeasonDecorations(false, store)).not.toThrow();
		expect(store.state.decorations).toBe(false);
	});
});

describe('a throwing subscriber without reportError', () => {
	it('is logged with console.error', () => {
		vi.stubGlobal('reportError', undefined);
		const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
		const store = createSeasonStore();
		store.subscribe(() => {
			throw new Error('boom');
		});
		setSeason('easter', {}, store);
		expect(log).toHaveBeenCalledOnce();
		log.mockRestore();
	});
});

describe('a foreign value on the global key', () => {
	const key = Symbol.for('kern.season');
	const g = globalThis as Record<symbol, unknown>;

	it.each([
		['a string', 'taken'],
		['another shape', { version: 2 }],
		['null', null]
	])('(%s) is left alone; the copy keeps its own store', async (_, foreign) => {
		const before = g[key];
		g[key] = foreign;
		try {
			vi.resetModules();
			const fresh = await import('../../src/lib/components/season.js');
			const store = fresh.sharedSeasonStore();
			expect(store).not.toBe(foreign);
			expect(g[key]).toBe(foreign);
			expect(fresh.sharedSeasonStore()).toBe(store);
		} finally {
			g[key] = before;
			vi.resetModules();
		}
	});

	it('an existing kern store is shared by a second copy', async () => {
		const first = sharedSeasonStore();
		vi.resetModules();
		const fresh = await import('../../src/lib/components/season.js');
		expect(fresh.sharedSeasonStore()).toBe(first);
		vi.resetModules();
	});
});

describe('the shared store', () => {
	it('lives on globalThis and is what the functions use by default', () => {
		const key = Symbol.for('kern.season');
		expect((globalThis as Record<symbol, unknown>)[key]).toBe(sharedSeasonStore());
		setSeason('valentine', { date: '2026-02-14' });
		expect(getSeason().day).toEqual({ set: 'valentine', candles: 0 });
	});
});

describe('art URLs', () => {
	it('takes a folder or a function', () => {
		expect(seasonArtUrl('/art/code', 'seasonal/deco-snow')).toBe('/art/code/seasonal/deco-snow.svg');
		expect(seasonArtUrl('/art/code/', 'seasonal/deco-snow')).toBe('/art/code/seasonal/deco-snow.svg');
		expect(seasonArtUrl((path) => `/hashed/${path.replace('/', '-')}.123.svg`, 'seasonal/deco-snow')).toBe(
			'/hashed/seasonal-deco-snow.123.svg'
		);
		expect(seasonArtUrl(() => undefined, 'seasonal/deco-snow')).toBeUndefined();
		expect(seasonArtUrl(() => '', 'seasonal/deco-snow')).toBeUndefined();
		expect(seasonArtUrl(undefined, 'seasonal/deco-snow')).toBeUndefined();
		expect(seasonArtUrl('', 'seasonal/deco-snow')).toBeUndefined();
	});

	it('finds a badge under the assets folder or asks the function', () => {
		expect(seasonBadgeUrl('/assets', 'pop/seasonal/badge-easter')).toBe('/assets/pop/seasonal/badge-easter.svg');
		expect(seasonBadgeUrl('/assets/', 'line/seasonal/badge-advent-1')).toBe('/assets/line/seasonal/badge-advent-1.svg');
		expect(seasonBadgeUrl((path) => `/hashed/${path}.123.svg`, 'flower/seasonal/badge-pride')).toBe(
			'/hashed/flower/seasonal/badge-pride.123.svg'
		);
		expect(seasonBadgeUrl(() => undefined, 'pop/seasonal/badge-easter')).toBeUndefined();
		expect(seasonBadgeUrl(() => '', 'pop/seasonal/badge-easter')).toBeUndefined();
		expect(seasonBadgeUrl(undefined, 'pop/seasonal/badge-easter')).toBeUndefined();
		expect(seasonBadgeUrl('', 'pop/seasonal/badge-easter')).toBeUndefined();
	});

	it('quotes a URL for CSS so it can never end the value', () => {
		expect(cssUrl('/a/b.svg')).toBe('url("/a/b.svg")');
		expect(cssUrl('/a") ; background:red; ("')).toBe('url("/a\\22 ) ; background:red; (\\22 ")');
		expect(cssUrl('a\\b\nc')).toBe('url("a\\5c b\\a c")');
	});
});

describe('hardening against untyped input and foreign stores', () => {
	it('ignores a base or badges that are neither a string nor a function', () => {
		const store = createSeasonStore();
		for (const source of [42, {}, [], true, null]) {
			setSeason('christmas', { base: source as never, badges: source as never }, store);
			expect(store.state.base, String(source)).toBeUndefined();
			expect(store.state.badges, String(source)).toBeUndefined();
		}
		const fn = (path: string): string => `/x/${path}.svg`;
		setSeason('christmas', { base: fn }, store);
		expect(store.state.base).toBe(fn);
	});

	it('takes null or a non-object as options', () => {
		const store = createSeasonStore();
		expect(() => setSeason('christmas', null, store)).not.toThrow();
		expect(store.state).toMatchObject({ choice: 'christmas', base: undefined, persist: undefined });
		expect(() => setSeason('pride', 'nope' as never, store)).not.toThrow();
		expect(store.state.choice).toBe('pride');
		setSeason('pride', { persist: 5 as never }, store);
		expect(store.state.persist).toBeUndefined();
	});

	it('leaves out a piece whose art source throws instead of failing', () => {
		const boom = (): string => {
			throw new Error('boom');
		};
		expect(seasonArtUrl(boom, 'seasonal/deco-snow')).toBeUndefined();
		expect(seasonArtUrl(42 as never, 'seasonal/deco-snow')).toBeUndefined();
	});

	it('normalises a state written by another copy: unknown sets, prototype keys, odd decorations', () => {
		for (const set of ['__proto__', 'constructor', 'toString', 'summer', 7]) {
			expect(normaliseSeasonState({ choice: 'auto', day: { set, candles: 0 } }).day, String(set)).toBeUndefined();
		}
		expect(normaliseSeasonState({ day: { set: 'advent', candles: 'x' } }).day).toEqual({ set: 'advent', candles: 0 });
		expect(normaliseSeasonState({ decorations: 0 }).decorations).toBe(true);
		expect(normaliseSeasonState({ decorations: false }).decorations).toBe(false);
		expect(normaliseSeasonState({ choice: 'nope', base: 3, persist: {} })).toEqual({
			choice: 'off',
			day: undefined,
			base: undefined,
			badges: undefined,
			decorations: true,
			persist: undefined
		});
		// a state from an older copy of kern on the page has no `badges`
		expect(normaliseSeasonState({ choice: 'auto', base: '/art' })).toMatchObject({ base: '/art', badges: undefined });
		expect(normaliseSeasonState({ badges: '/assets' }).badges).toBe('/assets');
		expect(normaliseSeasonState(null).choice).toBe('off');
		const store = createSeasonStore();
		store.update({ day: { set: '__proto__' as never, candles: 0 }, decorations: 'no' as never });
		expect(getSeason(store)).toMatchObject({ day: undefined, decorations: true });
	});
});
