/** The pure rules of CodeField (#246): length, cleaning, groups. */
import { describe, expect, it } from 'vitest';
import { codeBreaks, codeDigits, codeLength, parseCodeGroups } from '../../src/lib/components/code-field.js';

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
	it('only full-width digits are converted, not every character that contains a digit', () => {
		expect(codeDigits('m² 12345')).toBe('12345');
		expect(codeDigits('½①②⑳₃⒈𝟏')).toBe('');
		expect(codeDigits('０１２３４５６７８９')).toBe('0123456789');
	});
	it('takes a number from a plain JavaScript caller', () => {
		expect(codeDigits(123456 as unknown as string)).toBe('123456');
		expect(codeDigits(0 as unknown as string, 6)).toBe('0');
	});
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

describe('parseCodeGroups', () => {
	it.each([
		['3-3', [3, 3]],
		['3 3', [3, 3]],
		['3,3', [3, 3]],
		[' 2 , 2 -  2 ', [2, 2, 2]],
		['6', [6]],
		[
			[3, 3],
			[3, 3]
		]
	])('%j gives %j', (groups, expected) => expect(parseCodeGroups(groups)).toEqual(expected));
	it.each(['', '3--3', '-3', '3-', 'three', '3;3', '3.5 2.5', null, undefined, 6, {}])('%j is no list', (groups) =>
		expect(parseCodeGroups(groups)).toBeUndefined()
	);
	it('rejects a hostile text in linear time', () => {
		const start = performance.now();
		// 26 repeats took seconds with nested optional spaces; the long ones would never have ended
		expect(parseCodeGroups(`1${'  1'.repeat(26)}x`)).toBeUndefined();
		if (performance.now() - start < 500) {
			expect(parseCodeGroups(`1${'  1'.repeat(50_000)}x`)).toBeUndefined();
			expect(parseCodeGroups(`1${' '.repeat(100_000)}x`)).toBeUndefined();
		}
		expect(performance.now() - start).toBeLessThan(500);
	});
});
