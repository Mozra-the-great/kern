/**
 * Icon: one drawing per style in the same <svg>, of which the theme shows its own (tests/tokens/icons.test.ts), what a sign without some
 * of the styles looks like, how lines, areas and areas with holes are drawn, sizes, the text alternative and the mirror for right to left.
 */
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import { ART_STYLES } from '../../src/lib/components/art-styles.js';
import Icon from '../../src/lib/components/Icon.svelte';
import type { IconArt } from '../../src/lib/icons/types.js';
import { iconCheck } from '../../src/lib/icons/signs/check.js';
import { signIn } from './icons.js';

const ALL: IconArt = {
	code: [['M1 1h1v1z']],
	pop: [['M2 2h2', 2.5], ['M2 3h1v1z']],
	line: [['M3 3h3', 2]],
	flower: [['M4 4h9v9h-9zM6 6h2v2h-2z', 0]]
};
const sign = (container: HTMLElement): SVGSVGElement => container.querySelector('svg') as SVGSVGElement;
const drawn = (container: HTMLElement): (string | null)[][] =>
	[...sign(container).querySelectorAll('path')].map((path) =>
		['data-style', 'd', 'stroke-width', 'fill-rule'].map((name) => path.getAttribute(name))
	);

describe('Icon', () => {
	it('draws every style, each marked with its name, lines and areas as the sign says', () => {
		const { container } = render(Icon, { icon: ALL });
		expect(sign(container).getAttribute('viewBox')).toBe('0 0 24 24');
		expect(drawn(container)).toEqual([
			['code', 'M1 1h1v1z', null, null],
			['pop', 'M2 2h2', '2.5', null],
			['pop', 'M2 3h1v1z', null, null],
			['line', 'M3 3h3', '2', null],
			['flower', 'M4 4h9v9h-9zM6 6h2v2h-2z', null, 'evenodd']
		]);
	});

	it('gives a style without a drawing the first one there is', () => {
		const { container } = render(Icon, { icon: { pop: [['M2 2h2', 2.5]], line: [['M3 3h3', 2]] } });
		expect(drawn(container).map(([style, d]) => [style, d])).toEqual([
			['code', 'M2 2h2'],
			['pop', 'M2 2h2'],
			['line', 'M3 3h3'],
			['flower', 'M2 2h2']
		]);
	});

	it('shows a sign with one drawing in every theme: nothing depends on the style', () => {
		const { container } = render(Icon, { icon: { line: [['M3 3h3', 2]], pop: undefined } });
		expect(drawn(container)).toEqual([[null, 'M3 3h3', '2', null]]);
	});

	it('stays an empty box without a sign, for plain JavaScript that has none yet', () => {
		for (const icon of [undefined, {}]) {
			const { container } = render(Icon, { icon: icon as unknown as IconArt });
			expect(drawn(container)).toEqual([]);
			expect(sign(container).getAttribute('data-size')).toBe('md');
		}
	});

	it('takes a size of the theme or a number of pixels', () => {
		const sizes = (['xs', 'sm', 'md', 'lg', undefined, 40, 0] as const).map((size) => {
			const svg = sign(render(Icon, { icon: ALL, size }).container);
			return ['data-size', 'width', 'height'].map((name) => svg.getAttribute(name));
		});
		expect(sizes).toEqual([
			['xs', null, null],
			['sm', null, null],
			['md', null, null],
			['lg', null, null],
			['md', null, null],
			[null, '40', '40'],
			[null, '0', '0']
		]);
	});

	it('is decoration without a label and an image with one', () => {
		const { container, rerender } = render(Icon, { icon: ALL, label: undefined, class: 'mine' });
		expect(sign(container).getAttribute('aria-hidden')).toBe('true');
		expect(sign(container).getAttribute('role')).toBeNull();
		expect(sign(container).classList.contains('mine')).toBe(true);
		return rerender({ label: '' }).then(async () => {
			expect(sign(container).getAttribute('aria-hidden')).toBe('true');
			await rerender({ label: 'Saved' });
			expect(screen.getByRole('img', { name: 'Saved' })).toBe(sign(container));
			expect(sign(container).getAttribute('aria-hidden')).toBeNull();
		});
	});

	it('is mirrored where the sign asks for it, unless told otherwise', () => {
		const mirrored = (icon: IconArt, mirror?: boolean): boolean =>
			sign(render(Icon, { icon, mirror }).container).hasAttribute('data-mirror');
		expect([mirrored(ALL), mirrored({ ...ALL, mirror: true }), mirrored({ ...ALL, mirror: true }, false), mirrored(ALL, true)]).toEqual([
			false,
			true,
			false,
			true
		]);
	});

	it('changes the sign with its prop', async () => {
		const { container, rerender } = render(Icon, { icon: ALL });
		await rerender({ icon: iconCheck });
		expect(signIn(container)).toBe('iconCheck');
		expect(new Set(drawn(container).map(([style]) => style))).toEqual(new Set(ART_STYLES));
	});
});
