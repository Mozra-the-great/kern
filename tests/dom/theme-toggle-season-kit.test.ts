/**
 * ThemeToggle does not import the season code (#257): `setSeason` brings it. When another kern copy set the season on
 * the shared store (the elements bundle next to the Svelte package), the toggle loads it itself. This file never imports
 * season.ts, so the slot starts empty, as in such an app. A chunk that does not load leaves a plain theme toggle.
 */
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { currentSeasonKit } from '../../src/lib/components/season-kit-slot.svelte.js';
import { resetSeason, sharedSeasonStore } from '../../src/lib/components/season-state.js';
import { resetStrings, setStrings } from '../../src/lib/components/strings.js';
import { de } from '../../src/lib/components/strings-de.js';
import { resetThemeTexts, setThemeTexts } from '../../src/lib/components/theme-texts.js';
import { deThemeTexts } from '../../src/lib/components/theme-texts-de.js';
import ThemeToggle from '../../src/lib/components/ThemeToggle.svelte';
import { flush } from './helpers.js';

const chunk = vi.hoisted(() => ({ requests: 0, broken: true }));
vi.mock('../../src/lib/components/season-kit.js', async (importOriginal) => {
	chunk.requests++;
	if (chunk.broken) throw new TypeError('Failed to fetch dynamically imported module');
	return importOriginal();
});

const html = document.documentElement;
const foreignSeason = (set: 'advent' | 'pride'): void =>
	sharedSeasonStore().update({ choice: set, day: { set, candles: set === 'advent' ? 3 : 0 }, base: '/assets/code' });
const settle = async (): Promise<void> => {
	await new Promise((done) => setTimeout(done, 50));
	await flush();
};

beforeEach(() => html.setAttribute('data-theme', 'code'));
afterEach(() => {
	resetSeason();
	resetStrings();
	resetThemeTexts();
	html.removeAttribute('data-theme');
});

// The tests build on each other: the slot is filled once per page and stays filled.
describe('ThemeToggle when another kern copy sets the season', () => {
	it('asks for nothing while no set is active, or with seasonal={false}', async () => {
		render(ThemeToggle, {});
		foreignSeason('advent');
		resetSeason();
		await settle();
		render(ThemeToggle, { seasonal: false }).unmount();
		expect(chunk.requests).toBe(0);
		expect(screen.getAllByRole('button')).toHaveLength(1);
	});

	it('stays a plain theme toggle when the season code does not load', async () => {
		const user = userEvent.setup();
		const rejected = vi.fn();
		process.on('unhandledRejection', rejected);
		try {
			const { container } = render(ThemeToggle, {});
			const only = render(ThemeToggle, { themeControl: false });
			foreignSeason('advent');
			await settle();
			expect(chunk.requests).toBeGreaterThan(0);
			expect(currentSeasonKit()).toBeUndefined();
			expect(container.querySelector('.k-theme-group.solo')).not.toBeNull();
			expect(only.container.querySelector('*')?.children ?? []).toHaveLength(0);
			await user.click(screen.getByRole('button', { name: 'Dark mode' }));
			expect(html.getAttribute('data-theme')).toBe('code-light');
			expect(rejected).not.toHaveBeenCalled();
		} finally {
			process.off('unhandledRejection', rejected);
		}
	});

	it('tries again with the next change and then shows the button, in the language set before', async () => {
		const user = userEvent.setup();
		chunk.broken = false;
		setStrings(de);
		setThemeTexts(deThemeTexts);
		const { container } = render(ThemeToggle, {});
		const control = container.querySelector('button[aria-pressed]');
		foreignSeason('advent');
		const trigger = await screen.findByRole('button', { name: 'Advent (Saison)' });
		expect(trigger.querySelector('img')?.getAttribute('src')).toBe('/assets/code/seasonal/badge-advent-3.svg');
		// The theme control keeps its element (and the focus) when the button arrives.
		expect(container.querySelector('button[aria-pressed]')).toBe(control);
		await user.click(trigger);
		expect(screen.getByRole('dialog').querySelectorAll('li')[1]?.textContent).toBe('Heute: 3 von 4 Kerzen.');
		// The set changes and goes while the card is open.
		foreignSeason('pride');
		await flush();
		expect(screen.getByRole('dialog', { name: `${de.themeToggle.seasons.pride} (Saison)` })).toBeTruthy();
		resetSeason();
		await flush();
		expect(screen.queryByRole('dialog')).toBeNull();
		expect(container.querySelector('.k-theme-group.solo')).not.toBeNull();
	});
});
