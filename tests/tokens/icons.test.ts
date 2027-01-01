/**
 * The tokens of the one-colour signs (#288): `--k-icon-<style>` is the `display` of the drawing of one style, so the theme alone decides
 * which one shows. Every theme of kern shows its own and no other; a theme of your own that sets none of them shows Line's.
 */
import { describe, expect, it } from 'vitest';
import { ART_STYLES } from '../../src/lib/components/art-styles.js';
import { loadRules, resolveTokens, themeVariants } from './theme-css.ts';

const rules = loadRules('src/lib/themes/index.css');
/** The styles whose signs show in a theme. */
const shown = (theme: string): string[] => ART_STYLES.filter((style) => resolveTokens(rules, theme).get(`--k-icon-${style}`) !== 'none');
const sizes = (theme: string): number[] =>
	['xs', 'sm', 'md', 'lg'].map((size) => {
		const value = resolveTokens(rules, theme).get(`--k-icon-${size}`) ?? '';
		expect(value, `--k-icon-${size} in ${theme}`).toMatch(/^\d+px$/);
		return Number.parseInt(value, 10);
	});

describe('signs in one colour', () => {
	it.each(themeVariants(rules))('%s shows the signs of its own style, in sizes that grow', (theme) => {
		const brand = theme.split('-')[0] ?? '';
		expect(shown(theme)).toEqual([brand === 'stuffcloud' ? 'code' : brand]);
		expect(sizes(theme)).toEqual([...sizes(theme)].sort((a, b) => a - b));
	});

	it("shows Line's in a theme of your own", () => {
		expect(shown('my-brand')).toEqual(['line']);
		expect(sizes('my-brand')).toEqual([14, 16, 20, 24]);
	});
});
