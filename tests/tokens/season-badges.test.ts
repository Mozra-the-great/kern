/**
 * The badge tokens of the season button (#283): `--k-season-badge-<style>` is the `display` of the picture of one style, so the theme
 * alone decides which one shows. Every theme of kern shows its own and no other; a theme of your own that sets none of the tokens shows
 * Code's (docs/themes.md, README "Das Abzeichen im eigenen Stil").
 */
import { describe, expect, it } from 'vitest';
import { ART_STYLES } from '../../src/lib/components/art-styles.js';
import { loadRules, resolveTokens, themeVariants } from './theme-css.ts';

const rules = loadRules('src/lib/themes/index.css');
/** The styles whose badge shows in a theme. */
const shown = (theme: string): string[] =>
	ART_STYLES.filter((style) => resolveTokens(rules, theme).get(`--k-season-badge-${style}`) !== 'none');

describe('the badge of the season button', () => {
	it.each(themeVariants(rules))('%s shows the badge of its own style', (theme) => {
		const brand = theme.split('-')[0] ?? '';
		expect(shown(theme)).toEqual([brand === 'stuffcloud' ? 'code' : brand]);
	});

	it("shows Code's in a theme of your own, in 24 px, and with Code's own theme in 32", () => {
		expect(shown('my-brand')).toEqual(['code']);
		expect(resolveTokens(rules, 'my-brand').get('--k-season-badge-size')).toBe('24px');
		expect(resolveTokens(rules, 'code').get('--k-season-badge-size')).toBe('32px');
	});
});
