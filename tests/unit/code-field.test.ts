/** The pure rules of CodeField (#246): length, cleaning, groups. */
import { describe, expect, it } from 'vitest';
import { codeBreaks, codeDigits, codeLength } from '../../src/lib/components/code-field.js';

describe('codeLength', () => {
	it.each([
		[undefined, 6],
		[NaN, 6],
		[Infinity, 6],
		[0, 1],
		[-3, 1],
		[4.9, 4],
		[8, 8],
		[99, 32]
	])('%s gives %s', (length, expected) => expect(codeLength(length)).toBe(expected));
});

describe('codeDigits', () => {
	it.each([
		['123 456', '123456'],
		['000-000', '000000'],
		['１２３', '123'],
		['a1b2', '12'],
		['١٢٣', ''],
		['', ''],
		[null, ''],
		[undefined, '']
	])('%j gives %j', (text, expected) => expect(codeDigits(text)).toBe(expected));
	it('cleans first and cuts then', () => {
		expect(codeDigits('12-34-56-78', 6)).toBe('123456');
		expect(codeDigits('12', 6)).toBe('12');
	});
});

describe('codeBreaks', () => {
	it.each([
		[[3, 3], 6, [3]],
		[[2, 2, 2], 6, [2, 4]],
		[[1, 5], 6, [1]],
		[[6], 6, []]
	])('%j of %i gives %j', (groups, count, expected) => expect(codeBreaks(groups, count)).toEqual(expected));
	it.each([[[]], [[3, 4]], [[3]], [[3, 0, 3]], [[7, -1]], [[2.5, 3.5]], [[NaN, 6]], [[Infinity]], [undefined]])(
		'%j is one group',
		(groups) => expect(codeBreaks(groups, 6)).toEqual([])
	);
	it('does not throw on something that is no list (plain JavaScript callers)', () => {
		expect(codeBreaks('33' as unknown as number[], 6)).toEqual([]);
		expect(codeBreaks(null as unknown as number[], 6)).toEqual([]);
	});
});
