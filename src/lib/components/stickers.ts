/*
 * The tool stickers (#182): 42 pixel-art stickers shipped as plain files under
 * `assets/code/tool-stickers/`, their names and the tool category each belongs to. The data is
 * theme-independent and framework-free (SSR-safe); `Sticker` draws one by name.
 * A test keeps `STICKER_NAMES` and the shipped files in sync in both directions.
 *
 * Two modules since #208, so that a bundle that only draws a sticker does not carry the category tables:
 * `sticker-art.ts` (names, path, grid, URL: all `Sticker` reads) and `sticker-categories.ts`. This file is
 * the public barrel over both; nothing else changes for importers.
 */
export { STICKER_NAMES, isStickerName, stickerPath, stickerGrid, stickerUrl } from './sticker-art.js';
export type { StickerName } from './sticker-art.js';
export { STICKER_CATEGORIES, STICKER_CATEGORY, STICKERS_BY_CATEGORY, isStickerCategory, stickersOfCategory } from './sticker-categories.js';
export type { StickerCategory } from './sticker-categories.js';
