// Code's pixel art as text and back (docs/artwork.md, "Code").
//
// The SVG in assets/code is the source of a picture. To change one, turn it into rows of characters, edit those and
// write the SVG again, then run `npm run assets:manifest`:
//   node scripts/pixel-art.mjs assets/code/marks/lock.svg > lock.txt      the text of a picture
//   node scripts/pixel-art.mjs lock.txt assets/code/marks/lock.svg        the picture of a text
//
// The text has one line per colour ("a #ffa6c4", a note may follow), an empty line, then the rows from top to bottom. A sign of
// docs/icons.md has the one colour "a currentColor". In the rows,
// one character is one pixel, "." is empty, every row is equally long. The SVG draws each run of equal pixels in a row
// as one square of a path, one path per colour, in the order in which the colours first appear.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const NAMES = 'abcdefghijklmnopqrstuvwxyz';
const COLOUR = /^(\S) (#[0-9a-fA-F]{6}|currentColor)(?:\s.*)?$/;

/** Hex colours in small letters; `currentColor` is a word with a capital. */
const written = (colour) => (colour.startsWith('#') ? colour.toLowerCase() : colour);

/** The SVG of a text. Throws on rows of different length and on a character without a colour. */
export function toSvg(text) {
	const colours = new Map();
	const rows = [];
	for (const line of text.split('\n').map((l) => l.trimEnd())) {
		const colour = rows.length === 0 ? COLOUR.exec(line) : null;
		if (colour) colours.set(colour[1], written(colour[2]));
		else if (line !== '') rows.push(line);
	}
	if (rows.length === 0) throw new Error('no rows');
	const cols = rows[0].length;
	const paths = new Map();
	rows.forEach((row, y) => {
		if (row.length !== cols) throw new Error(`row ${String(y + 1)} has ${String(row.length)} characters, the first has ${String(cols)}`);
		for (let x = 0; x < cols;) {
			const pixel = row[x];
			let run = 1;
			while (x + run < cols && row[x + run] === pixel) run++;
			if (pixel !== '.') {
				const fill = colours.get(pixel);
				if (fill === undefined) throw new Error(`row ${String(y + 1)}: "${pixel}" has no colour`);
				paths.set(fill, `${paths.get(fill) ?? ''}M${String(x)} ${String(y)}h${String(run)}v1h-${String(run)}z`);
			}
			x += run;
		}
	});
	const drawn = [...paths].map(([fill, d]) => `<path fill="${fill}" d="${d}"/>`).join('');
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${String(cols)} ${String(rows.length)}" shape-rendering="crispEdges">${drawn}</svg>\n`;
}

/**
 * The text of an SVG that `toSvg` wrote (or of any other that is made of the same squares). Throws on everything else in the
 * picture, so that nothing gets lost on the way to the text and back.
 */
export function toText(svg) {
	const box = /viewBox="0 0 (\d+) (\d+)"/.exec(svg);
	if (!box) throw new Error('no viewBox "0 0 <cols> <rows>"');
	const [cols, height] = [Number(box[1]), Number(box[2])];
	const rows = Array.from({ length: height }, () => Array(cols).fill('.'));
	const colours = new Map();
	const rest = svg.replace(/<path fill="(#[0-9a-fA-F]{6}|currentColor)" d="([^"]+)"\/>/g, (_path, fill, d) => {
		const name = NAMES[colours.size];
		if (name === undefined) throw new Error(`more than ${String(NAMES.length)} colours`);
		colours.set(name, written(fill));
		const left = d.replace(/M(\d+) (\d+)h(\d+)v(\d+)h-\3z/g, (square, ...numbers) => {
			const [x, y, w, h] = numbers.slice(0, 4).map(Number);
			if (x + w > cols || y + h > height) throw new Error(`"${square}" reaches out of the grid of ${String(cols)} x ${String(height)}`);
			for (let row = y; row < y + h; row++) rows[row].fill(name, x, x + w);
			return '';
		});
		if (left !== '') throw new Error(`not a square on the grid: "${left}"`);
		return '';
	});
	const other = /<(?!\/?svg\b)[^>]*>/.exec(rest);
	if (other) throw new Error(`not made of squares: ${other[0]}`);
	return [...[...colours].map(([name, fill]) => `${name} ${fill}`), '', ...rows.map((row) => row.join('')), ''].join('\n');
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const [from, to] = process.argv.slice(2);
	if (from === undefined || from.endsWith('.svg') !== (to === undefined)) {
		console.error('usage: node scripts/pixel-art.mjs <file.svg>   or   node scripts/pixel-art.mjs <file.txt> <file.svg>');
		process.exit(2);
	}
	const source = readFileSync(from, 'utf8');
	if (to === undefined) process.stdout.write(toText(source));
	else writeFileSync(to, toSvg(source));
}
