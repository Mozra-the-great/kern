// Size budget of the custom-elements build (#33). Prints raw and gzip sizes of
// - the all-in-one bundle (kern-elements.js and every chunk it imports),
// - a sample app that imports five element entries (button, input, select, modal, tabs),
// - one element (button),
// - the Svelte component `Sticker` alone (#208), bundled by Vite from the package output `dist/` the way a
//   consumer imports it: `import { Sticker } from '@mozra-the-great/kern'`, minified, JS and CSS together.
//   It guards the import graph of `Sticker` (it must not pull the sticker category tables or anything else
//   it does not draw with); it needs `npm run package` (part of `npm run build`) first,
// - `Sticker` on top of an app shell that has `Mascot` and `CODE_ART` (#208): the files of a lazy page that
//   imports `Sticker`. They must hold the component and none of the art tables the shell already carries,
// and fails when one of them grows more than 10 % over scripts/ci/size-baseline.json.
// A size is the sum of the files a browser loads for that import, chunks shared once.
// Usage: node scripts/ci/size-budget.mjs [--update [name ...]]
//   --update           rewrites the whole baseline
//   --update <name>    rewrites only the named entries (e.g. "Sticker (bundled)"), the others keep their budget
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = resolve(import.meta.dirname, '../..');
const dist = join(root, 'dist-elements');
const pkgDist = join(root, 'dist');
const baselineFile = join(import.meta.dirname, 'size-baseline.json');
const TOLERANCE = 1.1;

const groups = {
	'all-in-one': ['kern-elements.js'],
	'5 elements': ['button', 'input', 'select', 'modal', 'tabs'].map((n) => `elements/${n}.js`),
	'1 element': ['elements/button.js']
};

/** Every file loaded for `entry`: the entry and its static imports, transitively. */
function closure(entry, seen = new Set()) {
	if (seen.has(entry)) return seen;
	seen.add(entry);
	const code = readFileSync(join(dist, entry), 'utf8');
	for (const m of code.matchAll(/(?:import|export)\s*(?:[^'"]*?from\s*)?["'](\.{1,2}\/[^"']+)["']/g)) {
		closure(join(dirname(entry), m[1]).replaceAll('\\', '/'), seen);
	}
	return seen;
}

const result = {};
for (const [name, entries] of Object.entries(groups)) {
	const files = new Set();
	for (const e of entries) closure(e, files);
	let raw = 0;
	let gzip = 0;
	for (const f of files) {
		const buf = readFileSync(join(dist, f));
		raw += buf.length;
		gzip += gzipSync(buf, { level: 9 }).length;
	}
	result[name] = { files: files.size, raw, gzip };
}

/**
 * Bundles `source` (a module that imports from the package output) the way an app build does and returns
 * the size of the emitted .js and .css files. Vite is a dev dependency, loaded only here.
 * With `page` (the source of a second module, `./page.js`) the entry is a shell that loads that page lazily,
 * and only the files of the page count: everything the shell loads up front is left out, so the number is what
 * the page costs on top of the shell (`absent` is searched in those files only).
 */
async function bundled(source, absent = [], page = undefined) {
	const entryFile = join(pkgDist, 'index.js');
	try {
		readFileSync(entryFile);
	} catch {
		console.error(`dist/index.js is missing: run \`npm run package\` (or \`npm run build\`) first.`);
		process.exit(1);
	}
	const { build } = await import('vite');
	const { svelte } = await import('@sveltejs/vite-plugin-svelte');
	const dir = mkdtempSync(join(tmpdir(), 'kern-size-'));
	try {
		const input = join(dir, 'entry.js');
		const pkg = pathToFileURL(entryFile).href;
		writeFileSync(input, source(pkg));
		if (page !== undefined) writeFileSync(join(dir, 'page.js'), page(pkg));
		const out = join(dir, 'out');
		await build({
			root: dir,
			configFile: false,
			logLevel: 'silent',
			plugins: [svelte({ configFile: false })],
			build: { outDir: out, emptyOutDir: true, minify: true, manifest: page !== undefined, rollupOptions: { input } }
		});
		let files = readdirSync(out, { recursive: true, encoding: 'utf8' })
			.filter((f) => /\.(js|css)$/.test(f))
			.map((f) => f.replaceAll('\\', '/'));
		if (page !== undefined) {
			// What the shell loads up front: its entry chunk, the chunks it imports statically and their CSS.
			const manifest = JSON.parse(readFileSync(join(out, '.vite/manifest.json'), 'utf8'));
			const upfront = new Set();
			const visit = (key) => {
				const chunk = manifest[key];
				if (chunk === undefined || upfront.has(chunk.file)) return;
				upfront.add(chunk.file);
				for (const css of chunk.css ?? []) upfront.add(css);
				for (const dep of chunk.imports ?? []) visit(dep);
			};
			for (const [key, chunk] of Object.entries(manifest)) if (chunk.isEntry === true) visit(key);
			files = files.filter((f) => !upfront.has(f));
		}
		let raw = 0;
		let gzip = 0;
		const leaked = [];
		for (const f of files) {
			const buf = readFileSync(join(out, f));
			raw += buf.length;
			gzip += gzipSync(buf, { level: 9 }).length;
			for (const needle of absent) {
				if (buf.includes(needle)) leaked.push(needle);
			}
		}
		return { files: files.length, raw, gzip, leaked };
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

// The 10 % tolerance is wider than the category tables (about 2 kB raw), so the bundle is also checked for a
// string only they contain (the category id "hosting"): it must not appear in a bundle that only draws a sticker.
const sticker = await bundled((pkg) => `import { Sticker } from ${JSON.stringify(pkg)};\nconsole.log(Sticker);\n`, ['hosting']);
result['Sticker (bundled)'] = sticker;
let leakedFailed = sticker.leaked.length > 0;
if (leakedFailed) console.error(`The bundled Sticker contains the sticker category tables (found: ${sticker.leaked.join(', ')}).`);

// An app whose shell already has `Mascot` and `CODE_ART` and loads a page with `Sticker` lazily (#208): the files of
// that page are what `Sticker` costs there. The grids must come from the shell's `CODE_ART`, not from a copy in the
// page, and the page must not carry the name list either: a grid key (`sticker-qr`) or a name (`pdf-merge`) in the
// page's files means a copy.
const lazy = await bundled(
	(pkg) =>
		`import { Mascot, CODE_ART } from ${JSON.stringify(pkg)};\nconsole.log(Mascot, CODE_ART);\nimport('./page.js').then((m) => console.log(m.default));\n`,
	['sticker-qr', 'pdf-merge'],
	(pkg) => `import { Sticker } from ${JSON.stringify(pkg)};\nexport default Sticker;\n`
);
result['Sticker on top of Mascot'] = lazy;
if (lazy.leaked.length > 0) {
	leakedFailed = true;
	console.error(
		`A lazy page with Sticker carries its own copy of the sticker grids or names (found: ${lazy.leaked.join(', ')}); they must come from CODE_ART.`
	);
}

const kb = (n) => `${(n / 1024).toFixed(1)} kB`;
let baseline = (() => {
	try {
		return JSON.parse(readFileSync(baselineFile, 'utf8'));
	} catch {
		return {};
	}
})();

const updateAt = process.argv.indexOf('--update');
if (updateAt !== -1) {
	const only = process.argv.slice(updateAt + 1).filter((a) => !a.startsWith('--'));
	const unknown = only.filter((n) => !(n in result));
	if (unknown.length > 0) {
		console.error(`Unknown baseline entry: ${unknown.join(', ')} (known: ${Object.keys(result).join(', ')})`);
		process.exit(1);
	}
	const entries = Object.entries(result).filter(([k]) => only.length === 0 || only.includes(k));
	const out = { ...baseline, ...Object.fromEntries(entries.map(([k, v]) => [k, { raw: v.raw, gzip: v.gzip }])) };
	writeFileSync(baselineFile, JSON.stringify(out, null, '\t') + '\n');
	baseline = out;
	console.log(`Baseline written (${entries.map(([k]) => k).join(', ')}): ${baselineFile}`);
}

let failed = leakedFailed;
console.log('| bundle | files | raw | gzip | budget gzip (+10 %) |');
console.log('|---|---:|---:|---:|---:|');
for (const [name, v] of Object.entries(result)) {
	const b = baseline[name];
	const over = b && (v.raw > b.raw * TOLERANCE || v.gzip > b.gzip * TOLERANCE);
	if (!b) console.log(`(no baseline for "${name}")`);
	if (over) failed = true;
	console.log(
		`| ${name} | ${v.files} | ${kb(v.raw)} | ${kb(v.gzip)} | ${b ? kb(b.gzip * TOLERANCE) : '-'}${over ? ' **over budget**' : ''} |`
	);
}
if (failed) {
	console.error('Size budget exceeded. If the growth is intended, run `node scripts/ci/size-budget.mjs --update` and commit the baseline.');
	process.exit(1);
}
