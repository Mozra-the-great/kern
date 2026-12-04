/**
 * Server-rendered markup of the season sets (svelte/server, #184): nothing before setSeason, the parts of every
 * set in the first paint (decorative, nothing focusable, strips on their own edge), the theme button's season
 * trigger, and the mascots' accessory with the space reserved above the art.
 */
import { afterEach, describe, expect, it } from 'vitest';
import Mascot from '../../src/lib/components/Mascot.svelte';
import Popover from '../../src/lib/components/Popover.svelte';
import SeasonDecor from '../../src/lib/components/SeasonDecor.svelte';
import ThemeToggle from '../../src/lib/components/ThemeToggle.svelte';
import { resetSeason, setSeason, setSeasonDecorations } from '../../src/lib/components/season.js';
import { SEASON_ART, SEASON_SETS } from '../../src/lib/components/seasons.js';
import { html, one, snippet, tags, text } from './html.js';

const BASE = '/assets/code';

afterEach(() => {
	resetSeason();
	setSeasonDecorations(true);
});

const parts = [undefined, 'top', 'bottom'] as const;
/** The server escapes the quotes of `url("…")` inside a style attribute. */
const unquote = (markup: string): string => markup.replaceAll('&quot;', '"');

describe('season art on the server', () => {
	it('renders nothing before setSeason, and nothing for off or a day without a set', () => {
		for (const edge of parts) expect(html(SeasonDecor, { edge })).toBe('');
		setSeason('auto', { base: BASE, date: '2026-07-01' });
		for (const edge of parts) expect(html(SeasonDecor, { edge })).toBe('');
		setSeason('off', { base: BASE });
		expect(html(SeasonDecor, {})).toBe('');
		expect(tags(html(ThemeToggle, {}), 'img')).toEqual([]);
	});

	it.each(SEASON_SETS)('%s: draws its parts decoratively, each strip on its own edge', (set) => {
		setSeason(set, { base: BASE, date: '2026-12-14' });
		const art = SEASON_ART[set];
		const backdrop = html(SeasonDecor, {});
		if (art.particles || art.corner || set === 'advent') {
			const root = one(backdrop, 'div', { 'aria-hidden': 'true', 'data-season': set });
			expect(root.attrs['class']).toContain('backdrop');
			expect(tags(backdrop, 'div').filter((t) => t.attrs['class']?.includes('layer'))).toHaveLength(art.particles ? 2 : 0);
			if (art.particles) expect(unquote(backdrop)).toContain(`url("${BASE}/${art.particles.art}.svg")`);
		} else expect(backdrop).toBe('');
		for (const edge of ['top', 'bottom'] as const) {
			const markup = html(SeasonDecor, { edge });
			if (art.strip?.edge === edge) {
				const strip = one(markup, 'div', { 'data-edge': edge });
				expect(strip.attrs['aria-hidden']).toBe('true');
				expect(strip.attrs['style']).toContain(`${BASE}/${art.strip.art}.svg`);
			} else expect(markup).toBe('');
		}
		for (const markup of [backdrop, html(SeasonDecor, { edge: 'top' }), html(SeasonDecor, { edge: 'bottom' })]) {
			expect(text(markup)).toBe('');
			expect(markup).not.toMatch(/tabindex|role=|<a |<button/);
		}
	});

	it('gives the corner sprite of Advent the candles of the day', () => {
		setSeason('auto', { base: BASE, date: '2026-12-21' });
		const img = one(html(SeasonDecor, {}), 'img');
		expect(img.attrs['src']).toBe(`${BASE}/seasonal/deco-advent-4.svg`);
		expect(img.attrs['alt']).toBe('');
		expect([img.attrs['width'], img.attrs['height']]).toEqual(['102', '66']);
	});

	it('draws nothing without an art source, and leaves out the pieces a function has no URL for', () => {
		setSeason('christmas', {});
		expect(html(SeasonDecor, {})).toBe('');
		setSeason('christmas', { base: (path: string) => (path.endsWith('garland') ? '/g.svg' : undefined) });
		expect(html(SeasonDecor, {})).toBe('');
		expect(unquote(one(html(SeasonDecor, { edge: 'top' }), 'div').attrs['style'] ?? '')).toContain('url("/g.svg")');
	});

	it('draws nothing once the visitor switched the decoration off', () => {
		setSeason('christmas', { base: BASE });
		setSeasonDecorations(false);
		for (const edge of parts) expect(html(SeasonDecor, { edge })).toBe('');
	});

	it('takes the contained variant and a class', () => {
		setSeason('winter', { base: BASE });
		const root = one(html(SeasonDecor, { contained: true, class: 'mine' }), 'div', { 'data-season': 'winter' });
		expect(root.attrs['class']).toMatch(/\bcontained\b/);
		expect(root.attrs['class']).toMatch(/\bmine\b/);
	});
});

describe('the theme button on the server', () => {
	it('adds the season trigger with the set icon and name while a set is active', () => {
		setSeason('auto', { base: BASE, date: '2026-12-14' });
		const markup = html(ThemeToggle, { value: 'code' });
		const trigger = one(markup, 'button', { 'aria-haspopup': 'dialog' });
		expect(trigger.attrs['aria-label']).toBe('Advent (season)');
		expect(trigger.attrs['aria-expanded']).toBe('false');
		const icon = one(markup, 'img');
		expect(icon.attrs['src']).toBe(`${BASE}/seasonal/deco-advent-3.svg`);
		expect(icon.attrs['alt']).toBe('');
		expect(text(markup)).toContain('Advent');
	});

	it('shows the name without an icon when there is no art source, and nothing with seasonal={false}', () => {
		setSeason('pride', {});
		const markup = html(ThemeToggle, { value: 'code' });
		expect(one(markup, 'button', { 'aria-haspopup': 'dialog' }).attrs['aria-label']).toBe('Pride (season)');
		expect(tags(markup, 'img')).toEqual([]);
		expect(tags(html(ThemeToggle, { value: 'code', seasonal: false }), 'button')).toHaveLength(1);
	});

	it('themeControl={false} renders only the season button, and nothing while no set is active (#228)', () => {
		setSeason('advent', { base: BASE, date: '2026-12-14' });
		const only = html(ThemeToggle, { value: 'code', themeControl: false });
		expect(tags(only, 'button')).toHaveLength(1);
		expect(one(only, 'button', { 'aria-haspopup': 'dialog' }).attrs['aria-label']).toBe('Advent (season)');
		expect(only).not.toContain('aria-pressed');
		expect(only).toMatch(/k-theme-group[^"]*\bsolo\b/);
		expect(
			tags(
				html(ThemeToggle, {
					themes: [
						{ id: 'a', label: 'A' },
						{ id: 'b', label: 'B' },
						{ id: 'c', label: 'C' }
					],
					themeControl: false
				}),
				'select'
			)
		).toEqual([]);
		// the control and the season button share one group with a gap
		expect(html(ThemeToggle, { value: 'code' })).toMatch(/k-theme-group(?![^"]*\bsolo\b)/);
		resetSeason();
		expect(html(ThemeToggle, { value: 'code', themeControl: false }).trim()).toBe('');
		expect(html(ThemeToggle, { value: 'code' })).toMatch(/k-theme-group[^"]*\bsolo\b/);
	});
});

describe('the popover of the season button on the server', () => {
	it('renders an open panel as a named dialog with its content', () => {
		const markup = html(Popover, { label: 'Advent', open: true, children: snippet('<p>Facts</p>') });
		expect(one(markup, 'div', { role: 'dialog' }).attrs['aria-label']).toBe('Advent');
		expect(one(markup, 'button').attrs['aria-expanded']).toBe('true');
		expect(text(markup)).toContain('Facts');
	});
});

describe('the mascot accessory on the server', () => {
	it('puts the accessory on a mascot and reserves the space above it', () => {
		setSeason('christmas', { base: BASE });
		const markup = html(Mascot, { name: 'stuffy', base: BASE, scale: 4 });
		const [art, hat] = tags(markup, 'img');
		expect(art?.attrs['src']).toBe(`${BASE}/mascots/axo.svg`);
		expect(hat?.attrs['src']).toBe(`${BASE}/seasonal/deco-santa.svg`);
		expect(hat?.attrs['alt']).toBe('');
		expect(hat?.attrs['aria-hidden']).toBe('true');
		const box = one(markup, 'span');
		expect(box.attrs['data-accessory']).toBe('seasonal/deco-santa');
		// The hat's top is 8.6 + 6 = 14.6 art pixels above Stuffy's lower edge, 3.6 over its 11 rows: 4 rows reserved.
		expect(box.attrs['style']).toContain('--lift: 4');
	});

	it('uses the art source of setSeason when the mascot has only a src', () => {
		setSeason('halloween', { base: (path: string) => `/h/${path}.svg` });
		const [, hat] = tags(html(Mascot, { name: 'mochi', src: '/cat.svg' }), 'img');
		expect(hat?.attrs['src']).toBe('/h/seasonal/deco-witch.svg');
	});

	it('stays plain for other art, with seasonal={false}, before setSeason and when the decoration is off', () => {
		expect(tags(html(Mascot, { name: 'stuffy', base: BASE }), 'img')).toHaveLength(1);
		setSeason('christmas', { base: BASE });
		expect(tags(html(Mascot, { name: 'tool-stickers/sticker-qr', base: BASE }), 'img')).toHaveLength(1);
		expect(tags(html(Mascot, { name: 'stuffy', base: BASE, seasonal: false }), 'img')).toHaveLength(1);
		setSeasonDecorations(false);
		const plain = html(Mascot, { name: 'stuffy', base: BASE });
		expect(tags(plain, 'img')).toHaveLength(1);
		expect(plain).not.toContain('--lift');
	});
});
