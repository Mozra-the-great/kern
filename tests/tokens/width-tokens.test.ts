/** Layout widths (#250): every theme has them, in ascending order, and no component depends on them. */
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadRules, resolveTokens, themeVariants } from './theme-css.ts';

const WIDTHS = ['--k-width-form', '--k-width-content', '--k-width-page'];
const rules = loadRules('src/lib/themes/index.css');

describe('layout widths', () => {
	it.each(themeVariants(rules))('%s sets every width as a px length, from narrow to wide', (theme) => {
		const tokens = resolveTokens(rules, theme);
		const px = WIDTHS.map((name) => {
			const value = tokens.get(name) ?? '';
			expect(value, name).toMatch(/^\d+px$/);
			return parseInt(value, 10);
		});
		expect(px).toEqual([...px].sort((a, b) => a - b));
		expect(new Set(px).size).toBe(WIDTHS.length);
	});

	it('are for the app: no component reads them', () => {
		const dir = 'src/lib/components';
		const readers = readdirSync(dir).filter((file) => readFileSync(resolve(dir, file), 'utf8').includes('--k-width-'));
		expect(readers).toEqual([]);
	});
});
