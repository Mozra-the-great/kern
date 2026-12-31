/**
 * Line's figures, Stuffy's outfits and the scenes (assets/line/mascots, outfits, illustrations) are drawn for kern (docs/artwork.md),
 * so the SVG in the repository is their source. Two things are easy to forget when one of them is edited by hand:
 * the white rim is a copy of the ink that `scripts/line-rim.mjs` writes, and Stuffy stays exactly where he is in
 * every outfit, so nothing jumps when a page swaps one picture for the other.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error the script is plain JavaScript without declarations
import { withRim } from '../../scripts/line-rim.mjs';

const rim = withRim as (svg: string) => string;
const line = resolve(import.meta.dirname, '../../assets/line');
const filesOf = (group: string): string[] =>
	readdirSync(join(line, group))
		.filter((f) => f.endsWith('.svg'))
		.map((f) => `${group}/${f}`);
const read = (file: string): string => readFileSync(join(line, file), 'utf8');
/** `x y width height` of the root element. */
const frame = (svg: string): number[] => (/<svg\b[^>]*\sviewBox="([^"]+)"/.exec(svg)?.[1] ?? '').split(' ').map(Number);

const mascots = filesOf('mascots');
const outfits = filesOf('outfits');
const scenes = filesOf('illustrations');

describe('the rim of the Line figures', () => {
	it.each([...mascots, ...outfits, ...scenes])('%s: is what scripts/line-rim.mjs writes from the ink', (file) => {
		const svg = read(file);
		expect(rim(svg)).toBe(svg);
	});

	it('copies outlines only: no pupils, open lines stay open, moving parts keep their class', () => {
		const ink = [
			'<g class="ink" fill="#fff" stroke="#18181A" stroke-width="5.6">',
			'<!-- box -->',
			'<path fill="#FF8DB5" d="M0 0H9V9Z"/>',
			'<circle cx="3" cy="3" r="1" fill="#18181A" stroke="none"/>',
			'<path fill="none" d="M1 1H5"/>',
			'<g class="pt pt-fall"><path d="M2 2H4"/></g>',
			'<g stroke="none"><path fill="#6FC24A" d="M0 0H1"/></g>',
			'</g>'
		].join('\n');
		const svg = rim(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9">\n${ink}\n</svg>`);
		const copy = svg.slice(svg.indexOf('<g class="hl"'), svg.indexOf('<g class="ink"'));
		expect(copy.split('\n').filter(Boolean)).toEqual([
			'<g class="hl" fill="#fff" stroke="#fff" stroke-width="14.56" stroke-linecap="round" stroke-linejoin="round">',
			'<path d="M0 0H9V9Z"/>',
			'<path d="M1 1H5" fill="none"/>',
			'<g class="pt pt-fall"><path d="M2 2H4"/></g>',
			'</g>'
		]);
		expect(svg).toContain(ink);
		expect(rim(svg)).toBe(svg);
	});

	it('refuses a file without an ink group', () => {
		expect(() => rim('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9"/>')).toThrow('expected one <g class="ink">, found 0');
	});
});

describe('Stuffy in his outfits', () => {
	const [, top, width, height] = frame(read('mascots/stuffy.svg'));

	it.each(outfits)('%s: same scale and place as the plain figure', (file) => {
		const svg = read(file);
		const [x, y, w, h] = frame(svg);
		expect([x, w, y + h]).toEqual([0, width, top + height]);
		// The floor line and both legs, which no outfit may move.
		for (const d of ['M24 362H444', 'M166 360V318', 'M302 360V318']) expect(svg).toContain(`fill="none" d="${d}"`);
	});
});
