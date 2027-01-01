/**
 * `scripts/pixel-art.mjs` (docs/artwork.md, "Code"): the text of a pixel picture and back. Every file under assets/code goes
 * through both directions without a change, so each of them can be edited as text and none is written by another hand.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error the script is plain JavaScript without declarations
import { toSvg, toText } from '../../scripts/pixel-art.mjs';

const svgOf = toSvg as (text: string) => string;
const textOf = toText as (svg: string) => string;
const code = resolve(import.meta.dirname, '../../assets/code');
const files = readdirSync(code, { recursive: true, encoding: 'utf8' })
	.map((file) => file.replaceAll('\\', '/'))
	.filter((file) => file.endsWith('.svg'));

const HEART = ['a #ff4f8b  the heart', 'b #ffffff', '', '.a.a.', 'abaaa', '.aaa.', '..a..'].join('\n');

describe('pixel art as text', () => {
	it('writes one square per run and one path per colour, in the order the colours appear', () => {
		expect(svgOf(HEART)).toBe(
			'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 5 4" shape-rendering="crispEdges">' +
				'<path fill="#ff4f8b" d="M1 0h1v1h-1zM3 0h1v1h-1zM0 1h1v1h-1zM2 1h3v1h-3zM1 2h3v1h-3zM2 3h1v1h-1z"/>' +
				'<path fill="#ffffff" d="M1 1h1v1h-1z"/></svg>\n'
		);
	});

	it('reads the picture back, without the notes', () => {
		expect(textOf(svgOf(HEART))).toBe(`${HEART.replace('  the heart', '')}\n`);
	});

	it('keeps the one colour of a sign, which is the colour of the text around it', () => {
		const sign = ['a currentColor', '', 'aa.', '..a', ''].join('\n');
		expect(svgOf(sign)).toContain('<path fill="currentColor" d="M0 0h2v1h-2zM2 1h1v1h-1z"/>');
		expect(textOf(svgOf(sign))).toBe(sign);
	});

	it('refuses rows of different length, a character without a colour, a text without rows and a file without a grid', () => {
		expect(() => svgOf('a #000000\n\naa\na')).toThrow('row 2 has 1 characters, the first has 2');
		expect(() => svgOf('a #000000\n\nab')).toThrow('row 1: "b" has no colour');
		expect(() => svgOf('a #000000\n')).toThrow('no rows');
		expect(() => textOf('<svg viewBox="0 0 1.5 2"/>')).toThrow('no viewBox');
	});

	it('refuses to read a picture that is drawn in another way, instead of leaving a part out', () => {
		const picture = (inside: string): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 4">${inside}</svg>`;
		expect(textOf(picture('<path fill="#FF0000" d="M1 1h2v2h-2z"/>'))).toBe('a #ff0000\n\n....\n.aa.\n.aa.\n....\n');
		expect(() => textOf(picture('<rect x="1" y="1" width="2" height="2" fill="#ff0000"/>'))).toThrow('not made of squares: <rect');
		expect(() => textOf(picture('<g><path fill="#ff0000" d="M1 1h2v2h-2z"/></g>'))).toThrow('not made of squares: <g>');
		expect(() => textOf(picture('<path d="M1 1h2v2h-2z" fill="#ff0000"/>'))).toThrow('not made of squares: <path');
		expect(() => textOf(picture('<path fill="#ff0000" d="M1 1h2v2h-2zM0 0l2 2z"/>'))).toThrow('not a square on the grid: "M0 0l2 2z"');
		expect(() => textOf(picture('<path fill="#ff0000" d="M1 1h2v2h-3z"/>'))).toThrow('not a square on the grid');
		expect(() => textOf(picture('<path fill="#ff0000" d="M3 1h2v1h-2z"/>'))).toThrow('reaches out of the grid of 4 x 4');
	});

	it.each(files)('%s: is what the script writes from its own text', (file) => {
		const svg = readFileSync(join(code, file), 'utf8');
		expect(svgOf(textOf(svg))).toBe(svg);
	});
});
