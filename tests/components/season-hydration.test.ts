/**
 * The season on the server and at hydration. ThemeToggle (#257): the season code reaches the toggle through `setSeason`, in the
 * same render: the server markup has the button, and a browser that called `setSeason` before hydrating takes that markup
 * over without a mismatch and without waiting for a chunk. The pictures (#283): hydration keeps the `src` of an image, so a browser
 * with another season than the server (switched off by the visitor, set only in the browser, a page rendered on another day) must
 * still end up with the right ones. The client side is a real Vite bundle run in jsdom.
 * This file does not import season.ts at the top: the first test needs a toggle whose slot is still empty.
 */
import { resolve } from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';
import { render } from 'svelte/server';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { build, type Rolldown } from 'vite';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { CODE_ART } from '../../src/lib/components/code-art.js';
import Mascot from '../../src/lib/components/Mascot.svelte';
import { resetSeason, setSeasonDecorations, sharedSeasonStore } from '../../src/lib/components/season-state.js';
import SeasonDecor from '../../src/lib/components/SeasonDecor.svelte';
import { SEASON_ART, type SeasonSet } from '../../src/lib/components/seasons.js';
import ThemeToggle from '../../src/lib/components/ThemeToggle.svelte';

const lib = resolve(import.meta.dirname, '../../src/lib/components').replaceAll('\\', '/');
const ENTRY = '\0hydrate-entry';
let client = '';

beforeAll(async () => {
	const built = (await build({
		configFile: false,
		logLevel: 'error',
		plugins: [
			svelte({ configFile: false, compilerOptions: { runes: true } }),
			{
				name: 'hydrate-entry',
				resolveId: (id) => (id.endsWith('hydrate-entry') ? ENTRY : null),
				load: (id) =>
					id === ENTRY
						? `import { hydrate, flushSync } from 'svelte';
import { setSeason, setSeasonDecorations } from '${lib}/season.ts';
import Mascot from '${lib}/Mascot.svelte';
import SeasonDecor from '${lib}/SeasonDecor.svelte';
import ThemeToggle from '${lib}/ThemeToggle.svelte';
const components = { Mascot, SeasonDecor, ThemeToggle };
window.start = (set, component = 'ThemeToggle', props = { value: 'code' }, decorations = true) => {
	if (set) setSeason(set, { base: '/art', date: '2026-12-14' });
	setSeasonDecorations(decorations);
	hydrate(components[component], { target: document.getElementById('app'), props });
	flushSync();
};
window.season = (set) => { setSeason(set, { base: '/art', date: '2026-12-14' }); flushSync(); };`
						: null
			}
		],
		build: { write: false, minify: false, lib: { entry: 'hydrate-entry', formats: ['iife'], name: 'app' } }
	})) as Rolldown.RolldownOutput[];
	client = built[0]?.output[0].code ?? '';
}, 60_000);

afterEach(() => {
	resetSeason();
	setSeasonDecorations(true);
});

interface Page {
	start(set?: string, component?: 'Mascot' | 'SeasonDecor' | 'ThemeToggle', props?: Record<string, unknown>, decorations?: boolean): void;
	season(set: string): void;
}

/** The server markup in a jsdom page with the client bundle loaded; `logs` collects everything the console got. */
function open(body: string): { page: Page; document: Document; logs: string[] } {
	const logs: string[] = [];
	const virtualConsole = new VirtualConsole();
	for (const level of ['warn', 'error', 'jsdomError'] as const) {
		virtualConsole.on(level, (...args: unknown[]) => logs.push(args.map(String).join(' ')));
	}
	const dom = new JSDOM(`<!doctype html><html data-theme="code"><body><div id="app">${body}</div></body></html>`, {
		url: 'https://kern.test/',
		runScripts: 'outside-only',
		pretendToBeVisual: true,
		virtualConsole
	});
	dom.window.eval(client);
	return { page: dom.window as unknown as Page, document: dom.window.document, logs };
}
const trigger = (root: ParentNode): Element | null => root.querySelector('.k-theme-season > .trigger');

describe('ThemeToggle on the server and in the browser', () => {
	it('renders a plain toggle for a season that another copy set on the server', () => {
		sharedSeasonStore().update({ choice: 'pride', day: { set: 'pride', candles: 0 } });
		const { body } = render(ThemeToggle, { props: { value: 'code' } });
		expect(body).toContain('aria-pressed');
		expect(body).toMatch(/k-theme-group[^"]*\bsolo\b/);
		expect(body).not.toContain('k-theme-season');
	});

	it('hydrates the season button of the server markup in place', async () => {
		const { setSeason } = await import('../../src/lib/components/season.js');
		setSeason('advent', { base: '/art', date: '2026-12-14' });
		const { body } = render(ThemeToggle, { props: { value: 'code' } });
		const { page, document, logs } = open(body);
		const before = trigger(document);
		expect(before?.getAttribute('aria-label')).toBe('Advent (season)');
		page.start('advent');
		expect(trigger(document)).toBe(before);
		expect(document.querySelectorAll('.k-theme-season')).toHaveLength(1);
		expect(logs).toEqual([]);
		(before as HTMLElement).click();
		await new Promise((done) => setTimeout(done, 20));
		expect(document.querySelectorAll('[role="dialog"] li')).toHaveLength(2);
	});

	it('hydrates without a season and shows the button in the same update once setSeason runs', () => {
		const { body } = render(ThemeToggle, { props: { value: 'code' } });
		const { page, document, logs } = open(body);
		const control = document.querySelector('button[aria-pressed]');
		page.start();
		expect(trigger(document)).toBeNull();
		page.season('pride');
		expect(trigger(document)?.getAttribute('aria-label')).toBe('Pride (season)');
		expect(document.querySelector('button[aria-pressed]')).toBe(control);
		expect(logs).toEqual([]);
	});
});

describe('the pictures of the season after hydration (#283)', () => {
	const src = (path: string): string => `/art/${path}.svg`;
	const pictures = (document: Document): (string | null)[] => [...document.querySelectorAll('img')].map((img) => img.getAttribute('src'));

	/** The page as the server renders it with `server` (nothing for undefined), then hydrated by a browser with another season. */
	async function hydrated(
		component: 'Mascot' | 'SeasonDecor' | 'ThemeToggle',
		props: Record<string, unknown>,
		server: SeasonSet | undefined,
		browser: SeasonSet | undefined,
		decorations = true
	): Promise<{ document: Document; before: (string | null)[]; page: Page }> {
		const { setSeason } = await import('../../src/lib/components/season.js');
		if (server !== undefined) setSeason(server, { base: '/art', date: '2026-12-14' });
		const { body } =
			component === 'Mascot'
				? render(Mascot, { props })
				: component === 'SeasonDecor'
					? render(SeasonDecor, { props })
					: render(ThemeToggle, { props });
		const { page, document, logs } = open(body);
		const before = pictures(document);
		page.start(browser, component, props, decorations);
		expect(logs).toEqual([]);
		return { document, before, page };
	}
	const stuffy = { name: 'stuffy', base: '/art', scale: 4 };
	/** Picture and box belong together: `src`, `data-outfit` and the size of the box and the image. */
	function look(document: Document): unknown {
		const box = document.querySelector<HTMLElement>('.k-mascot');
		const [img, ...more] = document.querySelectorAll('img');
		expect(more).toEqual([]);
		return {
			src: img?.getAttribute('src'),
			outfit: box?.dataset['outfit'],
			box: [box?.style.getPropertyValue('--cols'), box?.style.getPropertyValue('--rows')],
			img: [img?.getAttribute('width'), img?.getAttribute('height')]
		};
	}
	const wearing = (set: SeasonSet | undefined): unknown => {
		const path = set === undefined ? 'mascots/axo' : SEASON_ART[set].outfit;
		const { cols, rows } = CODE_ART[path];
		return {
			src: src(path),
			outfit: set === undefined ? undefined : path,
			box: [String(cols), String(rows)],
			img: [String(cols * 4), String(rows * 4)]
		};
	};

	it('Stuffy is plain for a visitor who has switched the decorations off', async () => {
		const { document, before } = await hydrated('Mascot', stuffy, 'christmas', 'christmas', false);
		expect(before).toEqual([src(SEASON_ART.christmas.outfit)]);
		expect(look(document)).toEqual(wearing(undefined));
	});

	it('Stuffy puts his costume on when only the browser sets the season, and takes it off when only the server did', async () => {
		const late = await hydrated('Mascot', stuffy, undefined, 'christmas');
		expect(late.before).toEqual([src('mascots/axo')]);
		expect(look(late.document)).toEqual(wearing('christmas'));
		expect(look((await hydrated('Mascot', stuffy, 'christmas', undefined)).document)).toEqual(wearing(undefined));
	});

	it('Stuffy wears the costume of the day on a page that was rendered on another one, and follows every later change', async () => {
		const { document, before, page } = await hydrated('Mascot', stuffy, 'advent', 'christmas');
		expect(before).toEqual([src(SEASON_ART.advent.outfit)]);
		expect(look(document)).toEqual(wearing('christmas'));
		page.season('advent'); // back to the picture of the server
		expect(look(document)).toEqual(wearing('advent'));
	});

	it('hats, the corner piece and the badge of the season button are those of the day, too', async () => {
		const hat = await hydrated('Mascot', { name: 'mochi', base: '/art' }, 'halloween', 'christmas');
		expect(hat.before).toEqual([src('mascots/mascot-cat'), src(SEASON_ART.halloween.accessory.art)]);
		expect(pictures(hat.document)).toEqual([src('mascots/mascot-cat'), src(SEASON_ART.christmas.accessory.art)]);
		const corner = await hydrated('SeasonDecor', {}, 'earthDay', 'europeDay');
		expect(corner.before).toEqual([src(SEASON_ART.earthDay.corner?.art ?? '')]);
		expect(pictures(corner.document)).toEqual([src(SEASON_ART.europeDay.corner?.art ?? '')]);
		const button = await hydrated('ThemeToggle', { value: 'code' }, 'pride', 'easter');
		expect(button.before).toEqual([src(SEASON_ART.pride.icon)]);
		expect(pictures(button.document)).toEqual([src(SEASON_ART.easter.icon)]);
	});

	it('takes over the image of the server when nothing has changed', async () => {
		const { setSeason } = await import('../../src/lib/components/season.js');
		setSeason('christmas', { base: '/art', date: '2026-12-14' });
		const { page, document } = open(render(Mascot, { props: stuffy }).body);
		const image = document.querySelector('img');
		page.start('christmas', 'Mascot', stuffy);
		expect(document.querySelector('img')).toBe(image);
		expect(look(document)).toEqual(wearing('christmas'));
	});
});
