/**
 * The season state of a page (#184), node side: off until setSeason, the choices, the art source (folder or
 * function), the visitor's decorations switch and its persistence, the shared store on globalThis, and cssUrl.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	createSeasonStore,
	cssUrl,
	getSeason,
	resetSeason,
	seasonArtUrl,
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
		expect(store.state).toEqual({ choice: 'off', day: undefined, base: undefined, decorations: true, persist: undefined });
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

	it('quotes a URL for CSS so it can never end the value', () => {
		expect(cssUrl('/a/b.svg')).toBe('url("/a/b.svg")');
		expect(cssUrl('/a") ; background:red; ("')).toBe('url("/a\\22 ) ; background:red; (\\22 ")');
		expect(cssUrl('a\\b\nc')).toBe('url("a\\5c b\\a c")');
	});
});
