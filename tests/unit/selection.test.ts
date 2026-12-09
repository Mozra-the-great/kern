import { describe, expect, it } from 'vitest';
import {
	SELECTION_CORNERS,
	SELECTION_MAX_SIDE,
	centredRatioRect,
	clampRect,
	dragCorner,
	isSelectionRect,
	moveRect,
	setSide,
	stepSide,
	wholeRect,
	type SelectionCorner,
	type SelectionRatio,
	type SelectionRect
} from '../../src/lib/components/selection.js';

/** A seeded generator (mulberry32): the property tests below draw the same cases on every run. */
function random(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
/** A whole number from `low` to `high`, both included. */
function whole(next: () => number, low: number, high: number): number {
	return low + Math.floor(next() * (high - low + 1));
}
/** A rectangle inside a `fw` x `fh` frame. */
function inside(next: () => number, fw: number, fh: number): SelectionRect {
	const width = whole(next, 1, fw);
	const height = whole(next, 1, fh);
	return { x: whole(next, 0, fw - width), y: whole(next, 0, fh - height), width, height };
}

/** Whole pixels, at least one pixel, inside the frame. */
function expectInFrame(r: SelectionRect, fw: number, fh: number): void {
	for (const n of [r.x, r.y, r.width, r.height]) expect(Number.isInteger(n), JSON.stringify(r)).toBe(true);
	expect(r.width).toBeGreaterThanOrEqual(1);
	expect(r.height).toBeGreaterThanOrEqual(1);
	expect(r.x).toBeGreaterThanOrEqual(0);
	expect(r.y).toBeGreaterThanOrEqual(0);
	expect(r.x + r.width).toBeLessThanOrEqual(fw);
	expect(r.y + r.height).toBeLessThanOrEqual(fh);
}

/**
 * The height that `width` has at `ratio`, unless it would be less than a pixel, or the frame is too narrow or too low
 * for a rectangle of the ratio that is a pixel on both sides (then the frame wins).
 */
function expectRatio(r: SelectionRect, ratio: SelectionRatio, fw: number, fh: number): void {
	if (r.height <= 1 || (fh * ratio.width) / ratio.height < 1 || (fw * ratio.height) / ratio.width < 1) return;
	expect(Math.abs(r.height - (r.width * ratio.height) / ratio.width), JSON.stringify({ r, ratio })).toBeLessThanOrEqual(0.5);
}

describe('isSelectionRect and wholeRect', () => {
	it('accepts four finite numbers', () => {
		expect(isSelectionRect({ x: 0, y: 0, width: 1, height: 1 })).toBe(true);
		expect(isSelectionRect({ x: -3, y: 7.5, width: 99, height: 0 })).toBe(true);
	});
	it('refuses everything else', () => {
		for (const value of [
			null,
			undefined,
			'rect',
			7,
			[],
			{},
			{ x: 0, y: 0, width: 1 },
			{ x: '0', y: 0, width: 1, height: 1 },
			{ x: 0, y: 0, width: Number.NaN, height: 1 },
			{ x: 0, y: 0, width: 1, height: Number.POSITIVE_INFINITY }
		]) {
			expect(isSelectionRect(value), JSON.stringify(value)).toBe(false);
		}
	});
	it('makes the whole frame, in whole pixels of at least one', () => {
		expect(wholeRect(640, 480)).toEqual({ x: 0, y: 0, width: 640, height: 480 });
		expect(wholeRect(10.6, 0)).toEqual({ x: 0, y: 0, width: 11, height: 1 });
		expect(wholeRect(Number.NaN, -5)).toEqual({ x: 0, y: 0, width: 1, height: 1 });
	});
	it('takes a frame side above a million pixels, or infinite, as a million', () => {
		expect(SELECTION_MAX_SIDE).toBe(1_000_000);
		expect(wholeRect(5e7, Number.POSITIVE_INFINITY)).toEqual({ x: 0, y: 0, width: 1_000_000, height: 1_000_000 });
		expect(clampRect({ x: 2 ** 60, y: 0, width: 10, height: 10 }, 2 ** 60, 10)).toEqual({ x: 999_990, y: 0, width: 10, height: 10 });
	});
	it('lists the four corners', () => {
		expect(SELECTION_CORNERS).toEqual(['top-left', 'top-right', 'bottom-left', 'bottom-right']);
	});
});

describe('clampRect', () => {
	it('leaves a rectangle that fits as it is, edges included', () => {
		expect(clampRect({ x: 2, y: 3, width: 4, height: 5 }, 10, 10)).toEqual({ x: 2, y: 3, width: 4, height: 5 });
		expect(clampRect({ x: 6, y: 5, width: 4, height: 5 }, 10, 10)).toEqual({ x: 6, y: 5, width: 4, height: 5 });
		expect(clampRect(wholeRect(10, 7), 10, 7)).toEqual(wholeRect(10, 7));
	});
	it('makes the sides at least one pixel and at most the frame', () => {
		expect(clampRect({ x: 0, y: 0, width: 0, height: -5 }, 10, 8)).toEqual({ x: 0, y: 0, width: 1, height: 1 });
		expect(clampRect({ x: 0, y: 0, width: 11, height: 9 }, 10, 8)).toEqual(wholeRect(10, 8));
	});
	it('pulls a rectangle back inside, one pixel past an edge or far past it', () => {
		expect(clampRect({ x: 7, y: 6, width: 4, height: 3 }, 10, 8)).toEqual({ x: 6, y: 5, width: 4, height: 3 });
		expect(clampRect({ x: -1, y: -100, width: 4, height: 3 }, 10, 8)).toEqual({ x: 0, y: 0, width: 4, height: 3 });
		expect(clampRect({ x: 1000, y: 1000, width: 4, height: 3 }, 10, 8)).toEqual({ x: 6, y: 5, width: 4, height: 3 });
	});
	it('rounds to whole pixels', () => {
		expect(clampRect({ x: 1.4, y: 1.6, width: 2.4, height: 2.6 }, 10, 10)).toEqual({ x: 1, y: 2, width: 2, height: 3 });
	});
	it('replaces what is not a number: a position by 0, a size by the frame', () => {
		expect(clampRect({ x: Number.NaN, y: Number.POSITIVE_INFINITY, width: Number.NaN, height: 4 }, 10, 8)).toEqual({
			x: 0,
			y: 0,
			width: 10,
			height: 4
		});
	});
	it('takes a frame of less than a pixel or of no number as one pixel', () => {
		expect(clampRect({ x: 3, y: 3, width: 3, height: 3 }, 0, Number.NaN)).toEqual({ x: 0, y: 0, width: 1, height: 1 });
	});
	it('is idempotent and always inside the frame (seeded random input)', () => {
		const next = random(1);
		for (let n = 0; n < 500; n++) {
			const fw = whole(next, 1, 3000);
			const fh = whole(next, 1, 3000);
			const r = { x: (next() - 0.3) * 4000, y: (next() - 0.3) * 4000, width: (next() - 0.1) * 4000, height: (next() - 0.1) * 4000 };
			const c = clampRect(r, fw, fh);
			expectInFrame(c, fw, fh);
			expect(clampRect(c, fw, fh)).toEqual(c);
		}
	});
});

describe('moveRect', () => {
	it('moves by whole pixels and keeps the size', () => {
		expect(moveRect({ x: 2, y: 2, width: 3, height: 3 }, 1, -1, 10, 10)).toEqual({ x: 3, y: 1, width: 3, height: 3 });
		expect(moveRect({ x: 2, y: 2, width: 3, height: 3 }, 0.6, 1.4, 10, 10)).toEqual({ x: 3, y: 3, width: 3, height: 3 });
	});
	it('stops at the edges', () => {
		expect(moveRect({ x: 2, y: 2, width: 3, height: 3 }, -50, 50, 10, 10)).toEqual({ x: 0, y: 7, width: 3, height: 3 });
		expect(moveRect(wholeRect(10, 10), 5, 5, 10, 10)).toEqual(wholeRect(10, 10));
	});
	it('takes a step that is not a number as none', () => {
		expect(moveRect({ x: 2, y: 2, width: 3, height: 3 }, Number.NaN, 1, 10, 10)).toEqual({ x: 2, y: 3, width: 3, height: 3 });
	});
	it('keeps the size, stays inside and moves as far as the frame allows (seeded random moves)', () => {
		const next = random(2);
		for (let n = 0; n < 500; n++) {
			const fw = whole(next, 1, 2000);
			const fh = whole(next, 1, 2000);
			const r = inside(next, fw, fh);
			const dx = whole(next, -2500, 2500);
			const dy = whole(next, -2500, 2500);
			const m = moveRect(r, dx, dy, fw, fh);
			expectInFrame(m, fw, fh);
			expect([m.width, m.height]).toEqual([r.width, r.height]);
			expect(m.x).toBe(Math.min(fw - r.width, Math.max(0, r.x + dx)));
			expect(m.y).toBe(Math.min(fh - r.height, Math.max(0, r.y + dy)));
		}
	});
});

describe('dragCorner', () => {
	const r: SelectionRect = { x: 20, y: 20, width: 40, height: 30 };
	it('keeps the opposite corner and puts the dragged one at the pointer', () => {
		expect(dragCorner(r, 'bottom-right', 70, 60, 100, 100)).toEqual({ x: 20, y: 20, width: 50, height: 40 });
		expect(dragCorner(r, 'top-left', 10, 5, 100, 100)).toEqual({ x: 10, y: 5, width: 50, height: 45 });
		expect(dragCorner(r, 'top-right', 90, 30, 100, 100)).toEqual({ x: 20, y: 30, width: 70, height: 20 });
		expect(dragCorner(r, 'bottom-left', 0, 100, 100, 100)).toEqual({ x: 0, y: 20, width: 60, height: 80 });
	});
	it('turns the rectangle over when dragged past the fixed corner', () => {
		// The fixed corner of bottom-right is (20, 20); the pointer at (5, 10) is above and left of it.
		expect(dragCorner(r, 'bottom-right', 5, 10, 100, 100)).toEqual({ x: 5, y: 10, width: 15, height: 10 });
		// The fixed corner of top-left is (60, 50).
		expect(dragCorner(r, 'top-left', 80, 90, 100, 100)).toEqual({ x: 60, y: 50, width: 20, height: 40 });
	});
	it('stops at the frame and never gets smaller than a pixel', () => {
		expect(dragCorner(r, 'bottom-right', 500, -500, 100, 100)).toEqual({ x: 20, y: 0, width: 80, height: 20 });
		expect(dragCorner(r, 'bottom-right', 20, 20, 100, 100)).toEqual({ x: 20, y: 20, width: 1, height: 1 });
	});
	it('keeps a ratio: the larger asked size wins, then the room cuts it back', () => {
		const square = { width: 1, height: 1 };
		expect(dragCorner(r, 'bottom-right', 70, 40, 100, 100, square)).toEqual({ x: 20, y: 20, width: 50, height: 50 });
		expect(dragCorner(r, 'bottom-right', 30, 90, 100, 100, square)).toEqual({ x: 20, y: 20, width: 70, height: 70 });
		// Only 80 pixels to the right of x = 20, and the frame is 60 high: 40 below y = 20.
		expect(dragCorner(r, 'bottom-right', 100, 100, 100, 60, square)).toEqual({ x: 20, y: 20, width: 40, height: 40 });
		expect(dragCorner(r, 'top-left', 0, 0, 100, 100, { width: 16, height: 9 })).toEqual({ x: 0, y: 16, width: 60, height: 34 });
	});
	it('ignores a ratio that is not usable', () => {
		expect(dragCorner(r, 'bottom-right', 70, 60, 100, 100, { width: 0, height: 1 })).toEqual({ x: 20, y: 20, width: 50, height: 40 });
		expect(dragCorner(r, 'bottom-right', 70, 60, 100, 100, { width: Number.NaN, height: 1 })).toEqual({
			x: 20,
			y: 20,
			width: 50,
			height: 40
		});
	});
	it('takes a pointer position that is not a number as the fixed corner', () => {
		expect(dragCorner(r, 'bottom-right', Number.NaN, Number.NaN, 100, 100)).toEqual({ x: 20, y: 20, width: 1, height: 1 });
	});

	/** The corner that stays while `corner` is dragged. */
	function fixedOf(rect: SelectionRect, corner: SelectionCorner): [number, number] {
		return [corner.endsWith('left') ? rect.x + rect.width : rect.x, corner.startsWith('top') ? rect.y + rect.height : rect.y];
	}
	/** The corners of `rect`. */
	function cornersOf(rect: SelectionRect): string[] {
		const xs = [rect.x, rect.x + rect.width];
		const ys = [rect.y, rect.y + rect.height];
		return xs.flatMap((x) => ys.map((y) => `${x},${y}`));
	}

	it('stays inside the frame and keeps the fixed corner without a ratio (seeded random drags)', () => {
		const next = random(3);
		for (let n = 0; n < 1000; n++) {
			const fw = whole(next, 1, 1500);
			const fh = whole(next, 1, 1500);
			const from = inside(next, fw, fh);
			const corner = SELECTION_CORNERS[whole(next, 0, 3)];
			const x = whole(next, -200, fw + 200);
			const y = whole(next, -200, fh + 200);
			const d = dragCorner(from, corner, x, y, fw, fh);
			expectInFrame(d, fw, fh);
			const [fx, fy] = fixedOf(from, corner);
			const tx = Math.min(fw, Math.max(0, x));
			const ty = Math.min(fh, Math.max(0, y));
			// The pointer is a corner, too, unless it is less than a pixel away from the fixed one on an axis.
			if (tx !== fx && ty !== fy) {
				expect(cornersOf(d)).toContain(`${fx},${fy}`);
				expect(cornersOf(d)).toContain(`${tx},${ty}`);
			}
		}
	});

	it('keeps a ratio on every corner, stays inside and keeps the fixed corner where there is room (seeded random drags)', () => {
		const next = random(4);
		for (let n = 0; n < 1000; n++) {
			const fw = whole(next, 1, 1500);
			const fh = whole(next, 1, 1500);
			const from = inside(next, fw, fh);
			const corner = SELECTION_CORNERS[whole(next, 0, 3)];
			const ratio = { width: whole(next, 1, 21), height: whole(next, 1, 21) };
			const x = whole(next, -200, fw + 200);
			const y = whole(next, -200, fh + 200);
			const d = dragCorner(from, corner, x, y, fw, fh, ratio);
			expectInFrame(d, fw, fh);
			expectRatio(d, ratio, fw, fh);
			const [fx, fy] = fixedOf(from, corner);
			const tx = Math.min(fw, Math.max(0, x));
			const ty = Math.min(fh, Math.max(0, y));
			const roomX = tx >= fx ? fw - fx : fx;
			const roomY = ty >= fy ? fh - fy : fy;
			// With at least a pixel of room on both axes (and a ratio that does not need more height than there is), the fixed corner stays.
			if (roomX >= 1 && roomY >= 1 && d.height <= roomY) expect(cornersOf(d)).toContain(`${fx},${fy}`);
		}
	});
});

describe('setSide', () => {
	const r: SelectionRect = { x: 10, y: 10, width: 40, height: 30 };
	it('sets one side without a ratio and leaves the other', () => {
		expect(setSide(r, 'width', 60, 100, 100)).toEqual({ x: 10, y: 10, width: 60, height: 30 });
		expect(setSide(r, 'height', 5.4, 100, 100)).toEqual({ x: 10, y: 10, width: 40, height: 5 });
	});
	it('moves the rectangle back inside when it no longer fits where it is', () => {
		expect(setSide(r, 'width', 95, 100, 100)).toEqual({ x: 5, y: 10, width: 95, height: 30 });
		expect(setSide(r, 'width', 500, 100, 100)).toEqual({ x: 0, y: 10, width: 100, height: 30 });
	});
	it('lets the other side follow a ratio', () => {
		const sixteenNine = { width: 16, height: 9 };
		expect(setSide(r, 'width', 64, 100, 100, sixteenNine)).toEqual({ x: 10, y: 10, width: 64, height: 36 });
		expect(setSide(r, 'height', 18, 100, 100, sixteenNine)).toEqual({ x: 10, y: 10, width: 32, height: 18 });
	});
	it('cuts both sides back to the largest rectangle of the ratio that fits', () => {
		expect(setSide(r, 'height', 500, 100, 60, { width: 1, height: 1 })).toEqual({ x: 10, y: 0, width: 60, height: 60 });
		expect(setSide({ ...r, x: 80 }, 'height', 500, 100, 60, { width: 1, height: 1 })).toEqual({ x: 40, y: 0, width: 60, height: 60 });
		expect(setSide(r, 'width', 0, 100, 100, { width: 1, height: 1 })).toEqual({ x: 10, y: 10, width: 1, height: 1 });
	});
	it('keeps the side as it is for a value that is not a number', () => {
		expect(setSide(r, 'width', Number.NaN, 100, 100)).toEqual(r);
		expect(setSide(r, 'width', Number.NaN, 100, 100, { width: 1, height: 1 })).toEqual({ x: 10, y: 10, width: 40, height: 40 });
	});
	it('stays inside the frame and keeps the ratio (seeded random input)', () => {
		const next = random(5);
		for (let n = 0; n < 1000; n++) {
			const fw = whole(next, 1, 1500);
			const fh = whole(next, 1, 1500);
			const from = inside(next, fw, fh);
			const ratio = { width: whole(next, 1, 21), height: whole(next, 1, 21) };
			const which = next() < 0.5 ? 'width' : 'height';
			const value = whole(next, -10, 2000);
			const s = setSide(from, which, value, fw, fh, ratio);
			expectInFrame(s, fw, fh);
			expectRatio(s, ratio, fw, fh);
			const free = setSide(from, which, value, fw, fh);
			expectInFrame(free, fw, fh);
			expect(free[which]).toBe(Math.min(which === 'width' ? fw : fh, Math.max(1, value)));
		}
	});
});

describe('stepSide', () => {
	const r: SelectionRect = { x: 10, y: 10, width: 40, height: 30 };
	it('grows and shrinks one side by a step', () => {
		expect(stepSide(r, 'width', 1, 100, 100)).toEqual({ x: 10, y: 10, width: 41, height: 30 });
		expect(stepSide(r, 'height', -10, 100, 100)).toEqual({ x: 10, y: 10, width: 40, height: 20 });
	});
	it('takes the last pixels when the step is larger than what is left, and stops there', () => {
		expect(stepSide({ x: 0, y: 0, width: 95, height: 10 }, 'width', 10, 100, 100)).toEqual({ x: 0, y: 0, width: 100, height: 10 });
		expect(stepSide({ x: 0, y: 0, width: 100, height: 10 }, 'width', 10, 100, 100)).toEqual({ x: 0, y: 0, width: 100, height: 10 });
		expect(stepSide({ x: 0, y: 0, width: 5, height: 10 }, 'width', -10, 100, 100)).toEqual({ x: 0, y: 0, width: 1, height: 10 });
		expect(stepSide({ x: 0, y: 0, width: 1, height: 10 }, 'width', -1, 100, 100)).toEqual({ x: 0, y: 0, width: 1, height: 10 });
	});
	it('does not get stuck where a ratio rounds the asked size back', () => {
		// At 1:100 a height of 101 is still one pixel wide, so 100 high: the step goes on to 150 (1.5 rounds to 2).
		const tall = { width: 1, height: 100 };
		expect(stepSide({ x: 0, y: 0, width: 1, height: 100 }, 'height', 1, 10, 1000, tall)).toEqual({ x: 0, y: 0, width: 2, height: 200 });
	});
	it('returns at once when the side is as large as the ratio allows, even in the largest frame (#234)', () => {
		const square = { width: 1, height: 1 };
		// A square in a wide frame: its height is the frame's, so the width cannot grow any further.
		const full = { x: 0, y: 0, width: 1_000_000, height: 1_000_000 };
		const started = performance.now();
		expect(stepSide(full, 'width', 1, 5e7, 5e7, square)).toEqual(full);
		expect(stepSide({ x: 0, y: 0, width: 10, height: 10 }, 'width', 1, 2 ** 60, 10, square)).toEqual({ x: 0, y: 0, width: 10, height: 10 });
		expect(stepSide({ x: 0, y: 0, width: 1, height: 1 }, 'height', -1, 2 ** 60, 2 ** 60, square)).toEqual({
			x: 0,
			y: 0,
			width: 1,
			height: 1
		});
		expect(performance.now() - started).toBeLessThan(250);
	});
	it('finds the same step as trying every step in turn (seeded random steps)', () => {
		/** The step search as a plain loop: the first value from + k * by that moves the side, else the end of the range. */
		function linear(
			r: SelectionRect,
			which: 'width' | 'height',
			by: number,
			fw: number,
			fh: number,
			ratio?: SelectionRatio
		): SelectionRect {
			const from = clampRect(r, fw, fh);
			const limit = which === 'width' ? fw : fh;
			const moved = (n: SelectionRect): boolean => (by > 0 ? n[which] > from[which] : n[which] < from[which]);
			for (let v = from[which] + by; v >= 1 && v <= limit; v += by) {
				const n = setSide(from, which, v, fw, fh, ratio);
				if (moved(n)) return n;
			}
			const edge = setSide(from, which, by > 0 ? limit : 1, fw, fh, ratio);
			return moved(edge) ? edge : from;
		}
		const next = random(8);
		for (let n = 0; n < 2000; n++) {
			const fw = whole(next, 1, 400);
			const fh = whole(next, 1, 400);
			const from = inside(next, fw, fh);
			const ratio = next() < 0.7 ? { width: whole(next, 1, 60), height: whole(next, 1, 60) } : undefined;
			const which = next() < 0.5 ? 'width' : 'height';
			const by = (next() < 0.5 ? -1 : 1) * whole(next, 1, 25);
			expect(stepSide(from, which, by, fw, fh, ratio), JSON.stringify({ from, which, by, fw, fh, ratio })).toEqual(
				linear(from, which, by, fw, fh, ratio)
			);
		}
	});
	it('does nothing for a step of 0 or not a number', () => {
		expect(stepSide(r, 'width', 0, 100, 100)).toEqual(r);
		expect(stepSide(r, 'width', Number.NaN, 100, 100)).toEqual(r);
	});
	it('changes the side in the asked direction or not at all, inside the frame and at the ratio (seeded random steps)', () => {
		const next = random(6);
		for (let n = 0; n < 1000; n++) {
			const fw = whole(next, 1, 800);
			const fh = whole(next, 1, 800);
			const from = inside(next, fw, fh);
			const ratio = next() < 0.5 ? { width: whole(next, 1, 21), height: whole(next, 1, 21) } : undefined;
			const which = next() < 0.5 ? 'width' : 'height';
			const delta = (next() < 0.5 ? -1 : 1) * (next() < 0.5 ? 1 : 10);
			const s = stepSide(from, which, delta, fw, fh, ratio);
			expectInFrame(s, fw, fh);
			if (ratio && s[which] !== from[which]) expectRatio(s, ratio, fw, fh);
			if (delta > 0) expect(s[which]).toBeGreaterThanOrEqual(from[which]);
			else expect(s[which]).toBeLessThanOrEqual(from[which]);
			if (s[which] === from[which]) expect(s).toEqual(from);
		}
	});
});

describe('centredRatioRect', () => {
	const sixteenNine = { width: 16, height: 9 };
	it('cuts the height of a picture that is taller than the ratio and centres it', () => {
		expect(centredRatioRect(160, 120, sixteenNine)).toEqual({ x: 0, y: 15, width: 160, height: 90 });
	});
	it('cuts the width of a picture that is wider than the ratio and centres it', () => {
		expect(centredRatioRect(300, 100, { width: 1, height: 1 })).toEqual({ x: 100, y: 0, width: 100, height: 100 });
	});
	it('keeps the whole picture when it has the ratio already, or the ratio is not usable', () => {
		expect(centredRatioRect(160, 90, sixteenNine)).toEqual(wholeRect(160, 90));
		expect(centredRatioRect(160, 120, { width: -1, height: 9 })).toEqual(wholeRect(160, 120));
	});
	it('rounds the cut side down and gives the odd pixel to the right and the bottom', () => {
		expect(centredRatioRect(101, 100, { width: 1, height: 1 })).toEqual({ x: 0, y: 0, width: 100, height: 100 });
		expect(centredRatioRect(100, 55, sixteenNine)).toEqual({ x: 1, y: 0, width: 97, height: 55 });
	});
	it('never gives less than a pixel', () => {
		expect(centredRatioRect(1, 1, sixteenNine)).toEqual({ x: 0, y: 0, width: 1, height: 1 });
		expect(centredRatioRect(1, 40, sixteenNine)).toEqual({ x: 0, y: 19, width: 1, height: 1 });
	});
	it('is inside the frame, centred, as large as the frame allows and at the ratio (seeded random frames)', () => {
		const next = random(7);
		for (let n = 0; n < 1000; n++) {
			const fw = whole(next, 1, 5000);
			const fh = whole(next, 1, 5000);
			const ratio = { width: whole(next, 1, 21), height: whole(next, 1, 21) };
			const c = centredRatioRect(fw, fh, ratio);
			expectInFrame(c, fw, fh);
			expect(Math.abs(c.x - (fw - c.width - c.x))).toBeLessThanOrEqual(1);
			expect(Math.abs(c.y - (fh - c.height - c.y))).toBeLessThanOrEqual(1);
			expect(c.width === fw || c.height === fh).toBe(true);
			if (c.width === fw && c.height > 1) {
				const exact = (fw * ratio.height) / ratio.width;
				expect(c.height).toBeLessThanOrEqual(exact);
				expect(exact - c.height).toBeLessThan(1);
			}
			if (c.height === fh && c.width > 1) {
				const exact = (fh * ratio.width) / ratio.height;
				expect(c.width).toBeLessThanOrEqual(exact);
				expect(exact - c.width).toBeLessThan(1);
			}
		}
	});
});
