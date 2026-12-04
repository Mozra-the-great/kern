/*
 * The tool stickers (#182), the part `Sticker` needs (#208): the 42 names, the art path, the pixel grid and
 * the file URL. `Sticker` reads only `CODE_ART` (the one grid table `Mascot` uses too, never a copy) through
 * `isStickerName`, `stickerGrid` and `stickerUrl`, so a bundle that draws a sticker carries neither the category
 * tables (`sticker-categories.ts`) nor the name list (`STICKER_NAMES`, tree-shaken unless used). Theme-independent
 * and framework-free (SSR-safe).
 * A test keeps `STICKER_NAMES` and the shipped files in sync in both directions.
 * Outside the component, import from `stickers.ts` (the public barrel).
 */
import { CODE_ART, type CodeArt, type PixelGrid } from './code-art.js';

/** The sticker names, alphabetical: `sticker-<name>.svg` under `assets/code/tool-stickers/`. */
export const STICKER_NAMES = [
	'base64',
	'burn',
	'colour',
	'cron',
	'diff',
	'download',
	'expiry',
	'hash',
	'img-background',
	'img-convert',
	'img-crop',
	'img-exif',
	'img-pixel',
	'img-resize',
	'json',
	'jwt',
	'lorem',
	'mac',
	'markdown',
	'password',
	'paste',
	'pdf-compress',
	'pdf-merge',
	'pdf-protect',
	'pdf-rotate',
	'pdf-split',
	'qr',
	'regex',
	'report',
	'shield',
	'site',
	'sql',
	'subnet',
	'textops',
	'timestamp',
	'trash',
	'units',
	'url',
	'useragent',
	'uuid',
	'xml',
	'yaml'
] as const;

export type StickerName = (typeof STICKER_NAMES)[number];

/**
 * Whether `value` is one of `STICKER_NAMES`. It asks `CODE_ART`, the table `Mascot` already shares, for the
 * sticker's file instead of searching the name list (#208): a page that draws a sticker then carries no copy
 * of the 42 names. The two are the same set (`tests/unit/stickers.test.ts` and `npm run assets:check`).
 */
export function isStickerName(value: unknown): value is StickerName {
	return typeof value === 'string' && Object.hasOwn(CODE_ART, `tool-stickers/sticker-${value}`);
}

/** Asset path of a sticker (`tool-stickers/sticker-qr`): the key in `CODE_ART`, without `.svg`. Typed, so a missing file does not compile. */
export function stickerPath(name: StickerName): CodeArt {
	return `tool-stickers/sticker-${name}`;
}

/** Pixel grid of a sticker. */
export function stickerGrid(name: StickerName): PixelGrid {
	return CODE_ART[stickerPath(name)];
}

/**
 * URL of a sticker inside `base`, the URL where the consumer serves the `assets/code/` folder:
 * `stickerUrl('/art/code', 'qr')` → `/art/code/tool-stickers/sticker-qr.svg`.
 */
export function stickerUrl(base: string, name: StickerName): string {
	return `${base.endsWith('/') ? base : `${base}/`}${stickerPath(name)}.svg`;
}
