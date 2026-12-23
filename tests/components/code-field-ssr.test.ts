/** Server-rendered markup of CodeField (#246): the first paint holds the value, the constraint and the cells. */
import { describe, expect, it } from 'vitest';
import CodeField from '../../src/lib/components/CodeField.svelte';
import { html, one, tags, text } from './html.js';

describe('CodeField on the server', () => {
	it('renders one input with the digits and hidden cells with a separator', () => {
		const markup = html(CodeField, { label: 'Code', name: 'otp', value: '12-34', groups: [3, 3], error: 'Wrong', class: 'mine' });
		const input = one(markup, 'input');
		expect(input.attrs).toMatchObject({
			name: 'otp',
			type: 'text',
			value: '1234',
			inputmode: 'numeric',
			autocomplete: 'one-time-code',
			pattern: '[0-9]{6}',
			'aria-invalid': 'true'
		});
		expect(input.attrs['maxlength']).toBeUndefined();
		expect(one(markup, 'label').attrs['for']).toBe(input.attrs['id']);
		expect(tags(markup).filter((t) => t.attrs['class']?.split(' ').includes('cell'))).toHaveLength(6);
		expect(tags(markup).find((t) => t.attrs['class']?.split(' ').includes('cells'))?.attrs['aria-hidden']).toBe('true');
		expect(text(markup).replace(/\s/g, '')).toContain('123-4');
	});

	it('without a value the cells are empty', () => {
		const markup = html(CodeField, { length: 12 });
		expect(one(markup, 'input').attrs['pattern']).toBe('[0-9]{12}');
		expect(text(markup).trim()).toBe('');
	});
});
