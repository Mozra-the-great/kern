/*
 * The geometry of a selection rectangle over a picture (#233), as plain numbers: the part of a
 * `frameWidth` x `frameHeight` picture that a `SelectionFrame` shows. Coordinates are whole pixels of
 * the picture, `x` to the right and `y` downwards from its top-left corner. Every function returns a
 * rectangle that lies inside the frame and is at least one pixel wide and high, whatever it is given
 * (fractions are rounded, `NaN` and infinities are replaced), so a host can feed it typed-in numbers.
 * No DOM here: the component and a host's own numeric fields share these rules.
 */

/** A rectangle in pixels of the picture. */
export interface SelectionRect {
	readonly x: number;
	readonly y: number;
	readonly width: number;
	readonly height: number;
}

/** A width to height ratio, e.g. `{ width: 16, height: 9 }`. Both parts must be positive. */
export interface SelectionRatio {
	readonly width: number;
	readonly height: number;
}

/** The corner a rectangle is dragged by. */
export type SelectionCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export const SELECTION_CORNERS: readonly SelectionCorner[] = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];

function between(low: number, value: number, high: number): number {
	return Math.min(high, Math.max(low, value));
}

/**
 * The largest side of a frame, in pixels: a million, far above any picture a browser can decode, and far below
 * where a rounded double stops counting whole pixels. A larger frame is taken as this size.
 */
export const SELECTION_MAX_SIDE = 1_000_000;

/**
 * A side of the frame: a whole number from one pixel to `SELECTION_MAX_SIDE` (`NaN` and anything below one become
 * 1, infinities and anything above the maximum become the maximum).
 */
function side(size: number): number {
	if (Number.isNaN(size)) return 1;
	return Math.min(SELECTION_MAX_SIDE, Math.max(1, Math.round(size)));
}

/** `n` rounded, or `fallback` when it is not a finite number. */
function whole(n: number, fallback: number): number {
	return Number.isFinite(n) ? Math.round(n) : fallback;
}

/** `ratio` when both parts are finite and positive, else `undefined` (no ratio). */
function usable(ratio: SelectionRatio | undefined): SelectionRatio | undefined {
	return ratio !== undefined && Number.isFinite(ratio.width) && Number.isFinite(ratio.height) && ratio.width > 0 && ratio.height > 0
		? ratio
		: undefined;
}

/** Whether `value` is a rectangle with four finite numbers (what a JSON attribute or a form delivers is only typed by trust). */
export function isSelectionRect(value: unknown): value is SelectionRect {
	if (typeof value !== 'object' || value === null) return false;
	const { x, y, width, height } = value as Readonly<Record<string, unknown>>;
	return [x, y, width, height].every((n) => typeof n === 'number' && Number.isFinite(n));
}

/** The whole picture. */
export function wholeRect(frameWidth: number, frameHeight: number): SelectionRect {
	return { x: 0, y: 0, width: side(frameWidth), height: side(frameHeight) };
}

/**
 * `rect` in whole pixels, at least one pixel wide and high, at most the frame, and moved back inside
 * the frame where it sticks out. A missing size (`NaN`) becomes the frame's, a missing position 0.
 */
export function clampRect(rect: SelectionRect, frameWidth: number, frameHeight: number): SelectionRect {
	const fw = side(frameWidth);
	const fh = side(frameHeight);
	const width = between(1, whole(rect.width, fw), fw);
	const height = between(1, whole(rect.height, fh), fh);
	return {
		x: between(0, whole(rect.x, 0), fw - width),
		y: between(0, whole(rect.y, 0), fh - height),
		width,
		height
	};
}

/** `rect` moved by (`dx`, `dy`) and stopped at the edges of the frame; its size does not change. */
export function moveRect(rect: SelectionRect, dx: number, dy: number, frameWidth: number, frameHeight: number): SelectionRect {
	const from = clampRect(rect, frameWidth, frameHeight);
	return clampRect({ ...from, x: from.x + whole(dx, 0), y: from.y + whole(dy, 0) }, frameWidth, frameHeight);
}

/**
 * The rectangle that keeps the corner opposite to `corner` where it is and has the dragged corner at
 * (`x`, `y`), in pixels of the picture; a point outside the frame counts as the nearest point on its
 * edge. Dragged past the fixed corner the rectangle turns over (the dragged corner becomes another
 * one). With a `ratio` the rectangle keeps it: the larger of the two sizes the pointer asks for wins,
 * then it is cut back to the room the frame leaves on that side of the fixed corner.
 */
export function dragCorner(
	rect: SelectionRect,
	corner: SelectionCorner,
	x: number,
	y: number,
	frameWidth: number,
	frameHeight: number,
	ratio?: SelectionRatio
): SelectionRect {
	const fw = side(frameWidth);
	const fh = side(frameHeight);
	const from = clampRect(rect, fw, fh);
	const keep = usable(ratio);
	const fixedX = corner.endsWith('left') ? from.x + from.width : from.x;
	const fixedY = corner.startsWith('top') ? from.y + from.height : from.y;
	const toX = between(0, whole(x, fixedX), fw);
	const toY = between(0, whole(y, fixedY), fh);
	const rightwards = toX >= fixedX;
	const downwards = toY >= fixedY;
	let width = Math.max(1, Math.abs(toX - fixedX));
	let height = Math.max(1, Math.abs(toY - fixedY));
	if (keep !== undefined) {
		const roomX = rightwards ? fw - fixedX : fixedX;
		const roomY = downwards ? fh - fixedY : fixedY;
		const asked = Math.max(width, (height * keep.width) / keep.height);
		width = Math.max(1, Math.floor(Math.min(asked, roomX, (roomY * keep.width) / keep.height)));
		height = Math.max(1, Math.round((width * keep.height) / keep.width));
	}
	return clampRect(
		{
			x: rightwards ? fixedX : fixedX - width,
			y: downwards ? fixedY : fixedY - height,
			width,
			height
		},
		fw,
		fh
	);
}

/**
 * `rect` with its `width` or `height` set to `value` (a numeric field was typed into). With a `ratio`
 * the other side follows, and both are cut back so the rectangle fits the frame. The top-left corner
 * stays where it is unless the rectangle no longer fits there; then it moves back inside.
 */
export function setSide(
	rect: SelectionRect,
	which: 'width' | 'height',
	value: number,
	frameWidth: number,
	frameHeight: number,
	ratio?: SelectionRatio
): SelectionRect {
	const fw = side(frameWidth);
	const fh = side(frameHeight);
	const from = clampRect(rect, fw, fh);
	const keep = usable(ratio);
	if (keep === undefined) return clampRect({ ...from, [which]: whole(value, from[which]) }, fw, fh);
	const want = Math.max(1, whole(value, from[which]));
	const asked = which === 'width' ? want : Math.round((want * keep.width) / keep.height);
	// The widest rectangle of the ratio that fits the frame at all.
	const most = Math.max(1, Math.floor(Math.min(fw, (fh * keep.width) / keep.height)));
	const width = between(1, asked, most);
	const height = between(1, Math.round((width * keep.height) / keep.width), fh);
	return clampRect({ ...from, width, height }, fw, fh);
}

/**
 * `rect` with its `width` or `height` changed by `delta` pixels, the way a key press resizes it: like
 * `setSide`, but when a `ratio` rounds the asked size back to the current one, the next size in that
 * direction is taken, so a key press never gets stuck. Returns `rect` (clamped) when the side cannot
 * change any further in that direction.
 */
export function stepSide(
	rect: SelectionRect,
	which: 'width' | 'height',
	delta: number,
	frameWidth: number,
	frameHeight: number,
	ratio?: SelectionRatio
): SelectionRect {
	const fw = side(frameWidth);
	const fh = side(frameHeight);
	const from = clampRect(rect, fw, fh);
	const by = whole(delta, 0);
	if (by === 0) return from;
	const limit = which === 'width' ? fw : fh;
	const at = (value: number): SelectionRect => setSide(from, which, value, fw, fh, ratio);
	const moved = (next: SelectionRect): boolean => (by > 0 ? next[which] > from[which] : next[which] < from[which]);
	// Not even the end of the range (the frame's side, or one pixel) moves the side: it is as far as it goes.
	const edge = at(by > 0 ? limit : 1);
	if (!moved(edge)) return from;
	// The steps from + k * by for k = 1 .. last stay inside the range. `setSide` grows with its value, so whether a step
	// moves the side is false up to some k and true from there on: a binary search finds the first one in log steps.
	const last = Math.floor(by > 0 ? (limit - from[which]) / by : (from[which] - 1) / -by);
	if (last < 1 || !moved(at(from[which] + last * by))) return edge;
	let low = 1;
	let high = last;
	while (low < high) {
		const mid = Math.floor((low + high) / 2);
		if (moved(at(from[which] + mid * by))) high = mid;
		else low = mid + 1;
	}
	return at(from[which] + low * by);
}

/**
 * The largest rectangle of `ratio` that fits in a `frameWidth` x `frameHeight` picture, in its middle
 * (an odd pixel goes to the right and to the bottom). The side that is cut is rounded down, so the
 * rectangle is never larger than the frame and its ratio is off by less than one pixel of that side.
 * Without a usable ratio it is the whole picture.
 */
export function centredRatioRect(frameWidth: number, frameHeight: number, ratio: SelectionRatio): SelectionRect {
	const fw = side(frameWidth);
	const fh = side(frameHeight);
	const keep = usable(ratio);
	if (keep === undefined) return wholeRect(fw, fh);
	// Whether the picture is wider than the ratio: then its height is the limit.
	const wider = fw * keep.height > fh * keep.width;
	const width = wider ? Math.max(1, Math.floor((fh * keep.width) / keep.height)) : fw;
	const height = wider ? fh : Math.max(1, Math.floor((fw * keep.height) / keep.width));
	return { x: Math.floor((fw - width) / 2), y: Math.floor((fh - height) / 2), width, height };
}
