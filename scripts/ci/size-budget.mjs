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
// - `ThemeToggle` without and with `setSeason`, and `Mascot` (#257): what the page loads up front. Without `setSeason`
//   there must be no season code in it, with `setSeason` the season button must be there without another request,
// - `Icon` with one sign from `@mozra-the-great/kern/icons` (#288): that sign and no other, neither drawings nor names,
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
 * With `upfront` it is the other way round: only what the browser loads before any `import()` counts.
 * `modules` are the kern modules with code in the counted files, `later` the .js files left out.
 */
async function bundled(source, absent = [], page = undefined, upfrontOnly = false) {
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
		const built = await build({
			root: dir,
			configFile: false,
			logLevel: 'silent',
			plugins: [svelte({ configFile: false })],
			build: { outDir: out, emptyOutDir: true, minify: true, manifest: true, rollupOptions: { input } }
		});
		let files = readdirSync(out, { recursive: true, encoding: 'utf8' })
			.filter((f) => /\.(js|css)$/.test(f))
			.map((f) => f.replaceAll('\\', '/'));
		let later = 0;
		if (page !== undefined || upfrontOnly) {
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
			later = files.filter((f) => f.endsWith('.js') && !upfront.has(f)).length;
			files = files.filter((f) => upfront.has(f) === upfrontOnly);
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
		const modules = new Set();
		for (const chunk of [built].flat().flatMap((o) => o.output)) {
			if (chunk.type !== 'chunk' || !files.includes(chunk.fileName)) continue;
			for (const [id, m] of Object.entries(chunk.modules)) {
				if (m.renderedLength > 0) modules.add(id.replaceAll('\\', '/').split('/').at(-1));
			}
		}
		return { files: files.length, raw, gzip, leaked, modules, later };
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

// The 10 % tolerance is wider than the category tables (about 2 kB raw), so the bundle is also checked for the
// module that holds them: it must not be in a bundle that only draws a sticker. By module and not by text: the
// category ids are also names in the art catalogue (`marks/hosting`, #283), which every sticker needs.
const CATEGORY_MODULE = 'sticker-categories.js';
const sticker = await bundled((pkg) => `import { Sticker } from ${JSON.stringify(pkg)};\nconsole.log(Sticker);\n`);
result['Sticker (bundled)'] = sticker;
let leakedFailed = sticker.modules.has(CATEGORY_MODULE);
if (leakedFailed) console.error(`The bundled Sticker contains the sticker category tables (${CATEGORY_MODULE}).`);
// The counter-check: an app that asks for the categories has the module, so its name above is the right one.
const categories = await bundled((pkg) => `import { stickersOfCategory } from ${JSON.stringify(pkg)};\nconsole.log(stickersOfCategory);\n`);
if (!categories.modules.has(CATEGORY_MODULE)) {
	leakedFailed = true;
	console.error(`No ${CATEGORY_MODULE} in a bundle that uses the sticker categories: the check above looks for the wrong module.`);
}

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

// ThemeToggle in an app that never calls `setSeason` (#257): neither the season data (date rules, art, facts) nor the
// card of the season button (with Popover and Switch) may load with the page. Checked by module and by text, for the
// toggle alone and for a shell whose lazy page calls `setSeason`: a module that both share would land in the shell.
const SEASON_MODULES = [
	'season.js',
	'season-kit.js',
	'season-art.js',
	'seasons.js',
	'SeasonButton.svelte',
	'theme-texts.js',
	'theme-texts.svelte.js',
	'mascots.js',
	'code-art.js',
	'Popover.svelte',
	'Switch.svelte'
];
const SEASON_TEXT = ['seasonal/deco-', 'Hedgehogs sleep', 'k-theme-season', 'k-popover', 'k-switch'];
const toggleApp = (pkg) => `import { ThemeToggle } from ${JSON.stringify(pkg)};\nconsole.log(ThemeToggle);\n`;
const fail = (message) => {
	leakedFailed = true;
	console.error(message);
};
function withoutSeason(name, app, modules = SEASON_MODULES) {
	const found = [...app.leaked, ...modules.filter((m) => app.modules.has(m))];
	if (found.length > 0) fail(`${name} loads season code without setSeason (found: ${[...new Set(found)].join(', ')}).`);
}

const toggle = await bundled(toggleApp, SEASON_TEXT, undefined, true);
result['ThemeToggle (bundled)'] = toggle;
withoutSeason('An app with ThemeToggle', toggle);
withoutSeason(
	'The shell of an app that calls setSeason on a lazy page',
	await bundled(
		(pkg) => `${toggleApp(pkg)}import('./page.js').then((m) => m.start());\n`,
		SEASON_TEXT,
		(pkg) => `import { setSeason } from ${JSON.stringify(pkg)};\nexport const start = () => setSeason('auto');\n`,
		true
	)
);

// With `setSeason` the season button comes with it, so it is there in the same render (SSR, no layout shift). This is
// also the counter-check of the module names and texts above: all of them must be found here.
const seasonal = await bundled(
	(pkg) => `${toggleApp(pkg)}import { setSeason } from ${JSON.stringify(pkg)};\nsetSeason('auto');\n`,
	SEASON_TEXT,
	undefined,
	true
);
result['ThemeToggle with setSeason'] = seasonal;
const missing = [...SEASON_MODULES.filter((m) => !seasonal.modules.has(m)), ...SEASON_TEXT.filter((t) => !seasonal.leaked.includes(t))];
if (missing.length > 0) fail(`ThemeToggle with setSeason lacks season code up front (missing: ${missing.join(', ')}).`);
if (seasonal.later > 0)
	fail(`ThemeToggle with setSeason loads ${seasonal.later} more script(s) later; the season button must not wait for one.`);

// Mascot reads the season as well. It keeps the small table of the accessories, but not the facts or the card.
const mascot = await bundled((pkg) => `import { Mascot } from ${JSON.stringify(pkg)};\nconsole.log(Mascot);\n`, [], undefined, true);
result['Mascot (bundled)'] = mascot;
withoutSeason(
	'An app with Mascot',
	mascot,
	SEASON_MODULES.filter((m) => !['seasons.js', 'season-art.js', 'mascots.js', 'code-art.js'].includes(m))
);

// One sign out of the whole set (#288): the bundle has its drawing and no other, and neither the names nor the loaders.
const icons = pathToFileURL(join(pkgDist, 'icons/index.js')).href;
const signs = readdirSync(join(pkgDist, 'icons/signs')).filter((f) => f.endsWith('.js'));
const icon = await bundled(
	(pkg) =>
		`import { Icon } from ${JSON.stringify(pkg)};\nimport { iconSearch } from ${JSON.stringify(icons)};\nconsole.log(Icon, iconSearch);\n`
);
result['Icon with one sign'] = icon;
const drawn = [...signs, 'names.js'].filter((m) => icon.modules.has(m));
if (drawn.join() !== 'search.js') fail(`An app that draws the sign search has: ${drawn.join(', ') || 'none'}.`);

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
