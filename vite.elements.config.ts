/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// Builds src/elements/* as custom elements (<k-button>, <k-modal>, …).
// The core components in src/lib are compiled into them; only the wrappers
// register tags, so warnings about custom-element props in src/lib are noise.
//
// Entry points (#33), one ES build with shared chunks:
// - kern-elements.js          all tags (src/elements/index.ts)
// - elements/<name>.js        one tag each, e.g. elements/date-picker.js → <k-date-picker>
// - chunks/*.js               the Svelte runtime and components, shared by all entries, and one file per sign of <k-icon>,
//                             loaded when a page shows it
// Per-element entries are virtual modules generated from the wrapper file names
// (KDatePicker.svelte → date-picker → k-date-picker).

const dir = fileURLToPath(new URL('./src/elements/', import.meta.url)).replaceAll('\\', '/');
const wrappers = readdirSync(dir)
	.filter((f) => /^K[A-Za-z]+\.svelte$/.test(f))
	.sort();
const nameOf = (file: string) =>
	file
		.replace(/\.svelte$/, '')
		.replace(/^K/, '')
		.replace(/(?<!^)[A-Z]/g, (c) => `-${c}`)
		.toLowerCase();

/** Tags an entry registers besides its own: items are useless without their container. */
const companions: Record<string, string[]> = { accordion: ['accordion-item'] };
/** The season API (#184): `elements/season` and `elements/season-decor` bring window.kern.season and window.kern.themeTexts and export it. */
const seasonNames =
	'setSeason, resetSeason, getSeason, setSeasonDecorations, seasonOn, SEASON_SETS, setThemeTexts, resetThemeTexts, getThemeTexts, getThemeTextsLang, registerThemeTexts, setThemeTextsLocale, themeTextsEn, deThemeTexts';
const seasonModule = `import { installSeasonGlobal } from ${JSON.stringify(dir + 'season-global.ts')};
installSeasonGlobal();
export { ${seasonNames} } from ${JSON.stringify(dir + 'season-global.ts')};
`;
/** Extra modules an entry loads: the toaster also brings window.kern and exports the toast API, the live announcer `announce`. */
const extras: Record<string, string> = {
	toaster: `import { installGlobal } from ${JSON.stringify(dir + 'global.ts')};\ninstallGlobal();\nexport { toast, dismissToast } from ${JSON.stringify(dir + 'global.ts')};\n`,
	'live-announcer': `import { installGlobal } from ${JSON.stringify(dir + 'global.ts')};\ninstallGlobal();\nexport { announce } from ${JSON.stringify(dir + 'global.ts')};\n`,
	'season-decor': seasonModule
};
/** Entries without a tag: `elements/strings` sets the default texts (window.kern.strings) and registers the built-in bundles, `elements/accent` brings window.kern.accent, `elements/season` window.kern.season and window.kern.themeTexts. */
const accentNames = 'accentTokens, accentCss, installAccent, removeAccent, applyAccent, clearAccent, createAccentScript';
const plain: Record<string, string> = {
	accent: `import { installGlobal } from ${JSON.stringify(dir + 'global.ts')};
installGlobal();
export { ${accentNames} } from ${JSON.stringify(dir + 'global.ts')};
`,
	season: seasonModule,
	strings: `import { installGlobal, registerLocales } from ${JSON.stringify(dir + 'global.ts')};\ninstallGlobal();\nregisterLocales();\nexport { setStrings, resetStrings, getStrings, getLang, registerStrings, setLocale, followLang, en, de } from ${JSON.stringify(dir + 'global.ts')};\n`
};

// Lib mode resolves entries against the project root, so the marker may come back as an absolute path.
const MARK = 'kern-entry:';
const PREFIX = '\0' + MARK;
function entries(): Plugin {
	const files = new Map(wrappers.map((f) => [nameOf(f), f]));
	return {
		name: 'kern-element-entries',
		resolveId(id) {
			const at = id.indexOf(MARK);
			return at === -1 ? null : PREFIX + id.slice(at + MARK.length);
		},
		load(id) {
			if (!id.startsWith(PREFIX)) return null;
			const name = id.slice(PREFIX.length);
			const standalone = plain[name];
			if (standalone !== undefined) return standalone;
			const names = [name, ...(companions[name] ?? [])];
			let code = `import { define } from ${JSON.stringify(dir + 'define.ts')};\n`;
			names.forEach((n, i) => {
				const file = files.get(n);
				if (!file) throw new Error(`No wrapper for ${n}`);
				code += `import C${i} from ${JSON.stringify(dir + file)};\ndefine('k-${n}', C${i});\n`;
			});
			return code + (extras[name] ?? '');
		}
	};
}

/**
 * The signs in the all-in-one file (#288). `<k-icon>` loads a sign by its name from a file of its own, so the file does not grow by all of
 * them. The ones kern's own components draw are in it anyway: here they come from there, without a request, and without this step the bundler
 * would move them into a chunk the file could not run without.
 */
function builtInSigns(): Plugin {
	const components = fileURLToPath(new URL('./src/lib/components/', import.meta.url));
	const used = new Set<string>();
	for (const file of readdirSync(components))
		for (const [, name] of readFileSync(components + file, 'utf8').matchAll(/from '\.\.\/icons\/signs\/([a-z-]+)\.js'/g))
			used.add(name ?? '');
	return {
		name: 'kern-built-in-signs',
		enforce: 'pre',
		transform(code, id) {
			if (!id.replaceAll('\\', '/').endsWith('/src/lib/icons/signs/load.ts')) return null;
			const imports: string[] = [];
			const loaders = code.replace(/\(await import\('\.\/([a-z-]+)\.js'\)\)\.(\w+)/g, (lazy: string, name: string, constant: string) => {
				if (!used.has(name)) return lazy;
				imports.push(`import { ${constant} } from './${name}.js';\n`);
				return constant;
			});
			if (imports.length !== used.size)
				throw new Error('kern-built-in-signs: src/lib/icons/signs/load.ts does not have every sign the components use.');
			return { code: imports.join('') + loaders, map: null };
		},
		generateBundle(_options, bundle) {
			for (const file of Object.values(bundle))
				if (file.type === 'chunk' && file.isEntry && file.imports.length > 0)
					throw new Error(`${file.fileName} must run on its own, but it imports ${file.imports.join(', ')}.`);
		}
	};
}

// Two passes (package.json "build:elements"): `--mode bundle` writes the all-in-one file as one
// self-contained module (one request, compresses as a whole; ~35 % smaller gzip than the same
// code spread over shared chunks), `--mode entries` adds the per-element entries and their
// shared chunks next to it. Both write the files of the signs, which are the same (same name, same content).
export default defineConfig(({ mode }) => {
	const bundle = mode === 'bundle';
	return {
		plugins: [
			entries(),
			...(bundle ? [builtInSigns()] : []),
			svelte({
				compilerOptions: { customElement: true, css: 'injected' },
				onwarn(w, handler) {
					if (w.code === 'custom_element_props_identifier' && w.filename?.includes('src/lib/')) return;
					handler?.(w);
				}
			})
		],
		build: {
			outDir: 'dist-elements',
			emptyOutDir: bundle,
			minify: true,
			lib: {
				entry: bundle
					? { 'kern-elements': 'src/elements/index.ts' }
					: Object.fromEntries([...wrappers.map(nameOf), ...Object.keys(plain)].map((n) => [`elements/${n}`, MARK + n])),
				formats: ['es'],
				fileName: (_format, entryName) => `${entryName}.js`
			},
			rollupOptions: {
				output: { chunkFileNames: 'chunks/[name]-[hash].js' }
			}
		}
	};
});
