/**
 * Server-rendered markup of the season sets (svelte/server, #184): nothing before setSeason, the parts of every
 * set in the first paint (decorative, nothing focusable, strips on their own edge), the theme button's season
 * trigger, Stuffy in his costume, and the other mascots' accessory with the space reserved above the art.
 */
import { afterEach, describe, expect, it } from 'vitest';
import Mascot from '../../src/lib/components/Mascot.svelte';
import Popover from '../../src/lib/components/Popover.svelte';
import SeasonDecor from '../../src/lib/components/SeasonDecor.svelte';
import ThemeToggle from '../../src/lib/components/ThemeToggle.svelte';
import { resetSeason, setSeason, setSeasonDecorations } from '../../src/lib/components/season.js';
import { CODE_ART } from '../../src/lib/components/code-art.js';
import { artPath, MASCOT_NAMES, MASCOT_SOURCES } from '../../src/lib/components/mascots.js';
import { accessoryBox, SEASON_ART, SEASON_SETS } from '../../src/lib/components/seasons.js';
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
		const { cols, rows } = CODE_ART['seasonal/deco-advent-4'];
		expect([img.attrs['width'], img.attrs['height']]).toEqual([String(cols * 6), String(rows * 6)]);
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
		expect(icon.attrs['src']).toBe(`${BASE}/seasonal/badge-advent-3.svg`);
		expect(icon.attrs['alt']).toBe('');
		expect(text(markup)).toContain('Advent');
	});

	it('has the badge of every style with a badges source, so the theme can show its own without a script (#283)', () => {
		setSeason('auto', { base: BASE, badges: '/assets', date: '2026-12-14' });
		const icons = tags(html(ThemeToggle, { value: 'pop' }), 'img');
		expect(icons.map((img) => [img.attrs['data-style'], img.attrs['src']])).toEqual([
			['code', '/assets/code/seasonal/badge-advent-3.svg'],
			['pop', '/assets/pop/seasonal/badge-advent-3.svg'],
			['line', '/assets/line/seasonal/badge-advent-3.svg'],
			['flower', '/assets/flower/seasonal/badge-advent-3.svg']
		]);
		for (const img of icons) expect(img.attrs).toMatchObject({ alt: '', loading: 'lazy' });
		// Code's pixel art takes 32 px, two for each of its 16 pixels
		expect(icons.map((img) => [img.attrs['width'], 'data-pixel' in img.attrs])).toEqual([
			['32', true],
			['24', false],
			['24', false],
			['24', false]
		]);
	});

	it('falls back to the Code picture for a style the badges source does not have', () => {
		const badges = (path: string): string | undefined => (path.startsWith('pop/') ? `/pop.svg` : undefined);
		setSeason('pride', { base: BASE, badges });
		const icons = (): ReturnType<typeof tags> => tags(html(ThemeToggle, { value: 'line' }), 'img');
		const sources = (): (string | undefined)[] => icons().map((img) => img.attrs['src']);
		const code = `${BASE}/${SEASON_ART.pride.icon}.svg`;
		expect(sources()).toEqual([code, '/pop.svg', code, code]);
		expect(icons().map((img) => 'data-pixel' in img.attrs)).toEqual([true, false, true, true]);
		// without a base there is nothing to fall back to: the name stands alone in the other themes
		setSeason('pride', { badges });
		expect(sources()).toEqual(['/pop.svg']);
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
		const markup = html(Mascot, { name: 'mochi', base: BASE, scale: 4 });
		const [art, hat] = tags(markup, 'img');
		expect(art?.attrs['src']).toBe(`${BASE}/mascots/mascot-cat.svg`);
		expect(hat?.attrs['src']).toBe(`${BASE}/seasonal/deco-santa.svg`);
		expect(hat?.attrs['alt']).toBe('');
		expect(hat?.attrs['aria-hidden']).toBe('true');
		const box = one(markup, 'span');
		expect(box.attrs['data-accessory']).toBe('seasonal/deco-santa');
		// The hat rises over the rows of the cat: as many whole rows are reserved as it needs.
		const { bottom, height } = accessoryBox('mochi', 'christmas');
		const above = bottom + height - MASCOT_SOURCES.mochi.rows;
		expect(above).toBeGreaterThan(0);
		expect(box.attrs['style']).toContain(`--lift: ${String(above)}`);
	});

	it('puts Stuffy into his costume of the set in the first paint, with the size of that picture (#283)', () => {
		for (const set of SEASON_SETS) {
			setSeason(set, { base: BASE });
			const markup = html(Mascot, { name: 'stuffy', base: BASE, scale: 4 });
			const img = one(markup, 'img');
			const { cols, rows } = CODE_ART[SEASON_ART[set].outfit];
			expect(img.attrs).toMatchObject({
				src: `${BASE}/${SEASON_ART[set].outfit}.svg`,
				alt: '',
				'aria-hidden': 'true',
				width: String(cols * 4),
				height: String(rows * 4)
			});
			const box = one(markup, 'span');
			expect(box.attrs['data-outfit']).toBe(SEASON_ART[set].outfit);
			expect(box.attrs['data-accessory']).toBeUndefined();
			expect(box.attrs['style']).not.toContain('--lift');
		}
	});

	it('uses the art source of setSeason when the mascot has only a src', () => {
		setSeason('halloween', { base: (path: string) => `/h/${path}.svg` });
		const [, hat] = tags(html(Mascot, { name: 'mochi', src: '/cat.svg' }), 'img');
		expect(hat?.attrs['src']).toBe('/h/seasonal/deco-witch.svg');
	});

	it('stays plain for other art, with seasonal={false}, before setSeason and when the decoration is off', () => {
		// One <img> alone says nothing: the costume is one, too. So the whole markup has to be the one without a season.
		const people = MASCOT_NAMES.map((name) => ({ name, base: BASE }));
		const plain = people.map((props) => html(Mascot, props));
		expect(plain.map((markup) => one(markup, 'img').attrs['src'])).toEqual(MASCOT_NAMES.map((name) => `${BASE}/${artPath(name)}.svg`));
		setSeason('christmas', { base: BASE });
		expect(tags(html(Mascot, { name: 'tool-stickers/sticker-qr', base: BASE }), 'img')).toHaveLength(1);
		expect(people.map((props) => html(Mascot, { ...props, seasonal: false }))).toEqual(plain);
		for (const [i, props] of people.entries()) expect(html(Mascot, props), props.name).not.toBe(plain[i]);
		setSeasonDecorations(false);
		expect(people.map((props) => html(Mascot, props))).toEqual(plain);
	});
});
