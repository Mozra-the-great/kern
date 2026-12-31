/*
 * The pictures of the tools and the tool areas in every style (#283). Each of the 42 tools has a pixel sticker in Code and an icon
 * of the same subject in Pop, Line and Flower, and each area has one picture per style; only the file names differ between the
 * styles. An app that follows the theme asks here for the path instead of keeping a table of its own. Theme-independent and
 * framework-free (SSR-safe).
 */
import type { ArtStyle } from './art-styles.js';
import { STICKER_CATEGORIES, STICKER_CATEGORY } from './sticker-categories.js';
import type { StickerName } from './sticker-art.js';

/** The areas that have a picture of their own, in display order: the sticker categories and `account`. */
export const TOOL_AREAS = [...STICKER_CATEGORIES, 'account'] as const;

/** An area with a picture of its own. */
export type ToolArea = (typeof TOOL_AREAS)[number];

/**
 * Path under `assets/`, without `.svg`, of the picture of one tool in a style: `toolIconPath('img-crop', 'pop')` gives
 * `pop/tool-icons/images-crop`, and for `code` the sticker of the tool, `code/tool-stickers/sticker-img-crop`.
 */
export function toolIconPath(name: StickerName, style: ArtStyle): string {
	if (style === 'code') return `code/tool-stickers/sticker-${name}`;
	// `pdf-merge` and `img-crop` already carry their area, the other names are the tool alone.
	return `${style}/tool-icons/${STICKER_CATEGORY[name]}-${name.replace(/^(?:pdf|img)-/, '')}`;
}

/** Path under `assets/`, without `.svg`, of the picture of a tool area in a style: `line/tool-icons/pdf`, for `code` a mark: `code/marks/pdf`. */
export function areaIconPath(area: ToolArea, style: ArtStyle): string {
	return style === 'code' ? `code/marks/${area}` : `${style}/tool-icons/${area}`;
}
