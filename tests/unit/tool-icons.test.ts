/**
 * The pictures of tools, areas, marks and season badges in every style (#283): the helpers name the file of each style, and all
 * four styles ship the complete set, so a theme change never leaves a tool, an area or a season without its picture.
 */
import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ART_STYLES } from '../../src/lib/components/art-styles.js';
import { SEASON_SETS, seasonBadgePath } from '../../src/lib/components/seasons.js';
import { STICKER_CATEGORIES, STICKER_NAMES } from '../../src/lib/components/stickers.js';
import { areaIconPath, TOOL_AREAS, toolIconPath } from '../../src/lib/components/tool-icons.js';

const assets = resolve(import.meta.dirname, '../../assets');
const missing = (paths: readonly string[]): string[] => paths.filter((path) => !existsSync(resolve(assets, `${path}.svg`)));

/** The marks beside the areas: one file name in every style. */
const MARKS = ['build', 'tmpl', 'dice', 'folder', 'mail', 'lock'] as const;

describe('paths', () => {
	it('names the picture of a tool in each style', () => {
		expect(ART_STYLES.map((style) => toolIconPath('img-crop', style))).toEqual([
			'code/tool-stickers/sticker-img-crop',
			'pop/tool-icons/images-crop',
			'line/tool-icons/images-crop',
			'flower/tool-icons/images-crop'
		]);
		expect(toolIconPath('pdf-merge', 'pop')).toBe('pop/tool-icons/pdf-merge');
		expect(toolIconPath('json', 'line')).toBe('line/tool-icons/convert-json');
		expect(toolIconPath('useragent', 'flower')).toBe('flower/tool-icons/time-useragent');
	});

	it('gives every tool a name of its own in every style', () => {
		for (const style of ART_STYLES) expect(new Set(STICKER_NAMES.map((name) => toolIconPath(name, style))).size, style).toBe(42);
	});

	it('names the picture of an area in each style', () => {
		expect(TOOL_AREAS).toEqual([...STICKER_CATEGORIES, 'account']);
		expect(ART_STYLES.map((style) => areaIconPath('dev', style))).toEqual([
			'code/marks/dev',
			'pop/tool-icons/dev',
			'line/tool-icons/dev',
			'flower/tool-icons/dev'
		]);
	});
});

describe.each(ART_STYLES)('%s ships the complete set', (style) => {
	it('of tools', () => {
		expect(missing(STICKER_NAMES.map((name) => toolIconPath(name, style)))).toEqual([]);
	});

	it('of areas', () => {
		expect(missing(TOOL_AREAS.map((area) => areaIconPath(area, style)))).toEqual([]);
	});

	it('of marks', () => {
		expect(missing(MARKS.map((mark) => `${style}/marks/${mark}`))).toEqual([]);
	});

	it('of season badges, with one more candle each Sunday', () => {
		const days = [...SEASON_SETS.map((set) => ({ set, candles: 4 })), ...[1, 2, 3].map((candles) => ({ set: 'advent' as const, candles }))];
		expect(new Set(days.map((day) => seasonBadgePath(day, style))).size).toBe(20);
		expect(missing(days.map((day) => seasonBadgePath(day, style)))).toEqual([]);
	});
});

describe('the files', () => {
	it.each(['pop', 'line', 'flower'] as const)('%s has no tool icon that no tool, area or old name asks for', (style) => {
		const known = new Set([
			...STICKER_NAMES.map((name) => toolIconPath(name, style)),
			...TOOL_AREAS.map((area) => areaIconPath(area, style))
		]);
		// the name of the dev area until #283, kept for the pages that use it
		known.add('line/tool-icons/dev-extras');
		const folder = resolve(assets, style, 'tool-icons');
		const shipped = existsSync(folder) ? readdirSync(folder).filter((file) => file.endsWith('.svg')) : [];
		expect(shipped.map((file) => `${style}/tool-icons/${file.slice(0, -4)}`).filter((path) => !known.has(path))).toEqual([]);
	});
});
