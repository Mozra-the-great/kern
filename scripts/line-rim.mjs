// The white rim round Line's figures (docs/artwork.md, "The rim").
//
// You draw only the ink, as one group:
//   <g class="ink" fill="#fff" stroke="#18181A" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"> … </g>
// and this writes a copy of its outlines, white and 14.56 wide, as <g class="hl"> behind it, so that the ink reads on a
// dark ground. A rim that is already there is replaced. Parts without a stroke (pupils) get none, parts with
// fill="none" stay open lines, and a moving part (class "pt pt-…") keeps its class, so its rim moves along.
//
// Usage: node scripts/line-rim.mjs <file.svg> …     rewrites the files in place
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const RIM = { class: 'hl', fill: '#fff', stroke: '#fff', 'stroke-width': '14.56', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
/** What a copied part takes from the rim group instead of bringing its own. */
const OWN = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'class', 'id', 'opacity'];
const NOT_DRAWN = ['clipPath', 'defs', 'mask', 'title', 'desc'];

/** Removes what the rim does not show and what it sets itself; `stroked` is whether the parent draws an outline. */
function toRim(parent, stroked) {
	for (const node of [...parent.childNodes]) {
		if (node.nodeType !== 1) {
			if (node.nodeType === 8) node.remove();
			continue;
		}
		const stroke = node.getAttribute('stroke');
		const outlined = stroke === null ? stroked : stroke !== 'none';
		const group = node.tagName === 'g';
		if (NOT_DRAWN.includes(node.tagName) || node.hasAttribute('clip-path') || (!group && !outlined)) {
			node.remove();
			continue;
		}
		const open = node.getAttribute('fill') === 'none';
		const moving = /^pt\b/.test(node.getAttribute('class') ?? '') ? node.getAttribute('class') : null;
		for (const name of OWN) node.removeAttribute(name);
		if (open) node.setAttribute('fill', 'none');
		if (moving !== null) node.setAttribute('class', moving);
		toRim(node, outlined);
		if (group && node.children.length === 0) node.remove();
	}
}

/** The SVG text with its rim written anew from the ink group. Throws without exactly one ink group. */
export function withRim(svg) {
	const { window } = new JSDOM(svg, { contentType: 'image/svg+xml' });
	const doc = window.document;
	for (const old of doc.querySelectorAll('g.hl')) {
		if (old.nextSibling?.nodeType === 3) old.nextSibling.remove();
		old.remove();
	}
	const inks = doc.querySelectorAll('g.ink');
	if (inks.length !== 1) throw new Error(`expected one <g class="ink">, found ${String(inks.length)}`);
	const [ink] = inks;
	const rim = ink.cloneNode(true);
	toRim(rim, true);
	for (const { name } of [...rim.attributes]) rim.removeAttribute(name);
	for (const [name, value] of Object.entries(RIM)) rim.setAttribute(name, value);
	ink.before(rim, doc.createTextNode('\n'));
	const text = new window.XMLSerializer().serializeToString(doc);
	// Lines that only held a removed part or comment are empty now.
	return `${text.replace(/\n[ \t]*(?=\n)/g, '').trimEnd()}\n`;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const files = process.argv.slice(2);
	if (files.length === 0) {
		console.error('usage: node scripts/line-rim.mjs <file.svg> …');
		process.exit(2);
	}
	for (const file of files) {
		const before = readFileSync(file, 'utf8');
		const after = withRim(before);
		if (after !== before) writeFileSync(file, after);
		console.log(`${file}: ${after === before ? 'unchanged' : 'rim written'}`);
	}
}
