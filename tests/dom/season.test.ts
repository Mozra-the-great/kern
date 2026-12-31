/**
 * Season sets (#184) in jsdom: the components follow setSeason and the visitor switch after they are mounted,
 * the theme button's season card opens and closes (Escape returns focus), its switch hides every decoration and
 * calls `ondecorations`, and the set names and facts follow setStrings and setThemeTexts.
 */
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ART_STYLES } from '../../src/lib/components/art-styles.js';
import { CODE_ART } from '../../src/lib/components/code-art.js';
import Mascot from '../../src/lib/components/Mascot.svelte';
import SeasonDecor from '../../src/lib/components/SeasonDecor.svelte';
import ThemeToggle from '../../src/lib/components/ThemeToggle.svelte';
import { getSeason, resetSeason, setSeason, setSeasonDecorations, sharedSeasonStore } from '../../src/lib/components/season.js';
import { SEASON_ART } from '../../src/lib/components/seasons.js';
import { resetStrings, setStrings } from '../../src/lib/components/strings.js';
import { de } from '../../src/lib/components/strings-de.js';
import { resetThemeTexts, setThemeTexts } from '../../src/lib/components/theme-texts.js';
import { deThemeTexts } from '../../src/lib/components/theme-texts-de.js';
import { flush } from './helpers.js';

const BASE = '/assets/code';

beforeEach(() => {
	document.documentElement.setAttribute('data-theme', 'code');
	localStorage.clear();
});
afterEach(() => {
	resetSeason();
	setSeasonDecorations(true);
	resetStrings();
	resetThemeTexts();
	document.documentElement.removeAttribute('data-theme');
	localStorage.clear();
});

const decor = (container: HTMLElement): HTMLElement | null => container.querySelector('.k-season-decor');

describe('SeasonDecor', () => {
	it('appears when a set is turned on, changes with it and goes when it is off', async () => {
		const { container } = render(SeasonDecor, {});
		expect(decor(container)).toBeNull();
		setSeason('winter', { base: BASE });
		await flush();
		expect(decor(container)?.dataset['season']).toBe('winter');
		expect(container.querySelectorAll('.layer')).toHaveLength(2);
		setSeason('europeDay', { base: BASE });
		await flush();
		expect(container.querySelectorAll('.layer')).toHaveLength(0);
		expect(container.querySelector('img.corner')?.getAttribute('src')).toBe(`${BASE}/seasonal/deco-euflag.svg`);
		expect(container.querySelector('img.corner')?.hasAttribute('data-hangs')).toBe(false);
		setSeason('halloween', { base: BASE });
		await flush();
		expect(container.querySelector('img.corner')?.hasAttribute('data-hangs')).toBe(true); // the spider, on its thread
		const under = (): string | undefined => container.querySelector<HTMLElement>('img.corner')?.style.getPropertyValue('--under');
		expect(under()).toBe('');
		setSeason('advent', { base: BASE });
		await flush();
		const { strip } = SEASON_ART.advent;
		expect(parseInt(under() ?? '', 10)).toBeGreaterThan(CODE_ART['seasonal/deco-garland'].rows * (strip?.scale ?? Infinity)); // the wreath, below the garland
		setSeason('off');
		await flush();
		expect(decor(container)).toBeNull();
	});

	it('draws a strip only on its edge', async () => {
		setSeason('pride', { base: BASE });
		const top = render(SeasonDecor, { edge: 'top' });
		const bottom = render(SeasonDecor, { edge: 'bottom' });
		await flush();
		expect(decor(top.container)?.dataset['edge']).toBe('top');
		expect(decor(top.container)?.style.height).toBe('12px');
		expect(decor(bottom.container)).toBeNull();
	});

	it('follows the visitor switch', async () => {
		setSeason('christmas', { base: BASE });
		const { container } = render(SeasonDecor, {});
		await flush();
		expect(decor(container)).not.toBeNull();
		setSeasonDecorations(false);
		await flush();
		expect(decor(container)).toBeNull();
	});
});

describe('Mascot with a season set', () => {
	it('puts on and takes off the accessory as the set and the switch change', async () => {
		const { container } = render(Mascot, { name: 'mochi', base: BASE, scale: 4 });
		const hat = (): HTMLImageElement | null => container.querySelector('img.accessory');
		expect(hat()).toBeNull();
		setSeason('easter', { base: BASE });
		await flush();
		expect(hat()?.getAttribute('src')).toBe(`${BASE}/seasonal/deco-bunnyears.svg`);
		expect(hat()?.getAttribute('aria-hidden')).toBe('true');
		setSeasonDecorations(false);
		await flush();
		expect(hat()).toBeNull();
	});

	it('shows Stuffy in his costume of the set, a picture of its own size, and the plain one again without decorations (#283)', async () => {
		const { container } = render(Mascot, { name: 'axo', base: BASE, scale: 4 });
		const box = container.querySelector<HTMLElement>('.k-mascot');
		if (!box) throw new Error('no mascot');
		const picture = (): [string | null, number, number] => {
			const [img, ...more] = container.querySelectorAll('img');
			expect(more).toHaveLength(0);
			return [img?.getAttribute('src') ?? null, img?.width ?? 0, img?.height ?? 0];
		};
		const own = CODE_ART['mascots/axo'];
		const plain = [`${BASE}/mascots/axo.svg`, own.cols * 4, own.rows * 4];
		expect(picture()).toEqual(plain);
		expect(box.dataset['outfit']).toBeUndefined();
		for (const set of ['christmas', 'humanRightsDay'] as const) {
			setSeason(set, { base: '/somewhere-else' });
			await flush();
			const { cols, rows } = CODE_ART[SEASON_ART[set].outfit];
			expect(picture(), set).toEqual([`${BASE}/${SEASON_ART[set].outfit}.svg`, cols * 4, rows * 4]);
			expect(box.dataset['outfit']).toBe(SEASON_ART[set].outfit);
			expect(box.dataset['mascot']).toBe('stuffy');
			expect([box.style.getPropertyValue('--cols'), box.style.getPropertyValue('--rows')]).toEqual([String(cols), String(rows)]);
			expect(box.style.getPropertyValue('--lift')).toBe('');
		}
		setSeasonDecorations(false);
		await flush();
		expect(picture()).toEqual(plain);
		expect(box.dataset['outfit']).toBeUndefined();
	});

	it('takes the costume from the source of setSeason, and the hat where the source has no costume', async () => {
		setSeason('easter', { base: (path: string) => `/hashed/${path}.svg` });
		const { container } = render(Mascot, { name: 'stuffy', src: '/hashed/axo.svg' });
		const sources = (): (string | null)[] => [...container.querySelectorAll('img')].map((img) => img.getAttribute('src'));
		expect(sources()).toEqual(['/hashed/outfits/stuffy-easter.svg']);
		setSeason('easter', { base: (path: string) => (path.startsWith('seasonal/') ? `/old/${path}.svg` : undefined) });
		await flush();
		expect(sources()).toEqual(['/hashed/axo.svg', '/old/seasonal/deco-bunnyears.svg']);
	});

	it('gives every costume an image of its own, so the old picture never stands in the new box, and keeps the image otherwise', async () => {
		const { container, rerender } = render(Mascot, { name: 'stuffy', src: '/one.svg', base: BASE });
		const image = (): HTMLImageElement | null => container.querySelector('img');
		const plain = image();
		await rerender({ src: '/two.svg' });
		expect(image()).toBe(plain); // no season involved: the same image shows the other file
		expect(plain?.getAttribute('src')).toBe('/two.svg');
		const seen = new Set([plain]);
		for (const change of [
			() => setSeason('advent', { base: BASE }),
			() => setSeason('christmas', { base: BASE }),
			() => setSeasonDecorations(false),
			() => setSeasonDecorations(true)
		]) {
			change();
			await flush();
			expect(container.querySelectorAll('img')).toHaveLength(1);
			expect(seen.has(image())).toBe(false);
			seen.add(image());
		}
	});

	it('leaves a picture of your own under the name of a mascot alone: no costume, no hat', async () => {
		setSeason('christmas', { base: BASE });
		for (const name of ['stuffy', 'mochi'] as const) {
			const { container } = render(Mascot, { name, src: `/pop/${name}.svg`, cols: 160, rows: 120, scale: 1 });
			const [img, ...more] = container.querySelectorAll('img');
			expect(more).toHaveLength(0);
			expect([img?.getAttribute('src'), img?.width, img?.height]).toEqual([`/pop/${name}.svg`, 160, 120]);
			expect(container.querySelector<HTMLElement>('.k-mascot')?.style.getPropertyValue('--lift')).toBe('');
		}
		// The shipped picture from a bundler, with its size written out, is still the shipped one.
		const { cols, rows } = CODE_ART['mascots/axo'];
		const { container } = render(Mascot, { name: 'stuffy', src: '/hashed/axo.svg', cols, rows });
		expect(container.querySelector('img')?.getAttribute('src')).toBe(`${BASE}/${SEASON_ART.christmas.outfit}.svg`);
	});

	it('dresses nobody who has no picture, and ignores the size given for the plain picture', () => {
		setSeason('pride', { base: BASE });
		const nobody = render(Mascot, { name: 'stuffy' });
		expect(nobody.container.querySelectorAll('img[src*="outfits"]')).toHaveLength(0);
		const { container } = render(Mascot, { name: 'stuffy', base: BASE, cols: 16, rows: 11, scale: 2 });
		const { cols, rows } = CODE_ART[SEASON_ART.pride.outfit];
		const img = container.querySelector('img');
		expect([img?.width, img?.height]).toEqual([cols * 2, rows * 2]);
	});
});

describe('ThemeToggle with a season set', () => {
	it('has no season button before setSeason or with seasonal={false}', async () => {
		render(ThemeToggle, {});
		expect(screen.queryByRole('button', { name: 'Advent (season)' })).toBeNull();
		setSeason('advent', { base: BASE, date: '2026-12-14' });
		await flush();
		expect(screen.getByRole('button', { name: 'Advent (season)' })).toBeTruthy();
		render(ThemeToggle, { seasonal: false });
		await flush();
		expect(screen.getAllByRole('button', { name: 'Advent (season)' })).toHaveLength(1);
	});

	it('opens a card with the facts and a switch that hides every decoration', async () => {
		const user = userEvent.setup();
		setSeason('advent', { base: BASE, date: '2026-12-14' });
		const ondecorations = vi.fn();
		render(ThemeToggle, { ondecorations });
		const trigger = screen.getByRole('button', { name: 'Advent (season)' });
		expect(trigger.getAttribute('aria-expanded')).toBe('false');
		expect(trigger.querySelector('img')?.getAttribute('src')).toBe(`${BASE}/seasonal/badge-advent-3.svg`);
		await user.click(trigger);
		const dialog = screen.getByRole('dialog', { name: 'Advent (season)' });
		expect([...dialog.querySelectorAll('li')].map((li) => li.textContent)).toEqual([
			'Advent counts down to Christmas: one more candle is lit each Sunday.',
			'Today: 3 of 4 candles.'
		]);
		const toggle = screen.getByRole('switch', { name: 'Show decorations' });
		expect((toggle as HTMLInputElement).checked).toBe(true);
		await user.click(toggle);
		expect(getSeason().decorations).toBe(false);
		expect(ondecorations).toHaveBeenCalledWith(false);
		expect((toggle as HTMLInputElement).checked).toBe(false);
		// The switch follows changes made elsewhere.
		setSeasonDecorations(true);
		await flush();
		expect((toggle as HTMLInputElement).checked).toBe(true);
		expect(ondecorations).toHaveBeenCalledTimes(1);
		await user.keyboard('{Escape}');
		expect(screen.queryByRole('dialog')).toBeNull();
		expect(document.activeElement).toBe(trigger);
	});

	it('swaps the badges of all styles when the set or the source changes', async () => {
		setSeason('easter', { base: BASE });
		render(ThemeToggle, {});
		const icons = (): [string | undefined, string | null][] =>
			[...document.querySelectorAll<HTMLImageElement>('img.season-icon')].map((img) => [img.dataset['style'], img.getAttribute('src')]);
		expect(icons()).toEqual([['any', `${BASE}/${SEASON_ART.easter.icon}.svg`]]);
		setSeason('easter', { base: BASE, badges: '/assets' });
		await flush();
		expect(icons()).toEqual(ART_STYLES.map((style) => [style, `/assets/${style}/seasonal/badge-easter.svg`]));
		setSeason('stNicholas', { base: BASE, badges: '/assets/' });
		await flush();
		expect(icons()).toEqual(ART_STYLES.map((style) => [style, `/assets/${style}/seasonal/badge-st-nicholas.svg`]));
	});

	it('names the set and fills the facts in the chosen language', async () => {
		const user = userEvent.setup();
		setSeason('unityDay', { base: BASE });
		render(ThemeToggle, {});
		setStrings(de);
		setThemeTexts(deThemeTexts, { unityDay: { second: 'Eigener Text.' } });
		await flush();
		const trigger = screen.getByRole('button', { name: 'Tag der Deutschen Einheit (Saison)' });
		await user.click(trigger);
		expect(screen.getByRole('switch', { name: 'Dekoration zeigen' })).toBeTruthy();
		expect(screen.getByRole('dialog').querySelectorAll('li')[1]?.textContent).toBe('Eigener Text.');
	});

	it('still switches the theme next to the season button', async () => {
		const user = userEvent.setup();
		setSeason('halloween', { base: BASE });
		const onchange = vi.fn();
		render(ThemeToggle, { onchange });
		await user.click(screen.getByRole('button', { name: 'Dark mode' }));
		expect(onchange).toHaveBeenCalledWith('code-light');
		expect(screen.getByRole('button', { name: 'Halloween (season)' })).toBeTruthy();
	});
});

describe('a bad art source or a foreign state', () => {
	it('never breaks rendering: a throwing base leaves the art out, the button still shows', async () => {
		setSeason('christmas', {
			base: () => {
				throw new Error('boom');
			}
		});
		const decorView = render(SeasonDecor, {});
		const mascotView = render(Mascot, { name: 'stuffy', src: '/axo.svg' });
		render(ThemeToggle, {});
		await flush();
		expect(decor(decorView.container)).toBeNull();
		expect(mascotView.container.querySelector('img.accessory')).toBeNull();
		const trigger = screen.getByRole('button', { name: 'Christmas (season)' });
		expect(trigger.querySelector('img')).toBeNull();
	});

	it('treats a prototype key written into the shared store as no set', async () => {
		render(ThemeToggle, {});
		const { container } = render(Mascot, { name: 'stuffy', base: BASE });
		sharedSeasonStore().update({ day: { set: '__proto__' as never, candles: 0 }, base: BASE });
		await flush();
		expect(screen.queryAllByRole('button')).toHaveLength(1);
		expect(container.querySelector('img.accessory')).toBeNull();
	});
});
