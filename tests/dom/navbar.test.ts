/**
 * Navbar: the named navigation landmark with its links (`aria-current`), the brand and actions snippets
 * and the menu button of narrow widths (expanded state, controls, keyboard activation moving the focus
 * to the first link, Escape giving it back, closing on a link click or a click outside), and the bar without items
 * (#131: brand and actions only, no menu button, no empty landmark), and `actionsInMenu` (#202: the actions in the
 * panel, the menu button without items, keyboard focus to the first action, `close()` from the snippet argument).
 */
import { fireEvent } from '@testing-library/dom';
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { createRawSnippet, type Snippet } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Navbar, { type NavbarActionsContext, type NavbarItem } from '../../src/lib/components/Navbar.svelte';
import { setMedia } from './env.js';
import { flush, textSnippet } from './helpers.js';

const items: NavbarItem[] = [
	{ label: 'Home', href: '#home', current: true },
	{ label: 'Docs', href: '#docs' }
];

function toggle(name = 'Menu'): HTMLButtonElement {
	return screen.getByRole<HTMLButtonElement>('button', { name });
}

/* jsdom has no layout: an element counts as rendered unless it sits in a closed panel (display: none in the browser
 * below the breakpoint). focusFirstIn (the focus on keyboard open) and close() read this. */
function narrowLayout(): void {
	vi.spyOn(Element.prototype, 'getClientRects').mockImplementation(function (this: Element) {
		return (this.closest('[data-open="false"]') ? [] : [{}]) as unknown as DOMRectList;
	});
}

afterEach(() => {
	vi.restoreAllMocks();
});

describe('Navbar', () => {
	it('renders a named navigation with the current page marked', () => {
		render(Navbar, { items });
		const nav = screen.getByRole('navigation', { name: 'Main' });
		expect(nav.dataset.open).toBe('false');
		expect(screen.getByRole('link', { name: 'Home' }).getAttribute('aria-current')).toBe('page');
		expect(screen.getByRole('link', { name: 'Docs' }).hasAttribute('aria-current')).toBe(false);
		expect(toggle().getAttribute('aria-expanded')).toBe('false');
		expect(toggle().getAttribute('aria-controls')).toBe(nav.id);
		expect(document.querySelector('.brand')).toBeNull();
		expect(document.querySelector('.actions')).toBeNull();
	});

	it('uses the given texts, class, brand and actions', () => {
		render(Navbar, {
			items,
			label: 'Site',
			menuLabel: 'Open menu',
			class: 'extra',
			brand: textSnippet('kern'),
			actions: textSnippet('Sign in')
		});
		expect(screen.getByRole('navigation', { name: 'Site' })).toBeTruthy();
		expect(toggle('Open menu')).toBeTruthy();
		expect(document.querySelector('header')?.classList.contains('extra')).toBe(true);
		expect(document.querySelector('.brand')?.textContent).toBe('kern');
		expect(document.querySelector('.actions')?.textContent).toBe('Sign in');
	});

	it('a pointer click opens and closes the menu without moving the focus', async () => {
		const user = userEvent.setup();
		render(Navbar, { items });
		await user.click(toggle());
		expect(toggle().getAttribute('aria-expanded')).toBe('true');
		expect(document.querySelector('header')?.classList.contains('open')).toBe(true);
		expect(screen.getByRole('navigation').dataset.open).toBe('true');
		expect(document.activeElement).toBe(toggle());
		await user.click(toggle());
		expect(toggle().getAttribute('aria-expanded')).toBe('false');
	});

	it('keyboard activation moves the focus to the first link, Escape closes and returns it', async () => {
		narrowLayout();
		const user = userEvent.setup();
		render(Navbar, { items });
		toggle().focus();
		await user.keyboard('{Enter}');
		await flush();
		expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Home' }));
		await user.keyboard('{Escape}');
		expect(toggle().getAttribute('aria-expanded')).toBe('false');
		expect(document.activeElement).toBe(toggle());
	});

	it('Escape while closed and other keys leave everything alone', async () => {
		const user = userEvent.setup();
		render(Navbar, { items });
		toggle().focus();
		expect(fireEvent.keyDown(toggle(), { key: 'Escape' })).toBe(true);
		await user.click(toggle());
		expect(fireEvent.keyDown(toggle(), { key: 'a' })).toBe(true);
		expect(toggle().getAttribute('aria-expanded')).toBe('true');
	});

	it('closes when a link is followed or on a click outside, not on a click inside', async () => {
		const user = userEvent.setup();
		render(Navbar, { items, brand: textSnippet('kern') });
		await user.click(document.body);
		await user.click(toggle());
		await user.click(document.querySelector('.brand') ?? document.body);
		expect(toggle().getAttribute('aria-expanded')).toBe('true');
		await user.click(screen.getByRole('link', { name: 'Docs' }));
		expect(toggle().getAttribute('aria-expanded')).toBe('false');
		await user.click(toggle());
		await user.click(document.body);
		expect(toggle().getAttribute('aria-expanded')).toBe('false');
	});

	describe('without items (#131)', () => {
		/* The wide/narrow switch is a CSS container query, not script, and jsdom does not evaluate it: setMedia only
		 * proves that no media state brings a menu button or a nav landmark back. */
		const PHONE = '(max-width: 719px)';
		const cases: [string, { items?: NavbarItem[] | undefined }][] = [
			['empty items', { items: [] }],
			['omitted items', {}],
			['undefined items', { items: undefined }]
		];

		it.each(cases)('%s: brand and actions only, no menu button, no nav, no list', (_name, props) => {
			render(Navbar, { ...props, brand: textSnippet('kern'), actions: textSnippet('Sign in') });
			expect(document.querySelector('.brand')?.textContent).toBe('kern');
			expect(document.querySelector('.actions')?.textContent).toBe('Sign in');
			expect(screen.queryByRole('navigation')).toBeNull();
			expect(screen.queryByRole('button')).toBeNull();
			expect(document.querySelector('nav, .panel, ul, button, svg')).toBeNull();
			expect(document.querySelector('header')?.classList.contains('open')).toBe(false);
		});

		it.each(cases)('%s: nothing comes back at the phone breakpoint', (_name, props) => {
			setMedia(PHONE, true);
			try {
				render(Navbar, { ...props, label: 'Site', menuLabel: 'Open menu', brand: textSnippet('kern') });
				expect(screen.queryByRole('navigation')).toBeNull();
				expect(screen.queryByRole('button', { name: 'Open menu' })).toBeNull();
				expect(document.querySelector('nav, .panel, button')).toBeNull();
			} finally {
				setMedia(PHONE, false);
			}
		});

		it('with items the menu button and the landmark stay at both widths', () => {
			try {
				for (const phone of [false, true]) {
					setMedia(PHONE, phone);
					const { unmount } = render(Navbar, { items, brand: textSnippet('kern') });
					expect(screen.getByRole('navigation', { name: 'Main' })).toBeTruthy();
					expect(toggle()).toBeTruthy();
					expect(screen.getAllByRole('link')).toHaveLength(2);
					unmount();
				}
			} finally {
				setMedia(PHONE, false);
			}
		});

		it('removing the last item removes the button and closes the menu; items coming back start closed', async () => {
			const user = userEvent.setup();
			const { rerender } = render(Navbar, { items, brand: textSnippet('kern') });
			await user.click(toggle());
			expect(document.querySelector('header')?.classList.contains('open')).toBe(true);
			await rerender({ items: [] });
			await flush();
			expect(screen.queryByRole('button')).toBeNull();
			expect(screen.queryByRole('navigation')).toBeNull();
			expect(document.querySelector('header')?.classList.contains('open')).toBe(false);
			await rerender({ items });
			expect(toggle().getAttribute('aria-expanded')).toBe('false');
			expect(screen.getByRole('navigation').dataset.open).toBe('false');
		});

		it('Escape and an outside click on a bar without items do nothing', async () => {
			const user = userEvent.setup();
			render(Navbar, { items: [], brand: textSnippet('kern') });
			expect(fireEvent.keyDown(document.querySelector('header') ?? document.body, { key: 'Escape' })).toBe(true);
			await user.click(document.body);
			expect(document.querySelector('header')?.classList.contains('open')).toBe(false);
		});
	});

	describe('actionsInMenu (#202)', () => {
		/** Two buttons; "Search" calls `close()` of the snippet argument, "Deutsch" does not. */
		const actions: Snippet<[NavbarActionsContext]> = createRawSnippet((ctx: () => NavbarActionsContext) => ({
			render: () => '<div><button type="button">Search</button><button type="button">Deutsch</button></div>',
			setup: (node: Element) => {
				node.querySelector('button')?.addEventListener('click', () => ctx().close());
			}
		}));
		const panelOf = (): HTMLElement => {
			const id = toggle().getAttribute('aria-controls') ?? '';
			const el = document.getElementById(id);
			if (!el) throw new Error('no panel');
			return el;
		};
		const button = (name: string): HTMLButtonElement => screen.getByRole<HTMLButtonElement>('button', { name });

		it('puts the links and the actions into the panel the menu button controls', () => {
			render(Navbar, { items, actions, actionsInMenu: true, brand: textSnippet('kern') });
			const panel = panelOf();
			expect(panel.tagName).toBe('DIV');
			expect(panel.dataset.open).toBe('false');
			const nav = screen.getByRole('navigation', { name: 'Main' });
			expect(panel.contains(nav)).toBe(true);
			expect(panel.querySelector('.actions')?.contains(button('Search'))).toBe(true);
			expect(panel.contains(document.querySelector('.brand'))).toBe(false);
			// DOM order: brand, links, actions, menu button
			const order: Element[] = [document.querySelector('.brand') ?? document.body, nav, button('Search'), toggle()];
			for (let i = 1; i < order.length; i++)
				expect(order[i - 1]?.compareDocumentPosition(order[i] ?? document.body)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
		});

		it.each([
			['false', false],
			['undefined', undefined]
		])('actionsInMenu %s keeps the actions in the bar', (_name, actionsInMenu) => {
			render(Navbar, { items, actions, actionsInMenu });
			const panel = panelOf();
			expect(panel.tagName).toBe('NAV');
			expect(panel.contains(button('Search'))).toBe(false);
		});

		it('without items the menu button shows for the actions, with no navigation landmark', () => {
			render(Navbar, { actions, actionsInMenu: true, menuLabel: 'Open menu', brand: textSnippet('kern') });
			expect(toggle('Open menu').getAttribute('aria-expanded')).toBe('false');
			expect(screen.queryByRole('navigation')).toBeNull();
			expect(document.querySelector('ul')).toBeNull();
			const id = toggle('Open menu').getAttribute('aria-controls') ?? '';
			expect(document.getElementById(id)?.contains(button('Search'))).toBe(true);
		});

		it('without actions it changes nothing: no items, no menu button (#131)', () => {
			render(Navbar, { actionsInMenu: true, brand: textSnippet('kern') });
			expect(screen.queryByRole('button')).toBeNull();
			expect(document.querySelector('.panel, nav')).toBeNull();
		});

		it('keyboard activation without links moves the focus to the first action; Escape returns it', async () => {
			narrowLayout();
			const user = userEvent.setup();
			render(Navbar, { actions, actionsInMenu: true });
			toggle().focus();
			await user.keyboard('{Enter}');
			await flush();
			expect(toggle().getAttribute('aria-expanded')).toBe('true');
			expect(document.activeElement).toBe(button('Search'));
			await user.tab();
			expect(document.activeElement).toBe(button('Deutsch'));
			await user.keyboard('{Escape}');
			expect(toggle().getAttribute('aria-expanded')).toBe('false');
			expect(document.activeElement).toBe(toggle());
		});

		it('keyboard activation with links still focuses the first link', async () => {
			narrowLayout();
			const user = userEvent.setup();
			render(Navbar, { items, actions, actionsInMenu: true });
			toggle().focus();
			await user.keyboard('{Enter}');
			await flush();
			expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Home' }));
		});

		it('close() from the snippet argument closes the panel and gives the focus to the menu button', async () => {
			narrowLayout();
			const user = userEvent.setup();
			render(Navbar, { actions, actionsInMenu: true });
			toggle().focus();
			await user.keyboard('{Enter}');
			await flush();
			expect(document.activeElement).toBe(button('Search'));
			await user.keyboard('{Enter}');
			await flush();
			expect(toggle().getAttribute('aria-expanded')).toBe('false');
			expect(document.activeElement).toBe(toggle());
		});

		it('a click on an action that does not call close() leaves the panel open; a link click closes it', async () => {
			narrowLayout();
			const user = userEvent.setup();
			render(Navbar, { items, actions, actionsInMenu: true });
			await user.click(toggle());
			await user.click(button('Deutsch'));
			expect(toggle().getAttribute('aria-expanded')).toBe('true');
			await user.click(screen.getByRole('link', { name: 'Docs' }));
			expect(toggle().getAttribute('aria-expanded')).toBe('false');
		});

		it('close() keeps the focus where it is when the action stays visible (wide widths)', async () => {
			// wide: the panel is part of the bar, the menu button is display: none
			vi.spyOn(Element.prototype, 'getClientRects').mockImplementation(function (this: Element) {
				return (this.classList.contains('toggle') ? [] : [{}]) as unknown as DOMRectList;
			});
			const user = userEvent.setup();
			render(Navbar, { actions, actionsInMenu: true });
			await user.click(toggle());
			await user.click(button('Search'));
			await flush();
			expect(toggle().getAttribute('aria-expanded')).toBe('false');
			expect(document.activeElement).toBe(button('Search'));
		});

		it('close() of the component closes the panel and does nothing while it is closed', async () => {
			const user = userEvent.setup();
			const { component } = render(Navbar, { items, actions, actionsInMenu: true });
			component.close();
			expect(toggle().getAttribute('aria-expanded')).toBe('false');
			await user.click(toggle());
			expect(toggle().getAttribute('aria-expanded')).toBe('true');
			expect(document.activeElement).toBe(toggle());
			component.close();
			await flush();
			expect(toggle().getAttribute('aria-expanded')).toBe('false');
			expect(document.activeElement).toBe(toggle());
		});

		it('the actions snippet gets close() also without actionsInMenu', async () => {
			const user = userEvent.setup();
			render(Navbar, { items, actions });
			await user.click(toggle());
			await user.click(button('Search'));
			expect(toggle().getAttribute('aria-expanded')).toBe('false');
		});

		it('Escape that an overlay inside an action handled (preventDefault) leaves the panel open', async () => {
			narrowLayout();
			const user = userEvent.setup();
			render(Navbar, { actions, actionsInMenu: true });
			await user.click(toggle());
			const inner = button('Deutsch');
			inner.addEventListener('keydown', (e) => {
				if (e.key === 'Escape') e.preventDefault();
			});
			inner.focus();
			await user.keyboard('{Escape}');
			expect(toggle().getAttribute('aria-expanded')).toBe('true');
			expect(document.activeElement).toBe(inner);
		});

		it('close() leaves the focus where the same handler moved it (a dialog it opened)', async () => {
			narrowLayout();
			const user = userEvent.setup();
			const outside = document.createElement('button');
			outside.textContent = 'Dialog';
			document.body.append(outside);
			try {
				const { component } = render(Navbar, { actions, actionsInMenu: true });
				toggle().focus();
				await user.keyboard('{Enter}');
				await flush();
				expect(document.activeElement).toBe(button('Search'));
				component.close();
				outside.focus();
				await flush();
				expect(toggle().getAttribute('aria-expanded')).toBe('false');
				expect(document.activeElement).toBe(outside);
			} finally {
				outside.remove();
			}
		});

		it('a link followed from the open panel by keyboard gives the focus to the menu button', async () => {
			narrowLayout();
			const user = userEvent.setup();
			render(Navbar, { items, actions, actionsInMenu: true });
			toggle().focus();
			await user.keyboard('{Enter}');
			await flush();
			expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Home' }));
			await user.keyboard('{Enter}');
			await flush();
			expect(toggle().getAttribute('aria-expanded')).toBe('false');
			expect(document.activeElement).toBe(toggle());
		});

		it('turning actionsInMenu off with items while open keeps the panel (now the nav) open, the actions in the bar', async () => {
			narrowLayout();
			const user = userEvent.setup();
			const { rerender } = render(Navbar, { items, actions, actionsInMenu: true });
			await user.click(toggle());
			await rerender({ actionsInMenu: false });
			const panel = panelOf();
			expect(panel.tagName).toBe('NAV');
			expect(panel.dataset.open).toBe('true');
			expect(panel.contains(button('Search'))).toBe(false);
			screen.getByRole('link', { name: 'Home' }).focus();
			await user.keyboard('{Escape}');
			expect(toggle().getAttribute('aria-expanded')).toBe('false');
			expect(document.activeElement).toBe(toggle());
		});

		it('turning actionsInMenu off without items removes the button and closes the panel', async () => {
			const user = userEvent.setup();
			const { rerender } = render(Navbar, { actions, actionsInMenu: true });
			await user.click(toggle());
			expect(document.querySelector('header')?.classList.contains('open')).toBe(true);
			await rerender({ actionsInMenu: false });
			await flush();
			expect(screen.queryByRole('button', { name: 'Menu' })).toBeNull();
			expect(document.querySelector('.panel')).toBeNull();
			expect(document.querySelector('header')?.classList.contains('open')).toBe(false);
			expect(button('Search')).toBeTruthy();
			await rerender({ actionsInMenu: true });
			expect(toggle().getAttribute('aria-expanded')).toBe('false');
		});
	});
});
