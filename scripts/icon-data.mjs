// The one-colour signs of kern (docs/icons.md): from the SVG files in assets/<style>/icons to the data the component Icon draws.
//
// The SVG is the source. `npm run assets:manifest` (scripts/ci/assets-drift.mjs --write) reads every file with `iconParts` and writes the
// modules of src/lib/icons/signs, one per sign, with `iconModules`; `npm run assets:check` fails when they are not what the files say.
//
// A sign may only hold plain shapes in `currentColor`, each with its own attributes. All of them become path data on one grid of
// 24 units, so that the signs of all styles fit into one <svg> and the theme picks one of them (Icon.svelte).

/** The grid every sign is brought to, whatever the grid of its file. */
export const ICON_GRID = 24;

/** How the lines of a style end and meet. Icon.svelte draws them like this, so a file must not say anything else. */
export const LINE_ENDS = {
	code: { cap: 'butt', join: 'miter' },
	pop: { cap: 'round', join: 'round' },
	line: { cap: 'round', join: 'round' },
	flower: { cap: 'round', join: 'round' }
};

/** Signs that point along the reading direction: where text runs from right to left, they are mirrored (Icon.svelte). */
export const MIRRORED = new Set([
	'arrow-left',
	'arrow-right',
	'chevron-left',
	'chevron-right',
	'external',
	'list',
	'log-in',
	'log-out',
	'redo',
	'send',
	'sort',
	'trend-down',
	'trend-up',
	'undo'
]);

const SHAPES = new Set(['path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon']);
const PAINT = new Set(['fill', 'fill-rule', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'shape-rendering']);
const GEOMETRY = new Set(['d', 'points', 'x', 'y', 'width', 'height', 'rx', 'ry', 'cx', 'cy', 'r', 'x1', 'y1', 'x2', 'y2']);

/** Two decimals at most, without a zero nobody needs: `0.50` is `.5`. */
function short(value) {
	const rounded = Math.round(value * 100) / 100;
	return String(rounded === 0 ? 0 : rounded).replace(/^(-?)0\./, '$1.');
}

/** Numbers of one path command, with a space only where the next one does not begin with a minus. */
const join = (values) => values.map(short).reduce((line, v) => (line === '' || v.startsWith('-') ? line + v : `${line} ${v}`), '');

function attributes(text) {
	return Object.fromEntries([...text.matchAll(/([a-zA-Z][\w:-]*)\s*=\s*"([^"]*)"/g)].map(([, name, value]) => [name, value]));
}

// ── path data ────────────────────────────────────────────────────────────────

const ARGUMENTS = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };

/** The commands of a path as `[letter, numbers]`, a repeated command (`l1 2 3 4`) as one entry each. */
export function parsePath(d) {
	const commands = [];
	let at = 0;
	let letter = '';
	const skip = () => {
		while (at < d.length && /[\s,]/.test(d[at])) at++;
	};
	const number = (flag) => {
		skip();
		const m = flag ? /[01]/y : /[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/y;
		m.lastIndex = at;
		const found = m.exec(d);
		if (!found) throw new Error(`path data ends or breaks at character ${String(at)}: "${d.slice(at, at + 12)}"`);
		at = m.lastIndex;
		return Number(found[0]);
	};
	for (skip(); at < d.length; skip()) {
		if (/[a-zA-Z]/.test(d[at])) letter = d[at++];
		else if (letter === '' || letter.toLowerCase() === 'z')
			throw new Error(`path data has a number without a command: "${d.slice(at, at + 12)}"`);
		const key = letter.toLowerCase();
		const count = ARGUMENTS[key];
		if (count === undefined) throw new Error(`"${letter}" is no path command`);
		commands.push([letter, Array.from({ length: count }, (_, i) => number(key === 'a' && (i === 3 || i === 4)))]);
		// After a move, further pairs are lines.
		if (key === 'm') letter = letter === 'm' ? 'l' : 'L';
	}
	if (commands.length === 0 || commands[0][0].toLowerCase() !== 'm') throw new Error('path data does not begin with a move');
	return commands;
}

/** Path data of `commands`, `scale` times as large. */
function writePath(commands, scale) {
	return commands
		.map(([letter, values]) => {
			const arc = letter.toLowerCase() === 'a';
			const scaled = values.map((v, i) => (arc && (i === 2 || i === 3 || i === 4) ? v : v * scale));
			return letter + join(scaled);
		})
		.join('');
}

// ── shapes ───────────────────────────────────────────────────────────────────

/** Path data of a shape, in its own units. */
function outline(tag, a) {
	const n = (name) => {
		const value = a[name] === undefined ? 0 : Number(a[name]);
		if (!Number.isFinite(value)) throw new Error(`<${tag}> ${name}="${a[name]}" is no number`);
		return value;
	};
	if (tag === 'path') {
		if (!a.d) throw new Error('<path> without d');
		return parsePath(a.d);
	}
	if (tag === 'line')
		return [
			['M', [n('x1'), n('y1')]],
			['L', [n('x2'), n('y2')]]
		];
	if (tag === 'polyline' || tag === 'polygon') {
		const points = (a.points ?? '').match(/[-+]?(?:\d+\.?\d*|\.\d+)/g)?.map(Number) ?? [];
		if (points.length < 4 || points.length % 2 !== 0) throw new Error(`<${tag}> without at least two points`);
		const pairs = Array.from({ length: points.length / 2 }, (_, i) => points.slice(2 * i, 2 * i + 2));
		return [...pairs.map((p, i) => [i === 0 ? 'M' : 'L', p]), ...(tag === 'polygon' ? [['z', []]] : [])];
	}
	if (tag === 'rect') {
		const [x, y, w, h] = ['x', 'y', 'width', 'height'].map(n);
		// One of the two radii is enough; neither is larger than half of its side.
		const rx = Math.min(a.rx === undefined ? n('ry') : n('rx'), w / 2);
		const ry = Math.min(a.ry === undefined ? n('rx') : n('ry'), h / 2);
		if (rx === 0 || ry === 0)
			return [
				['M', [x, y]],
				['h', [w]],
				['v', [h]],
				['h', [-w]],
				['z', []]
			];
		const corner = (dx, dy) => ['a', [rx, ry, 0, 0, 1, dx, dy]];
		const side = (letter, length) => (length > 0.005 ? [[letter, [length]]] : []);
		return [
			['M', [x + rx, y]],
			...side('h', w - 2 * rx),
			corner(rx, ry),
			...side('v', h - 2 * ry),
			corner(-rx, ry),
			...(w - 2 * rx > 0.005 ? [['h', [2 * rx - w]]] : []),
			corner(-rx, -ry),
			...(h - 2 * ry > 0.005 ? [['v', [2 * ry - h]]] : []),
			corner(rx, -ry),
			['z', []]
		];
	}
	const [rx, ry] = tag === 'circle' ? [n('r'), n('r')] : [n('rx'), n('ry')];
	if (rx <= 0 || ry <= 0) throw new Error(`<${tag}> without a radius`);
	return [
		['M', [n('cx') - rx, n('cy')]],
		['a', [rx, ry, 0, 1, 0, 2 * rx, 0]],
		['a', [rx, ry, 0, 1, 0, -2 * rx, 0]],
		['z', []]
	];
}

// ── pixels ───────────────────────────────────────────────────────────────────

const SQUARES = /^(?:M\d+ \d+h\d+v1h-\d+z)+$/;

/**
 * The outline of a picture that is made of squares (scripts/pixel-art.mjs writes one per run of pixels): one closed line round every
 * piece and round every hole, holes the other way round, so that the area stays filled and the holes stay open. Two pixels that only
 * touch at a corner stay two pieces.
 */
function trace(d) {
	const on = new Set();
	for (const [, x, y, width] of d.matchAll(/M(\d+) (\d+)h(\d+)/g))
		for (let i = 0; i < Number(width); i++) on.add(`${String(Number(x) + i)},${y}`);
	const filled = (x, y) => on.has(`${String(x)},${String(y)}`);
	// Every side without a neighbour, clockwise, by its starting corner.
	const sides = new Map();
	const add = (x, y, dx, dy) => {
		const key = `${String(x)},${String(y)}`;
		sides.set(key, [...(sides.get(key) ?? []), { x, y, dx, dy }]);
	};
	for (const cell of on) {
		const [x, y] = cell.split(',').map(Number);
		if (!filled(x, y - 1)) add(x, y, 1, 0);
		if (!filled(x + 1, y)) add(x + 1, y, 0, 1);
		if (!filled(x, y + 1)) add(x + 1, y + 1, -1, 0);
		if (!filled(x - 1, y)) add(x, y + 1, 0, -1);
	}
	const take = (x, y, from) => {
		const key = `${String(x)},${String(y)}`;
		const open = sides.get(key) ?? [];
		// Where two pieces touch, turn right: that keeps them apart.
		const i = from === undefined || open.length === 1 ? 0 : open.findIndex((s) => s.dx === -from.dy && s.dy === from.dx);
		const [side] = open.splice(i, 1);
		if (open.length === 0) sides.delete(key);
		return side;
	};
	const commands = [];
	const order = [...sides.values()].flat().sort((a, b) => a.y - b.y || a.x - b.x);
	for (const start of order) {
		if (!(sides.get(`${String(start.x)},${String(start.y)}`) ?? []).includes(start)) continue;
		const loop = [];
		let side = take(start.x, start.y, undefined);
		// The first corner of a row from the top is always one of a piece or of a hole, so no run is cut in two here.
		while (side !== undefined) {
			const last = loop.at(-1);
			if (last && last.dx === side.dx && last.dy === side.dy) last.length++;
			else loop.push({ dx: side.dx, dy: side.dy, length: 1 });
			const [x, y] = [side.x + side.dx, side.y + side.dy];
			if (x === start.x && y === start.y) break;
			side = take(x, y, side);
		}
		commands.push(['M', [start.x, start.y]]);
		for (const { dx, dy, length } of loop.slice(0, -1)) commands.push(dx === 0 ? ['v', [dy * length]] : ['h', [dx * length]]);
		commands.push(['z', []]);
	}
	return commands;
}

// ── a sign ───────────────────────────────────────────────────────────────────

/** The file without its comments. Throws when one is not closed, and when something that begins like a comment is left. */
function withoutComments(svg) {
	const [before, ...rest] = svg.split('<!--');
	const behind = rest.map((part) => {
		const end = part.indexOf('-->');
		if (end < 0) throw new Error('a comment that is not closed');
		return part.slice(end + '-->'.length);
	});
	const text = before + behind.join('');
	if (text.includes('<!')) throw new Error('<! outside of a comment');
	return text;
}

/**
 * The parts of one sign: `[d]` a filled area, `[d, 0]` a filled area with holes by the even-odd rule, `[d, width]` a line. Lines of the
 * same width are one part. Throws on everything a sign must not have: another colour, a group, an effect, a line that ends or joins
 * otherwise than the lines of its style.
 */
export function iconParts(svg, style) {
	const text = withoutComments(svg).trim();
	const root = /^<svg\b([^>]*)>([\s\S]*)<\/svg>$/.exec(text);
	if (!root) throw new Error('not one <svg> element');
	const top = attributes(root[1]);
	const box = /^0 0 (\d+) (\d+)$/.exec(top.viewBox ?? '');
	if (!box || box[1] !== box[2]) throw new Error(`viewBox="${top.viewBox ?? ''}" is no square that begins at 0 0`);
	const scale = ICON_GRID / Number(box[1]);
	const inherited = Object.fromEntries(Object.entries(top).filter(([name]) => PAINT.has(name)));
	const ends = LINE_ENDS[style];
	if (ends === undefined) throw new Error(`unknown style ${style}`);

	const parts = [];
	const lines = new Map();
	const rest = root[2].replace(/<([a-zA-Z]+)\b([^<>]*?)\/>/g, (_shape, tag, written) => {
		if (!SHAPES.has(tag)) throw new Error(`<${tag}> is no plain shape`);
		const own = attributes(written);
		for (const name of Object.keys(own)) if (!PAINT.has(name) && !GEOMETRY.has(name)) throw new Error(`<${tag}> has the attribute ${name}`);
		const a = { ...inherited, ...own };
		const colour = (name, fallback) => {
			const value = a[name] ?? fallback;
			if (value !== 'currentColor' && value !== 'none') throw new Error(`<${tag}> ${name}="${value}": only currentColor or none`);
			return value === 'currentColor';
		};
		// Without `fill` a browser fills black, which no theme asks for.
		const filled = colour('fill', 'black');
		const drawn = colour('stroke', 'none');
		if (!filled && !drawn) throw new Error(`<${tag}> is invisible`);
		const pixels = tag === 'path' && SQUARES.test(a.d ?? '');
		const d = writePath(pixels ? trace(a.d) : outline(tag, a), scale);
		if (filled) parts.push(a['fill-rule'] === 'evenodd' ? [d, 0] : [d]);
		if (drawn) {
			const width = Number(a['stroke-width'] ?? 1) * scale;
			if (!(width > 0)) throw new Error(`<${tag}> stroke-width="${a['stroke-width']}" is no width`);
			const [cap, corner] = [a['stroke-linecap'] ?? 'butt', a['stroke-linejoin'] ?? 'miter'];
			// A ring has neither ends nor corners, so it need not say how they look.
			const ring = tag === 'circle' || tag === 'ellipse';
			if (!ring && (cap !== ends.cap || corner !== ends.join))
				throw new Error(`<${tag}> ends ${cap} and joins ${corner}; the lines of ${style} end ${ends.cap} and join ${ends.join}`);
			const key = short(width);
			const line = lines.get(key);
			if (line) line[0] += d;
			else {
				lines.set(key, [d, Number(key)]);
				parts.push(lines.get(key));
			}
		}
		return '';
	});
	if (rest.trim() !== '') throw new Error(`not a plain shape: ${rest.trim().slice(0, 40)}`);
	if (parts.length === 0) throw new Error('draws nothing');
	return parts;
}

// ── the modules ──────────────────────────────────────────────────────────────

/** `arrow-left` is exported as `iconArrowLeft`. */
export const constantOf = (name) => 'icon' + name.replace(/(?:^|-)([a-z0-9])/g, (_, c) => c.toUpperCase());

const HEADER = [
	'// Generated by `npm run assets:manifest` (scripts/icon-data.mjs) from assets/<style>/icons. Do not edit by hand: change the SVG, then',
	'// regenerate.'
];

const literal = (parts) => `[${parts.map(([d, line]) => `['${d}'${line === undefined ? '' : `, ${String(line)}`}]`).join(', ')}]`;

/**
 * The TypeScript modules of some signs, by file name. Every sign is a module of its own, so that an app, a page and a custom element
 * only load the ones they draw.
 * `signs` maps the name of a sign to its parts by style, `mirrored` has the names that point along the reading direction.
 */
export function iconModules(signs, mirrored) {
	const names = Object.keys(signs);
	const modules = names.map((name) => {
		const fields = [
			...(mirrored.has(name) ? ['mirror: true'] : []),
			...Object.entries(signs[name]).map(([style, parts]) => `${style}: ${literal(parts)}`)
		];
		const lines = [...HEADER, "import type { IconArt } from '../types.js';", '', `export const ${constantOf(name)}: IconArt = {`];
		return [`${name}.ts`, [...lines, fields.map((field) => `\t${field}`).join(',\n'), '};', ''].join('\n')];
	});
	const all = names.map((name) => `export { ${constantOf(name)} } from './${name}.js';`);
	const loaders = names.map((name) => `\t'${name}': async () => (await import('./${name}.js')).${constantOf(name)}`);
	return {
		...Object.fromEntries(modules),
		'index.ts': [...HEADER, ...all, ''].join('\n'),
		'load.ts': [
			...HEADER,
			"import type { IconName } from '../names.js';",
			"import type { IconArt } from '../types.js';",
			'',
			'/** Loads one sign by its name, each from a file of its own. */',
			'export const ICON_LOADERS: Readonly<Record<IconName, () => Promise<IconArt>>> = {',
			loaders.join(',\n'),
			'};',
			''
		].join('\n')
	};
}
