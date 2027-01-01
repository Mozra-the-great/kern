/**
 * The set of one-colour signs (docs/icons.md, #288): every name has its four drawings in assets/<style>/icons and every drawing a name, the
 * modules carry what the files say (`npm run assets:check` compares them in full), and the names read the same in the code, in the typings of
 * the elements and in the docs. What the converter does with a file is tested in icon-data.test.ts.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error the script is plain JavaScript without declarations
import { iconParts, MIRRORED } from '../../scripts/icon-data.mjs';
import { ART_STYLES, type ArtStyle } from '../../src/lib/components/art-styles.js';
import {
	ICON_GROUPS,
	ICON_LOADERS,
	ICON_NAMES,
	isIconName,
	type IconArt,
	type IconName,
	type IconPart
} from '../../src/lib/icons/index.js';
import * as signs from '../../src/lib/icons/signs/index.js';

const partsOf = iconParts as (svg: string, style: ArtStyle) => IconPart[];
const mirrored = MIRRORED as ReadonlySet<string>;
const root = resolve(import.meta.dirname, '../..');
const folder = (style: ArtStyle): string => join(root, 'assets', style, 'icons');
const sorted = (names: Iterable<string>): string[] => [...names].sort();
const constantOf = (name: string): string => `icon${name.replace(/(?:^|-)(.)/g, (_, letter: string) => letter.toUpperCase())}`;
const art: Readonly<Record<string, IconArt>> = signs;

describe('the one-colour signs', () => {
	it('lists every name once, in lower case', () => {
		expect(new Set(ICON_NAMES).size).toBe(ICON_NAMES.length);
		expect(ICON_NAMES).toEqual(Object.values(ICON_GROUPS).flat());
		expect(ICON_NAMES.filter((name) => !/^[a-z]+(-[a-z]+)*$/.test(name))).toEqual([]);
	});

	it('knows its own names and no others', () => {
		expect(ICON_NAMES.every(isIconName)).toBe(true);
		for (const other of ['', 'Home', 'icon-home', 'constructor', undefined, null, 3, ['home']])
			expect(isIconName(other), String(other)).toBe(false);
	});

	it.each(ART_STYLES)('%s has a file for every name and no other file', (style) => {
		const files = readdirSync(folder(style)).filter((file) => file !== 'manifest.json');
		expect(sorted(files)).toEqual(sorted(ICON_NAMES.map((name) => `${name}.svg`)));
	});

	it('exports one constant for every name, with a drawing in every style, and mirrors what points somewhere', () => {
		expect(sorted(Object.keys(art))).toEqual(sorted(ICON_NAMES.map(constantOf)));
		for (const name of ICON_NAMES) {
			const sign = art[constantOf(name)];
			expect(
				ART_STYLES.filter((style) => (sign?.[style]?.length ?? 0) > 0),
				name
			).toEqual(ART_STYLES);
			expect(sign?.mirror === true, `${name} is mirrored`).toBe(mirrored.has(name));
		}
		expect([...mirrored].filter((name) => !isIconName(name))).toEqual([]);
	});

	it('loads each sign by its name', async () => {
		expect(sorted(Object.keys(ICON_LOADERS))).toEqual(sorted(ICON_NAMES));
		const loaded = await Promise.all(
			ICON_NAMES.map(async (name) => [name, (await ICON_LOADERS[name]()) === art[constantOf(name)]] as const)
		);
		expect(loaded.filter(([, same]) => !same)).toEqual([]);
	});

	it.each(ART_STYLES)('%s: no two signs are the same drawing', (style) => {
		const seen = new Map<string, IconName>();
		const twins: string[] = [];
		for (const name of ICON_NAMES) {
			const drawing = JSON.stringify(partsOf(readFileSync(join(folder(style), `${name}.svg`), 'utf8'), style));
			const first = seen.get(drawing);
			if (first !== undefined) twins.push(`${first} and ${name}`);
			seen.set(drawing, name);
		}
		expect(twins).toEqual([]);
	});

	it('has the same names in the typings of the elements and in the docs', () => {
		const union = /export type IconName =([^;]+);/.exec(readFileSync(join(root, 'src/elements/types.ts'), 'utf8'))?.[1] ?? '';
		expect([...union.matchAll(/'([a-z-]+)'/g)].map(([, name]) => name)).toEqual([...ICON_NAMES]);
		const docs = readFileSync(join(root, 'docs/icons.md'), 'utf8');
		const meaning = docs.slice(docs.indexOf('## What each sign means'), docs.indexOf('## Files'));
		expect([...meaning.matchAll(/^\| `([a-z-]+)` \|/gm)].map(([, name]) => name)).toEqual([...ICON_NAMES]);
		const count = String(ICON_NAMES.length);
		expect(docs).toContain(`${count} signs for buttons`);
		expect(readFileSync(join(root, 'README.md'), 'utf8')).toContain(`${count} Zeichen in einer Farbe`);
	});
});
