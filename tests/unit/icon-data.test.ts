/**
 * `scripts/icon-data.mjs` (docs/icons.md): what it makes of the SVG of a sign. Shapes of every kind become path data on a grid of 24
 * units, pixels become outlines, and everything a one-colour sign must not have is refused instead of being lost on the way.
 */
import { describe, expect, it } from 'vitest';
// @ts-expect-error the script is plain JavaScript without declarations
import { constantOf, iconModules, iconParts, parsePath } from '../../scripts/icon-data.mjs';

type Part = [string, number?];
const parts = iconParts as (svg: string, style: string) => Part[];
const commands = parsePath as (d: string) => [string, number[]][];
type Modules = (signs: Record<string, Record<string, Part[]>>, mirrored: ReadonlySet<string>) => Record<string, string>;
const modulesOf = iconModules as Modules;
const constant = constantOf as (name: string) => string;

const ROUND = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const FILL = 'fill="currentColor"';
const svg = (inside: string, grid = 24, root = ''): string =>
	`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${grid} ${grid}"${root}>${inside}</svg>\n`;
const shape = (inside: string, style = 'line', grid = 24): Part[] => parts(svg(inside, grid), style);

describe('shapes as path data', () => {
	it('keeps a path and writes its numbers short', () => {
		expect(shape(`<path ${ROUND} d="M 3.50,0.50 L 10 -0.25 l 0.10 -0.00"/>`)).toEqual([['M3.5 .5L10-.25l.1 0', 2]]);
	});

	it('turns lines, polylines and polygons into moves and lines', () => {
		expect(shape(`<line ${ROUND} x1="4" y1="5" x2="20" y2="5"/>`)).toEqual([['M4 5L20 5', 2]]);
		expect(shape(`<polyline ${ROUND} points="4,12 10,18 20,6"/>`)).toEqual([['M4 12L10 18L20 6', 2]]);
		expect(shape(`<polygon ${FILL} points="6 4 20 12 6 20"/>`)).toEqual([['M6 4L20 12L6 20z']]);
	});

	it('turns circles and ellipses into two arcs', () => {
		expect(shape(`<circle ${FILL} cx="12" cy="6" r="1.5"/>`)).toEqual([['M10.5 6a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0z']]);
		expect(shape(`<ellipse ${FILL} cx="12" cy="6" rx="3" ry="2"/>`)).toEqual([['M9 6a3 2 0 1 0 6 0a3 2 0 1 0-6 0z']]);
	});

	it('turns boxes into paths, with one radius for both sides and no side where the corners meet', () => {
		expect(shape(`<rect ${FILL} x="2" y="3" width="4" height="5"/>`)).toEqual([['M2 3h4v5h-4z']]);
		expect(shape(`<rect ${FILL} x="2" y="3" width="10" height="8" rx="2"/>`)).toEqual([
			['M4 3h6a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2z']
		]);
		// A pill: the radius is larger than half the height.
		expect(shape(`<rect ${FILL} x="2" y="3" width="10" height="4" rx="9"/>`)).toEqual([
			['M7 3a5 2 0 0 1 5 2a5 2 0 0 1-5 2a5 2 0 0 1-5-2a5 2 0 0 1 5-2z']
		]);
	});

	it('brings every grid to 24 units, lines included, and leaves the turn and the flags of an arc alone', () => {
		expect(shape(`<path ${ROUND} d="M4 4a4 2 45 0 1 2 1"/>`, 'line', 16)).toEqual([['M6 6a6 3 45 0 1 3 1.5', 3]]);
	});

	it('draws lines of one width as one part and keeps areas apart', () => {
		expect(
			shape(
				`<path ${ROUND} d="M4 4h4"/><circle ${FILL} cx="12" cy="12" r="1"/><path ${ROUND} d="M4 20h4"/><path ${ROUND.replace('"2"', '"1.5"')} d="M4 8h4"/>`
			)
		).toEqual([['M4 4h4M4 20h4', 2], ['M11 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0z'], ['M4 8h4', 1.5]]);
	});

	it('draws an area with an edge as both, and keeps holes', () => {
		expect(shape(`<path ${ROUND.replace('none', 'currentColor')} d="M4 4h4v4z"/>`)).toEqual([['M4 4h4v4z'], ['M4 4h4v4z', 2]]);
		expect(shape(`<path ${FILL} fill-rule="evenodd" d="M4 4h9v9h-9zM6 6h2v2h-2z"/>`, 'flower')).toEqual([['M4 4h9v9h-9zM6 6h2v2h-2z', 0]]);
	});

	it('does not ask a ring how it ends and joins, because it does neither', () => {
		const ring = 'fill="none" stroke="currentColor" stroke-width="3" cx="12" cy="12"';
		expect(shape(`<circle ${ring} r="6"/>`)).toEqual([['M6 12a6 6 0 1 0 12 0a6 6 0 1 0-12 0z', 3]]);
		expect(shape(`<ellipse ${ring} rx="6" ry="4"/>`)).toEqual([['M6 12a6 4 0 1 0 12 0a6 4 0 1 0-12 0z', 3]]);
	});

	it('takes the paint of the root where a shape has none of its own', () => {
		expect(parts(svg('<path d="M4 4h4"/>', 24, ` ${ROUND}`), 'pop')).toEqual([['M4 4h4', 2]]);
	});
});

describe('pixels as outlines', () => {
	const pixels = (rows: string[]): Part[] => {
		const d = rows.flatMap((row, y) => [...row.matchAll(/#+/g)].map((m) => `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`)).join('');
		return parts(svg(`<path ${FILL} d="${d}"/>`, rows.length), 'code');
	};
	/** The pixels of path data made of M, h, v and z, read back with the non-zero rule a browser uses. */
	const read = ([[d]]: Part[], grid: number): string[] => {
		const unit = 24 / grid;
		const loops: [number, number][][] = [];
		let [x, y] = [0, 0];
		for (const [letter, [value = 0, second = 0]] of commands(d)) {
			if (letter === 'M') {
				[x, y] = [value, second];
				loops.push([]);
			} else if (letter === 'h') x += value;
			else if (letter === 'v') y += value;
			// Pixels lie on whole numbers again; a grid of 20 makes 1.2 units of each.
			if (letter !== 'z') loops.at(-1)?.push([Math.round(x / unit), Math.round(y / unit)]);
		}
		const turns = (px: number, py: number): number =>
			loops.reduce((sum, loop) => {
				let n = 0;
				loop.forEach(([ax, ay], i) => {
					const [bx, by] = loop[(i + 1) % loop.length] ?? [0, 0];
					// A ray to the right crosses the upright sides only.
					if (ax === bx && ax > px && Math.min(ay, by) < py && Math.max(ay, by) > py) n += by > ay ? 1 : -1;
				});
				return sum + n;
			}, 0);
		return Array.from({ length: grid }, (_, row) =>
			Array.from({ length: grid }, (_, col) => (turns(col + 0.5, row + 0.5) === 0 ? '.' : '#')).join('')
		);
	};

	it('draws one line round a block instead of one square per row', () => {
		expect(pixels(['....', '.##.', '.##.', '....'])).toEqual([['M6 6h12v12h-12z']]);
	});

	it.each([
		['a ring keeps its hole', ['####', '#..#', '#..#', '####']],
		['pixels that touch at a corner only', ['#..#', '.##.', '.##.', '#..#']],
		['a hole whose corner touches the outside', ['###.', '#.##', '.##.', '####']],
		['two pieces and a stair', ['##..', '.##.', '...#', '#..#']],
		['a hole beside a notch', ['#####', '#.#.#', '#####', '.#.#.', '#####']],
		['a piece inside a hole', ['#####', '#...#', '#.#.#', '#...#', '#####']]
	])('%s', (_what, rows) => {
		expect(read(pixels(rows), rows.length)).toEqual(rows);
	});

	it('reads any picture back (200 random ones)', () => {
		let seed = 7;
		const next = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
		for (let n = 0; n < 200; n++) {
			const rows = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => (next() < 0.5 ? '#' : '.')).join(''));
			if (!rows.join('').includes('#')) continue;
			expect(read(pixels(rows), 8)).toEqual(rows);
		}
	});
});

describe('comments', () => {
	it('are left out, before and inside the drawing', () => {
		const path = `<path ${FILL} d="M4 4h4v4z"/>`;
		const file = `<!-- a sign --><svg viewBox="0 0 24 24"><!-- <path d="M0 0"/> -->${path}<!-- two\nlines -->\n</svg>\n<!-- the end -->`;
		expect(parts(file, 'line')).toEqual(shape(path));
	});
});

describe('what is refused', () => {
	it.each([
		['another colour', `<path fill="#ff0000" d="M4 4h4v4z"/>`, 'fill="#ff0000": only currentColor or none'],
		['no colour, which a browser fills black', `<path d="M4 4h4v4z"/>`, 'fill="black"'],
		['nothing to see', `<path fill="none" d="M4 4h4v4z"/>`, 'is invisible'],
		['a group', `<g ${FILL}><path d="M4 4h4v4z"/></g>`, 'fill="black"'],
		['an empty group', `<path ${FILL} d="M4 4h4v4z"/><g></g>`, 'not a plain shape: <g></g>'],
		['a text', `<text ${FILL}>a</text>`, 'not a plain shape: <text'],
		['a reference', `<use href="#a"/>`, '<use> is no plain shape'],
		['an effect', `<path ${FILL} d="M4 4h4v4z" opacity=".5"/>`, 'the attribute opacity'],
		['a turned shape', `<path ${FILL} d="M4 4h4v4z" transform="rotate(4)"/>`, 'the attribute transform'],
		['ends of another style', `<path ${ROUND.replace('linecap="round"', 'linecap="square"')} d="M4 4h4"/>`, 'ends square and joins round'],
		['a line without a width', `<path ${ROUND.replace('"2"', '"0"')} d="M4 4h4"/>`, 'stroke-width="0" is no width'],
		['broken path data', `<path ${FILL} d="M4 4h4v"/>`, 'path data ends or breaks'],
		['a letter that is no command', `<path ${FILL} d="M4 4b4"/>`, '"b" is no path command'],
		['numbers after the end', `<path ${FILL} d="M4 4h4z3 3"/>`, 'a number without a command'],
		['a path that begins in the air', `<path ${FILL} d="h4"/>`, 'does not begin with a move'],
		['an empty path', `<path ${FILL} d=""/>`, '<path> without d'],
		['one point', `<polyline ${ROUND} points="4 4"/>`, 'without at least two points'],
		['a circle without a size', `<circle ${FILL} cx="4" cy="4"/>`, 'without a radius'],
		['a number that is none', `<rect ${FILL} x="a" y="0" width="4" height="4"/>`, 'x="a" is no number'],
		['an empty picture', '', 'draws nothing'],
		['a comment that is not closed', `<path ${FILL} d="M4 4h4v4z"/><!-- here`, 'a comment that is not closed'],
		['a comment put together from two', `<!<!-- -->-- <path ${FILL} d="M4 4h4v4z"/> -->`, '<! outside of a comment']
	])('%s', (_what, inside, message) => {
		expect(() => shape(inside)).toThrow(message);
	});

	it('a frame that is no square from 0 0, a file without an svg and a style kern does not have', () => {
		const path = `<path ${FILL} d="M4 4h4v4z"/>`;
		expect(() => parts(`<svg viewBox="0 0 24 20">${path}</svg>`, 'line')).toThrow('viewBox="0 0 24 20" is no square');
		expect(() => parts(`<svg viewBox="-1 0 24 24">${path}</svg>`, 'line')).toThrow('is no square that begins at 0 0');
		expect(() => parts(`<svg>${path}</svg>`, 'line')).toThrow('viewBox=""');
		expect(() => parts(path, 'line')).toThrow('not one <svg> element');
		expect(() => parts(svg(path), 'brush')).toThrow('unknown style brush');
	});
});

describe('path data', () => {
	it('reads repeated commands, glued numbers and glued flags', () => {
		expect(commands('M1 2 3 4')).toEqual([
			['M', [1, 2]],
			['L', [3, 4]]
		]);
		expect(commands('m1 2 3 4z')).toEqual([
			['m', [1, 2]],
			['l', [3, 4]],
			['z', []]
		]);
		expect(commands('M0 0l.5.5-1-1e1')).toEqual([
			['M', [0, 0]],
			['l', [0.5, 0.5]],
			['l', [-1, -10]]
		]);
		expect(commands('M0 0a1 1 0 01.5.5')).toEqual([
			['M', [0, 0]],
			['a', [1, 1, 0, 0, 1, 0.5, 0.5]]
		]);
	});
});

describe('the modules', () => {
	const files = modulesOf(
		{
			'arrow-left': { code: [['M1 1h1v1z', 0]], pop: [['M4 4h4', 2.5], ['M1 1h1v1z']] },
			x: { line: [['M1 1h1v1z']] }
		},
		new Set(['arrow-left'])
	);

	it('is one per sign, with the styles it is drawn in, beside an index and a list of loaders', () => {
		expect(constant('arrow-left')).toBe('iconArrowLeft');
		expect(Object.keys(files)).toEqual(['arrow-left.ts', 'x.ts', 'index.ts', 'load.ts']);
		expect(files['arrow-left.ts']).toContain(
			"import type { IconArt } from '../types.js';\n\nexport const iconArrowLeft: IconArt = {\n\tmirror: true,\n\tcode: [['M1 1h1v1z', 0]],\n\tpop: [['M4 4h4', 2.5], ['M1 1h1v1z']]\n};\n"
		);
		expect(files['x.ts']).toContain("export const iconX: IconArt = {\n\tline: [['M1 1h1v1z']]\n};\n");
		expect(files['index.ts']).toContain("export { iconArrowLeft } from './arrow-left.js';\nexport { iconX } from './x.js';\n");
		expect(files['load.ts']).toContain(
			"= {\n\t'arrow-left': async () => (await import('./arrow-left.js')).iconArrowLeft,\n\t'x': async () => (await import('./x.js')).iconX\n};\n"
		);
	});
});
