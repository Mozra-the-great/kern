// The selection geometry (#233) under the same strict flags.
import {
	centredRatioRect,
	clampRect,
	dragCorner,
	isSelectionRect,
	moveRect,
	SELECTION_CORNERS,
	setSide,
	stepSide,
	wholeRect
} from '@mozra-the-great/kern';
import type { SelectionCorner, SelectionRatio, SelectionRect } from '@mozra-the-great/kern';

export const corners: readonly SelectionCorner[] = SELECTION_CORNERS;
export const wide: SelectionRatio = { width: 16, height: 9 };
export const whole: SelectionRect = wholeRect(1600, 1200);
export const centred: SelectionRect = centredRatioRect(1600, 1200, wide);

/** What a host's numeric fields and its own pointer code would call. */
export function edit(value: unknown, ratio: SelectionRatio | undefined): SelectionRect {
	const rect = isSelectionRect(value) ? clampRect(value, 1600, 1200) : whole;
	const moved = moveRect(rect, 10, -10, 1600, 1200);
	const dragged = dragCorner(moved, 'bottom-right', 900, 700, 1600, 1200, ratio);
	const typed = setSide(dragged, 'width', 640, 1600, 1200, ratio);
	return stepSide(typed, 'height', -1, 1600, 1200, ratio);
}
