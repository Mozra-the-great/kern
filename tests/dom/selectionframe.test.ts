/**
 * SelectionFrame in jsdom (#233): the frame is placed in % of the picture; the keyboard route (a named, described,
 * focusable group; arrows move, Shift for the large step, Alt resizes, with a ratio too), the announcements (the
 * page's announcer when one is mounted, else the frame's own status region), pointer drags of the frame and of a
 * corner (computed from the rectangle at pointer-down, other pointers and buttons ignored), `bind:rect`,
 * `onchange` / `ondone`, `editable={false}` and `decorative`. jsdom has no layout: the layer's
 * `getBoundingClientRect` is stubbed to a 400 x 300 box at (100, 50), a quarter of the 1600 x 1200 picture.
 */
import { fireEvent as domFireEvent } from '@testing-library/dom';
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { tick } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SelectionFrame from '../../src/lib/components/SelectionFrame.svelte';
import { createAnnouncer, type Announcer } from '../../src/lib/components/announcer.js';
import type { SelectionRatio, SelectionRect } from '../../src/lib/components/selection.js';
import { de } from '../../src/lib/components/strings-de.js';
import { resetStrings, setStrings } from '../../src/lib/components/strings.js';
import { textSnippet } from './helpers.js';
import { reactive } from './reactive.svelte.js';

beforeEach(() => {
	vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
		return this.classList.contains('layer') ? DOMRect.fromRect({ x: 100, y: 50, width: 400, height: 300 }) : DOMRect.fromRect({});
	});
});

afterEach(() => {
	vi.restoreAllMocks();
	resetStrings();
});

type Props = {
	rect?: SelectionRect | undefined;
	frameWidth: number;
	frameHeight: number;
	ratio?: SelectionRatio | undefined;
	editable?: boolean | undefined;
	decorative?: boolean | undefined;
	step?: number | undefined;
	largeStep?: number | undefined;
	label?: string | undefined;
	hint?: string | undefined;
	valueText?: string | undefined;
	locale?: string | undefined;
	announcer?: Announcer | undefined;
	onchange?: ((rect: SelectionRect) => void) | undefined;
	ondone?: ((rect: SelectionRect) => void) | undefined;
};

const start: SelectionRect = { x: 400, y: 300, width: 800, height: 600 };

function setup(extra: Partial<Props> = {}) {
	const onchange = vi.fn<(rect: SelectionRect) => void>();
	const ondone = vi.fn<(rect: SelectionRect) => void>();
	const props = reactive<Props>({ rect: start, frameWidth: 1600, frameHeight: 1200, onchange, ondone, ...extra });
	render(SelectionFrame, props);
	return { props, onchange, ondone };
}

const frame = (): HTMLElement => document.querySelector<HTMLElement>('.box') as HTMLElement;
const handle = (corner: string): HTMLElement => document.querySelector<HTMLElement>(`[data-corner="${corner}"]`) as HTMLElement;
const placed = (): string[] => {
	const s = frame().style;
	return [s.left, s.top, s.width, s.height];
};
const described = (): string =>
	(frame().getAttribute('aria-describedby') ?? '')
		.split(' ')
		.map((id) => document.getElementById(id)?.textContent ?? '')
		.join(' | ');
const own = (): string => document.querySelector('.live')?.textContent ?? '';

function pointer(type: string, init: { id?: number; x?: number; y?: number; button?: number; pointerType?: string } = {}): MouseEvent {
	const event = new MouseEvent(type, {
		bubbles: true,
		cancelable: true,
		clientX: init.x ?? 0,
		clientY: init.y ?? 0,
		button: init.button ?? 0
	});
	Object.defineProperty(event, 'pointerId', { value: init.id ?? 1 });
	Object.defineProperty(event, 'pointerType', { value: init.pointerType ?? 'mouse' });
	return event;
}

describe('SelectionFrame', () => {
	it('places the frame in % of the picture and names and describes it as a focusable group', () => {
		setup();
		const group = screen.getByRole('group', { name: 'Selection' });
		expect(group).toBe(frame());
		expect(group.tabIndex).toBe(0);
		expect(placed()).toEqual(['25%', '25%', '50%', '50%']);
		expect(described()).toBe(
			'800 by 600 pixels, 400 from the left, 300 from the top | Arrow keys move the selection by 1 pixels, with Shift by 10. Alt and an arrow key change its size.'
		);
		expect(document.querySelectorAll('[data-corner]')).toHaveLength(4);
		for (const h of document.querySelectorAll('[data-corner]')) expect(h.getAttribute('aria-hidden')).toBe('true');
		expect(document.querySelector('.k-selection-frame')?.classList.contains('overlay')).toBe(true);
	});

	it('shows the whole picture without a rect, and a rect that sticks out clamped', async () => {
		const { props } = setup({ rect: undefined });
		expect(placed()).toEqual(['0%', '0%', '100%', '100%']);
		props.rect = { x: 1500, y: -40, width: 400.4, height: 0 };
		await tick();
		expect(placed().slice(0, 3)).toEqual(['75%', '0%', '25%']);
		// one pixel of 1200
		expect(Number.parseFloat(placed()[3] ?? '')).toBeCloseTo(100 / 1200, 5);
	});

	it('renders the picture inside and is then no overlay', () => {
		render(SelectionFrame, { frameWidth: 10, frameHeight: 10, children: textSnippet('Picture') });
		expect(screen.getByText('Picture').closest('.picture')).toBeTruthy();
		expect(document.querySelector('.k-selection-frame')?.classList.contains('overlay')).toBe(false);
	});

	it('moves with the arrow keys, by the large step with Shift, and stops at the edges', async () => {
		const user = userEvent.setup();
		const { props, onchange, ondone } = setup();
		await user.tab();
		expect(document.activeElement).toBe(frame());
		await user.keyboard('{ArrowRight}');
		expect(props.rect).toEqual({ x: 401, y: 300, width: 800, height: 600 });
		expect(onchange).toHaveBeenLastCalledWith({ x: 401, y: 300, width: 800, height: 600 });
		expect(ondone).toHaveBeenLastCalledWith({ x: 401, y: 300, width: 800, height: 600 });
		await user.keyboard('{Shift>}{ArrowDown}{/Shift}');
		expect(props.rect).toEqual({ x: 401, y: 310, width: 800, height: 600 });
		await user.keyboard('{ArrowLeft}{ArrowUp}');
		expect(props.rect).toEqual({ x: 400, y: 309, width: 800, height: 600 });
		props.rect = { x: 0, y: 0, width: 800, height: 600 };
		await tick();
		onchange.mockClear();
		ondone.mockClear();
		await user.keyboard('{ArrowLeft}{ArrowUp}');
		expect(props.rect).toEqual({ x: 0, y: 0, width: 800, height: 600 });
		expect(onchange).not.toHaveBeenCalled();
		expect(ondone).not.toHaveBeenCalled();
	});

	it('resizes with Alt and an arrow key, from the right and bottom edges, keeping a ratio', async () => {
		const user = userEvent.setup();
		const { props } = setup({ step: 2, largeStep: 20 });
		frame().focus();
		await user.keyboard('{Alt>}{ArrowRight}{/Alt}');
		expect(props.rect).toEqual({ x: 400, y: 300, width: 802, height: 600 });
		await user.keyboard('{Alt>}{Shift>}{ArrowUp}{/Shift}{/Alt}');
		expect(props.rect).toEqual({ x: 400, y: 300, width: 802, height: 580 });
		props.ratio = { width: 4, height: 3 };
		props.rect = start;
		await tick();
		await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
		// 602 high asks for 802.7 wide: 803, which is 602.25 high at 4:3.
		expect(props.rect).toEqual({ x: 400, y: 300, width: 803, height: 602 });
		await user.keyboard('{Alt>}{ArrowLeft}{/Alt}');
		expect(props.rect).toEqual({ x: 400, y: 300, width: 801, height: 601 });
	});

	it('leaves other keys and shortcuts with Ctrl or Meta alone', () => {
		const { onchange } = setup();
		for (const init of [{ key: 'Enter' }, { key: 'a' }, { key: 'ArrowRight', ctrlKey: true }, { key: 'ArrowRight', metaKey: true }]) {
			expect(domFireEvent.keyDown(frame(), init)).toBe(true);
		}
		expect(onchange).not.toHaveBeenCalled();
		expect(domFireEvent.keyDown(frame(), { key: 'ArrowRight' })).toBe(false);
	});

	it('announces the result in its own status region when the page has no announcer', async () => {
		const user = userEvent.setup();
		const announcer = createAnnouncer();
		setup({ announcer, rect: { x: 0, y: 0, width: 10, height: 10 } });
		expect(screen.getByRole('status')).toBeTruthy();
		frame().focus();
		await user.keyboard('{ArrowRight}');
		expect(own()).toBe('10 by 10 pixels, 1 from the left, 0 from the top');
		expect(announcer.polite).toBe('');
	});

	it('announces through the page announcer when one is mounted, and has no region of its own then', async () => {
		const user = userEvent.setup();
		const announcer = createAnnouncer();
		const host = announcer.attach();
		setup({ announcer, valueText: '{x}/{y} {width}x{height}', locale: 'de' });
		await tick();
		expect(screen.queryByRole('status')).toBeNull();
		frame().focus();
		await user.keyboard('{Alt>}{Shift>}{ArrowRight}{/Shift}{/Alt}');
		expect(announcer.polite).toBe('400/300 810x600');
		host.release();
		announcer.clear();
	});

	it('falls back to the default number format for a locale the browser does not know, instead of failing to render (#234)', () => {
		setup({ locale: 'not a locale!' });
		expect(screen.getByRole('group', { name: 'Selection' })).toBeTruthy();
		expect(described()).toContain('800 by 600 pixels, 400 from the left, 300 from the top');
	});

	it('readonly toggled mid-drag: a drag by a handle ends quietly and the next drag works (#234)', async () => {
		const { props, onchange, ondone } = setup();
		const corner = handle('bottom-right');
		corner.dispatchEvent(pointer('pointerdown', { x: 300, y: 200 }));
		corner.dispatchEvent(pointer('pointermove', { x: 350, y: 250 }));
		expect(onchange).toHaveBeenCalledTimes(1);
		props.editable = false;
		await tick();
		// The handle has left the DOM: its pointerup never arrives, and moves of the captured pointer change nothing.
		expect(corner.isConnected).toBe(false);
		frame().dispatchEvent(pointer('pointermove', { x: 450, y: 300 }));
		expect(onchange).toHaveBeenCalledTimes(1);
		expect(ondone).not.toHaveBeenCalled();
		expect(document.querySelector('.k-selection-frame')?.classList.contains('dragging')).toBe(false);
		const kept = props.rect;
		props.editable = true;
		await tick();
		expect(props.rect).toEqual(kept);
		// Not stuck: a new drag starts and ends.
		frame().dispatchEvent(pointer('pointerdown', { id: 2, x: 200, y: 150 }));
		frame().dispatchEvent(pointer('pointermove', { id: 2, x: 210, y: 150 }));
		frame().dispatchEvent(pointer('pointerup', { id: 2, x: 210, y: 150 }));
		expect(ondone).toHaveBeenCalledOnce();
	});

	it('readonly toggled mid-drag: a drag of the frame releases its pointer capture and fires nothing more (#234)', async () => {
		const { props, onchange, ondone } = setup();
		const box = frame();
		vi.spyOn(Element.prototype, 'hasPointerCapture').mockReturnValue(true);
		const release = vi.spyOn(Element.prototype, 'releasePointerCapture');
		box.dispatchEvent(pointer('pointerdown', { x: 200, y: 150 }));
		props.editable = false;
		await tick();
		expect(release).toHaveBeenCalledWith(1);
		expect(release.mock.contexts[0]).toBe(box);
		box.dispatchEvent(pointer('pointermove', { x: 300, y: 150 }));
		box.dispatchEvent(pointer('pointerup', { x: 300, y: 150 }));
		expect(onchange).not.toHaveBeenCalled();
		expect(ondone).not.toHaveBeenCalled();
	});

	it('formats the pixels for the locale', () => {
		setup({ rect: { x: 1234, y: 0, width: 1, height: 1 }, frameWidth: 5000, locale: 'de-DE' });
		expect(described()).toContain('1.234 from the left');
	});

	it('moves with a pointer drag inside, from the rectangle at pointer-down, and reports the end once', async () => {
		const { props, onchange, ondone } = setup();
		const box = frame();
		box.dispatchEvent(pointer('pointerdown', { x: 200, y: 150 }));
		expect(document.activeElement).toBe(box);
		box.dispatchEvent(pointer('pointermove', { x: 210, y: 140 }));
		await tick();
		// 10 screen pixels are 40 pixels of the picture.
		expect(props.rect).toEqual({ x: 440, y: 260, width: 800, height: 600 });
		box.dispatchEvent(pointer('pointermove', { x: 205, y: 150 }));
		expect(props.rect).toEqual({ x: 420, y: 300, width: 800, height: 600 });
		expect(onchange).toHaveBeenCalledTimes(2);
		box.dispatchEvent(pointer('pointermove', { x: 300, y: 300, id: 2 }));
		box.dispatchEvent(pointer('pointerup', { id: 2 }));
		expect(ondone).not.toHaveBeenCalled();
		box.dispatchEvent(pointer('pointerup', { x: 205, y: 150 }));
		expect(ondone).toHaveBeenCalledExactlyOnceWith({ x: 420, y: 300, width: 800, height: 600 });
		await tick();
		expect(document.querySelector('.k-selection-frame')?.classList.contains('dragging')).toBe(false);
		box.dispatchEvent(pointer('pointermove', { x: 400, y: 300 }));
		expect(props.rect).toEqual({ x: 420, y: 300, width: 800, height: 600 });
	});

	it('resizes with a corner, turns over past the fixed corner and keeps a ratio', async () => {
		const { props, ondone } = setup();
		const corner = handle('bottom-right');
		corner.dispatchEvent(pointer('pointerdown', { x: 300, y: 200 }));
		await tick();
		expect(document.querySelector('.k-selection-frame')?.classList.contains('dragging')).toBe(true);
		// (450, 275) on screen is (1400, 900) in the picture.
		corner.dispatchEvent(pointer('pointermove', { x: 450, y: 275 }));
		expect(props.rect).toEqual({ x: 400, y: 300, width: 1000, height: 600 });
		// (150, 100) is (200, 200): above and left of the fixed corner (400, 300).
		corner.dispatchEvent(pointer('pointermove', { x: 150, y: 100 }));
		expect(props.rect).toEqual({ x: 200, y: 200, width: 200, height: 100 });
		corner.dispatchEvent(pointer('lostpointercapture'));
		expect(ondone).toHaveBeenCalledExactlyOnceWith({ x: 200, y: 200, width: 200, height: 100 });

		props.ratio = { width: 1, height: 1 };
		const topLeft = handle('top-left');
		topLeft.dispatchEvent(pointer('pointerdown', { x: 150, y: 100, pointerType: 'touch' }));
		// (100, 50) is (0, 0); the fixed corner is (400, 300): 400 x 300 asked, the 300 pixels above it allow 300 x 300.
		topLeft.dispatchEvent(pointer('pointermove', { x: 100, y: 50, pointerType: 'touch' }));
		expect(props.rect).toEqual({ x: 100, y: 0, width: 300, height: 300 });
		topLeft.dispatchEvent(pointer('pointercancel', { pointerType: 'touch' }));
		expect(ondone).toHaveBeenLastCalledWith({ x: 100, y: 0, width: 300, height: 300 });
	});

	it('ignores other mouse buttons, a click without a move and a layer without a size', () => {
		const { onchange, ondone } = setup();
		const box = frame();
		box.dispatchEvent(pointer('pointerdown', { button: 2 }));
		box.dispatchEvent(pointer('pointermove', { x: 300 }));
		box.dispatchEvent(pointer('pointerdown'));
		box.dispatchEvent(pointer('pointerup'));
		expect(onchange).not.toHaveBeenCalled();
		expect(ondone).not.toHaveBeenCalled();
		vi.mocked(Element.prototype.getBoundingClientRect).mockImplementation(() => DOMRect.fromRect({}));
		box.dispatchEvent(pointer('pointerdown'));
		box.dispatchEvent(pointer('pointermove', { x: 300, y: 300 }));
		box.dispatchEvent(pointer('pointerup'));
		expect(onchange).not.toHaveBeenCalled();
	});

	it('only shows the frame when it is not editable: an image named by its value, no handles, no keys, no drags', async () => {
		const user = userEvent.setup();
		const { onchange } = setup({ editable: false });
		const img = screen.getByRole('img', { name: 'Selection: 800 by 600 pixels, 400 from the left, 300 from the top' });
		expect(img.tabIndex).toBe(-1);
		expect(document.querySelectorAll('[data-corner]')).toHaveLength(0);
		expect(screen.queryByRole('status')).toBeNull();
		domFireEvent.keyDown(img, { key: 'ArrowRight' });
		img.dispatchEvent(pointer('pointerdown', { x: 200, y: 150 }));
		img.dispatchEvent(pointer('pointermove', { x: 300, y: 150 }));
		await user.tab();
		expect(document.activeElement).toBe(document.body);
		expect(onchange).not.toHaveBeenCalled();
	});

	it('is hidden from assistive technology when decorative, but a pointer still drags it', () => {
		const announcer = createAnnouncer();
		const { props, ondone } = setup({ decorative: true, announcer });
		expect(document.querySelector('.layer')?.getAttribute('aria-hidden')).toBe('true');
		expect(frame().hasAttribute('role')).toBe(false);
		expect(frame().hasAttribute('tabindex')).toBe(false);
		expect(frame().hasAttribute('aria-label')).toBe(false);
		expect(screen.queryByRole('status')).toBeNull();
		domFireEvent.keyDown(frame(), { key: 'ArrowRight' });
		expect(props.rect).toEqual(start);
		frame().dispatchEvent(pointer('pointerdown', { x: 200, y: 150 }));
		frame().dispatchEvent(pointer('pointermove', { x: 300, y: 150 }));
		frame().dispatchEvent(pointer('pointerup', { x: 300, y: 150 }));
		expect(props.rect).toEqual({ x: 800, y: 300, width: 800, height: 600 });
		expect(ondone).toHaveBeenCalledOnce();
		expect(document.activeElement).toBe(document.body);
		expect(announcer.polite).toBe('');
	});

	it('takes its texts from the catalogue, in German too, and from props', async () => {
		setStrings(de);
		const { props } = setup();
		await tick();
		expect(screen.getByRole('group', { name: 'Auswahl' })).toBeTruthy();
		expect(described()).toBe(
			'800 mal 600 Pixel, 400 von links, 300 von oben | Pfeiltasten verschieben die Auswahl um 1 Pixel, mit Umschalt um 10. Alt und eine Pfeiltaste ändern ihre Größe.'
		);
		props.label = 'Crop';
		props.hint = 'Keys: {step}/{largeStep}';
		await tick();
		expect(screen.getByRole('group', { name: 'Crop' })).toBeTruthy();
		expect(described()).toContain('Keys: 1/10');
	});
});
