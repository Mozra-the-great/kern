/**
 * ThemeToggle: the season button alone (`themeControl={false}`, #228), the `size` of toggle, menu and season button,
 * the group that spaces them with a gap instead of a margin, and the accessible name of the season button, which starts
 * with its visible text (WCAG 2.5.3 Label in Name) in English and in German.
 */
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ThemeToggle from '../../src/lib/components/ThemeToggle.svelte';
import { SEASON_SETS } from '../../src/lib/components/seasons.js';
import { resetSeason, setSeason, setSeasonDecorations } from '../../src/lib/components/season.js';
import { getStrings, resetStrings, setStrings } from '../../src/lib/components/strings.js';
import { de } from '../../src/lib/components/strings-de.js';
import { flush } from './helpers.js';
import { reactive } from './reactive.svelte.js';

const BASE = '/assets/code';
const html = document.documentElement;
const THREE = [
	{ id: 'code', label: 'Code' },
	{ id: 'flower', label: 'Flower' },
	{ id: 'pop', label: 'Pop' }
];

beforeEach(() => {
	html.setAttribute('data-theme', 'code');
	localStorage.clear();
});
afterEach(() => {
	resetSeason();
	setSeasonDecorations(true);
	resetStrings();
	html.removeAttribute('data-theme');
	localStorage.clear();
	vi.unstubAllGlobals();
});

const advent = (): void => setSeason('advent', { base: BASE, date: '2026-12-14' });

describe('ThemeToggle with themeControl={false} (season button only)', () => {
	it('shows no theme control, only the season button, while a set is active', async () => {
		advent();
		const { container } = render(ThemeToggle, { themeControl: false });
		await flush();
		expect(container.querySelector('button[aria-pressed]')).toBeNull();
		expect(container.querySelector('select')).toBeNull();
		expect(container.querySelector('.k-theme-toggle')).toBeNull();
		expect(screen.queryByRole('combobox')).toBeNull();
		expect(screen.getAllByRole('button')).toHaveLength(1);
		const season = screen.getByRole('button', { name: 'Advent (season)' });
		expect(season.getAttribute('aria-haspopup')).toBe('dialog');
		// the control and the season button are not grouped when there is only one of them
		expect(container.querySelector('.k-theme-group:not(.solo)')).toBeNull();
	});

	it('gives no menu for a list of themes either', async () => {
		advent();
		const { container } = render(ThemeToggle, { themeControl: false, themes: THREE, value: 'flower' });
		await flush();
		expect(container.querySelector('select')).toBeNull();
		expect(container.querySelector('button[aria-pressed]')).toBeNull();
		expect(screen.getByRole('button', { name: 'Advent (season)' })).toBeTruthy();
	});

	it('renders nothing at all while no set is active (not even an empty element)', async () => {
		const { container } = render(ThemeToggle, { themeControl: false });
		await flush();
		expect(container.children).toHaveLength(0);
		expect(container.textContent).toBe('');
		// ... and nothing with seasonal={false} either, although a set is active
		advent();
		const off = render(ThemeToggle, { themeControl: false, seasonal: false });
		await flush();
		expect(off.container.children).toHaveLength(0);
	});

	it('follows setSeason: the button appears and goes with the set', async () => {
		const { container } = render(ThemeToggle, { themeControl: false });
		await flush();
		expect(container.children).toHaveLength(0);
		advent();
		await flush();
		expect(screen.getByRole('button', { name: 'Advent (season)' })).toBeTruthy();
		setSeason('off');
		await flush();
		expect(container.children).toHaveLength(0);
	});

	it('leaves data-theme, value, onchange and the persist key alone', async () => {
		const user = userEvent.setup();
		advent();
		localStorage.setItem('k', 'flower');
		html.setAttribute('data-theme', 'pop-dark');
		const onchange = vi.fn();
		const props = reactive<{ themeControl: boolean; persist: string; followSystem: boolean; value: string | undefined }>({
			themeControl: false,
			persist: 'k',
			followSystem: true,
			value: undefined
		});
		render(ThemeToggle, { props: { ...props, onchange } });
		await flush();
		expect(html.getAttribute('data-theme')).toBe('pop-dark');
		expect(props.value).toBeUndefined();
		expect(localStorage.getItem('k')).toBe('flower');
		// the page changes its theme elsewhere: nothing follows, nothing writes back
		html.setAttribute('data-theme', 'line');
		await flush();
		expect(props.value).toBeUndefined();
		await user.click(screen.getByRole('button', { name: 'Advent (season)' }));
		expect(onchange).not.toHaveBeenCalled();
		expect(html.getAttribute('data-theme')).toBe('line');
	});

	it('keeps the season card working', async () => {
		const user = userEvent.setup();
		advent();
		const ondecorations = vi.fn();
		render(ThemeToggle, { themeControl: false, ondecorations });
		const trigger = screen.getByRole('button', { name: 'Advent (season)' });
		await user.click(trigger);
		expect(screen.getByRole('dialog', { name: 'Advent (season)' })).toBeTruthy();
		await user.click(screen.getByRole('switch', { name: 'Show decorations' }));
		expect(ondecorations).toHaveBeenCalledWith(false);
		await user.keyboard('{Escape}');
		expect(document.activeElement).toBe(trigger);
	});

	it('can switch the theme control on and off while mounted', async () => {
		const user = userEvent.setup();
		advent();
		const props = reactive<{ themeControl: boolean }>({ themeControl: false });
		const { container } = render(ThemeToggle, { props });
		await flush();
		expect(container.querySelector('button[aria-pressed]')).toBeNull();
		expect(html.getAttribute('data-theme')).toBe('code');
		props.themeControl = true;
		await flush();
		const toggle = screen.getByRole('button', { name: 'Dark mode' });
		expect(container.querySelector('.k-theme-group:not(.solo)')?.contains(toggle)).toBe(true);
		await user.click(toggle);
		expect(html.getAttribute('data-theme')).toBe('code-light');
		props.themeControl = false;
		await flush();
		expect(container.querySelector('button[aria-pressed]')).toBeNull();
		expect(screen.getByRole('button', { name: 'Advent (season)' })).toBeTruthy();
	});

	it('undefined and null keep the theme control (the default is true)', async () => {
		const undef = render(ThemeToggle, { themeControl: undefined });
		expect(undef.container.querySelector('button[aria-pressed]')).not.toBeNull();
		const nul = render(ThemeToggle, { themeControl: null as unknown as boolean });
		expect(nul.container.querySelector('button[aria-pressed]')).not.toBeNull();
	});
});

describe('ThemeToggle with the control and the season button', () => {
	it('puts them in one group with a gap and no margin on the button', async () => {
		advent();
		const { container } = render(ThemeToggle, {});
		await flush();
		const group = container.querySelector('.k-theme-group:not(.solo)');
		expect(group).not.toBeNull();
		expect([...(group?.children ?? [])].map((c) => c.className.split(' ')[0])).toEqual(['k-theme-toggle', 'k-popover']);
		// a toggle on its own sits in a wrapper that takes no part in the layout (display: contents)
		resetSeason();
		await flush();
		expect(container.querySelector('.k-theme-group:not(.solo)')).toBeNull();
		expect(container.firstElementChild?.matches('.k-theme-group.solo')).toBe(true);
		expect(container.querySelector('.k-theme-group.solo > button.k-theme-toggle')).not.toBeNull();
	});

	it('works with the menu too', async () => {
		advent();
		const { container } = render(ThemeToggle, { themes: THREE, value: 'code' });
		await flush();
		expect(container.querySelector('.k-theme-group:not(.solo) select')).not.toBeNull();
		expect(container.querySelector('.k-theme-group:not(.solo) .k-theme-season')).not.toBeNull();
	});
});

describe('ThemeToggle size', () => {
	it('is md by default and for undefined, sm on request: toggle, menu and season button', async () => {
		advent();
		const props = reactive<{ size: 'sm' | 'md' | undefined; themes: typeof THREE | undefined }>({ size: undefined, themes: undefined });
		const { container } = render(ThemeToggle, { props });
		await flush();
		const toggle = (): Element | null => container.querySelector('.k-theme-toggle');
		const season = (): Element | null => container.querySelector('.k-theme-season');
		expect(toggle()?.getAttribute('data-size')).toBe('md');
		expect(season()?.classList.contains('k-theme-season-sm')).toBe(false);
		props.size = 'md';
		await flush();
		expect(toggle()?.getAttribute('data-size')).toBe('md');
		props.size = 'sm';
		await flush();
		expect(toggle()?.getAttribute('data-size')).toBe('sm');
		expect(season()?.classList.contains('k-theme-season-sm')).toBe(true);
		props.themes = THREE;
		await flush();
		expect(toggle()?.matches('div.menu')).toBe(true);
		expect(toggle()?.getAttribute('data-size')).toBe('sm');
	});

	it('also applies to a season button alone', async () => {
		advent();
		const { container } = render(ThemeToggle, { themeControl: false, size: 'sm' });
		await flush();
		expect(container.querySelector('.k-theme-season')?.classList.contains('k-theme-season-sm')).toBe(true);
	});
});

describe('the accessible name of the season button', () => {
	it('is the set name plus the strings text, and starts with the visible text (WCAG 2.5.3)', async () => {
		advent();
		render(ThemeToggle, { themeControl: false });
		const trigger = screen.getByRole('button', { name: 'Advent (season)' });
		const visible = trigger.querySelector('.season-name')?.textContent?.trim();
		expect(visible).toBe('Advent');
		expect(trigger.getAttribute('aria-label')?.startsWith(visible ?? '?')).toBe(true);
	});

	it('holds for every set, in English and in German', async () => {
		for (const bundle of [undefined, de] as const) {
			if (bundle) setStrings(bundle);
			else resetStrings();
			expect(getStrings().themeToggle.seasonLabel.startsWith('{name}')).toBe(true);
			for (const set of SEASON_SETS) {
				setSeason(set, { base: BASE });
				const { container, unmount } = render(ThemeToggle, { themeControl: false });
				await flush();
				const trigger = container.querySelector<HTMLElement>('.k-theme-season .trigger');
				const visible = trigger?.querySelector('.season-name')?.textContent?.trim() ?? '';
				const name = trigger?.getAttribute('aria-label') ?? '';
				expect(visible, set).toBe(getStrings().themeToggle.seasons[set]);
				expect(name.startsWith(visible), `${set}: "${name}" starts with "${visible}"`).toBe(true);
				expect(name, set).not.toBe(visible);
				unmount();
			}
		}
	});

	it('follows setStrings (a translation or a custom text)', async () => {
		advent();
		render(ThemeToggle, { themeControl: false });
		setStrings({ themeToggle: { seasonLabel: '{name}, Jahreszeit' } });
		await flush();
		expect(screen.getByRole('button', { name: 'Advent, Jahreszeit' })).toBeTruthy();
	});
});

describe('the toggle keeps its element and focus when a season set turns on or off', () => {
	it('does not remount the switch', async () => {
		const { container } = render(ThemeToggle, {});
		await flush();
		const toggle = screen.getByRole('button', { name: 'Dark mode' });
		toggle.focus();
		expect(document.activeElement).toBe(toggle);
		advent();
		await flush();
		expect(screen.getByRole('button', { name: 'Dark mode' })).toBe(toggle);
		expect(document.activeElement).toBe(toggle);
		expect(container.querySelector('.k-theme-group:not(.solo)')).not.toBeNull();
		setSeason('off');
		await flush();
		expect(screen.getByRole('button', { name: 'Dark mode' })).toBe(toggle);
		expect(document.activeElement).toBe(toggle);
	});

	it('does not remount the menu', async () => {
		render(ThemeToggle, { themes: THREE, value: 'code' });
		await flush();
		const menu = screen.getByRole('combobox');
		menu.focus();
		advent();
		await flush();
		expect(screen.getByRole('combobox')).toBe(menu);
		expect(document.activeElement).toBe(menu);
	});
});

describe('the class prop', () => {
	it('stays on the theme control, and goes to the season button when there is no control', async () => {
		advent();
		const { container } = render(ThemeToggle, { class: 'mine' });
		await flush();
		expect(container.querySelector('.k-theme-toggle.mine')).not.toBeNull();
		expect(container.querySelector('.k-theme-season.mine')).toBeNull();
		const only = render(ThemeToggle, { class: 'mine', themeControl: false });
		await flush();
		expect(only.container.querySelector('.k-theme-season.mine')).not.toBeNull();
	});
});
