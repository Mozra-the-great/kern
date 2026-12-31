/**
 * Stuffy's costumes in Code (assets/code/outfits, #283). `Mascot` swaps the plain picture for one of them, and the box takes the
 * grid of the new file. So that nothing but the clothes changes, he stands in the middle of the lower edge of every costume with
 * his eyes where they always are, and a file has no empty rows or columns that would push the page around him apart.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SEASON_SETS } from '../../src/lib/components/season-sets.js';
import { SEASON_ART } from '../../src/lib/components/seasons.js';
import { pixelGrid, type PixelGrid } from '../tokens/art-edges.ts';
import { contrast } from '../tokens/theme-css.ts';

const code = resolve(import.meta.dirname, '../../assets/code');
const grid = (path: string): PixelGrid => pixelGrid(readFileSync(join(code, `${path}.svg`), 'utf8'));
const files = readdirSync(join(code, 'outfits')).filter((file) => file.endsWith('.svg'));
const outfits = SEASON_SETS.map((set) => SEASON_ART[set].outfit);

const plain = grid('mascots/axo');
const cols = plain[0].length;
/** The eyes: the pixels in the darkest colour of the plain picture and the white lights in them. */
const darkest = [...new Set(plain.flat())].filter((c) => c !== null).sort((a, b) => contrast(b, '#ffffff') - contrast(a, '#ffffff'))[0];
const eyes = plain.flatMap((line, y) =>
	line.flatMap((colour, x) => (colour === darkest || colour === '#ffffff' ? [{ x, y, colour }] : []))
);

describe("Stuffy's costumes in Code", () => {
	it('are one per set, and nothing else lies in the folder', () => {
		expect(files.map((file) => `outfits/${file.replace(/\.svg$/, '')}`).sort()).toEqual([...outfits].sort());
	});

	it('are measured against his eyes', () => {
		expect(eyes.length).toBeGreaterThanOrEqual(4);
	});

	it.each(outfits)('%s: he stands in the middle of the lower edge, and his eyes are free', (path) => {
		const dressed = grid(path);
		const [width, height] = [dressed[0].length, dressed.length];
		expect(width).toBeLessThanOrEqual(24);
		expect(height).toBeLessThanOrEqual(21);
		const left = (width - cols) / 2;
		const top = height - plain.length;
		expect(Number.isInteger(left) && left >= 0 && top >= 0, `${String(width)} x ${String(height)}`).toBe(true);
		for (const { x, y, colour } of eyes) expect(dressed[y + top][x + left], `eye at ${String(x)},${String(y)}`).toBe(colour);
	});

	it.each(outfits)('%s: takes no more room than it needs', (path) => {
		const dressed = grid(path);
		const width = dressed[0].length;
		const empty = (x: number): boolean => dressed.every((line) => line[x] === null);
		expect(dressed[0].some((colour) => colour !== null)).toBe(true);
		if (width > cols) expect(empty(0) && empty(width - 1)).toBe(false);
	});
});
