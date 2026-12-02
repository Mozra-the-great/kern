/*
 * The tool stickers (#182), the category tables (#208): which tool area each sticker belongs to and the
 * stickers of each area in display order. Split from `sticker-art.ts` so that drawing a sticker does not
 * bundle them. Theme-independent and framework-free (SSR-safe).
 * Outside the package internals, import from `stickers.ts` (the public barrel).
 */
import type { StickerName } from './sticker-art.js';

/** The sticker categories (tool areas), in display order. */
export const STICKER_CATEGORIES = ['pdf', 'images', 'convert', 'time', 'network', 'text', 'dev', 'hosting'] as const;

/**
 * A tool category: `pdf` (PDF tools), `images`, `convert` (formats, encodings, units), `time` (time and
 * agents), `network`, `text` (text and generators), `dev` (developer helpers) and `hosting` (hosting and misc).
 */
export type StickerCategory = (typeof STICKER_CATEGORIES)[number];

/** Which category every sticker belongs to. */
export const STICKER_CATEGORY: Readonly<Record<StickerName, StickerCategory>> = {
	base64: 'convert',
	burn: 'hosting',
	colour: 'convert',
	cron: 'time',
	diff: 'text',
	download: 'hosting',
	expiry: 'hosting',
	hash: 'dev',
	'img-background': 'images',
	'img-convert': 'images',
	'img-crop': 'images',
	'img-exif': 'images',
	'img-pixel': 'images',
	'img-resize': 'images',
	json: 'convert',
	jwt: 'dev',
	lorem: 'text',
	mac: 'network',
	markdown: 'dev',
	password: 'dev',
	paste: 'hosting',
	'pdf-compress': 'pdf',
	'pdf-merge': 'pdf',
	'pdf-protect': 'pdf',
	'pdf-rotate': 'pdf',
	'pdf-split': 'pdf',
	qr: 'text',
	regex: 'dev',
	report: 'hosting',
	shield: 'hosting',
	site: 'hosting',
	sql: 'dev',
	subnet: 'network',
	textops: 'text',
	timestamp: 'time',
	trash: 'hosting',
	units: 'convert',
	url: 'dev',
	useragent: 'time',
	uuid: 'text',
	xml: 'convert',
	yaml: 'convert'
};

/** The stickers of each category, in display order. */
export const STICKERS_BY_CATEGORY: Readonly<Record<StickerCategory, readonly StickerName[]>> = {
	pdf: ['pdf-merge', 'pdf-split', 'pdf-rotate', 'pdf-compress', 'pdf-protect'],
	images: ['img-resize', 'img-crop', 'img-convert', 'img-background', 'img-pixel', 'img-exif'],
	convert: ['json', 'yaml', 'xml', 'base64', 'colour', 'units'],
	time: ['cron', 'timestamp', 'useragent'],
	network: ['subnet', 'mac'],
	text: ['lorem', 'uuid', 'qr', 'diff', 'textops'],
	dev: ['hash', 'password', 'regex', 'url', 'jwt', 'markdown', 'sql'],
	hosting: ['paste', 'site', 'expiry', 'report', 'shield', 'trash', 'download', 'burn']
};

export function isStickerCategory(value: unknown): value is StickerCategory {
	return typeof value === 'string' && (STICKER_CATEGORIES as readonly string[]).includes(value);
}

/** The stickers of one category in display order; an empty list for anything that is not a category. */
export function stickersOfCategory(category: string): readonly StickerName[] {
	return isStickerCategory(category) ? STICKERS_BY_CATEGORY[category] : [];
}
