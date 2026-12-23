/**
 * ThemeToggle on the server and at hydration (#257). The season code reaches the toggle through `setSeason`, in the same
 * render: the server markup has the button, and a browser that called `setSeason` before hydrating takes that markup
 * over without a mismatch and without waiting for a chunk. The client side is a real Vite bundle run in jsdom.
 * This file does not import season.ts at the top: the first test needs a toggle whose slot is still empty.
 */
import { resolve } from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';
import { render } from 'svelte/server';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { build, type Rolldown } from 'vite';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { resetSeason, sharedSeasonStore } from '../../src/lib/components/season-state.js';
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
import { setSeason } from '${lib}/season.ts';
import ThemeToggle from '${lib}/ThemeToggle.svelte';
window.start = (set) => {
	if (set) setSeason(set, { base: '/art', date: '2026-12-14' });
	hydrate(ThemeToggle, { target: document.getElementById('app'), props: { value: 'code' } });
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

afterEach(() => resetSeason());

interface Page {
	start(set?: string): void;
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
