/**
 * number-text.ts (#260): what NumberInput reads from typed or pasted text. The separators of the locale in possible and
 * impossible places, and the round trip of everything the field shows: the plain number while editing, the formatted one else.
 */
import { describe, expect, it } from 'vitest';
import { numberText } from '../../src/lib/components/number-text.js';

const parse = (locale: string, text: string, format?: Intl.NumberFormatOptions): number | null | undefined =>
	numberText(locale, format, format && new Intl.NumberFormat(locale, format)).parse(text);
const none = undefined;

const CASES: Record<string, [string, number | null | undefined][]> = {
	en: [
		['', null],
		['  ', null],
		['1,5', 1.5],
		['-1,5', -1.5],
		['1,', 1],
		['1,00', 1],
		[',5', 0.5],
		['1,0000', 1],
		['1,000', 1000],
		['12,345', 12345],
		['1,000.5', 1000.5],
		['1,234,567.89', 1234567.89],
		['1.5', 1.5],
		['1.000', 1],
		['.5', 0.5],
		['5.', 5],
		['+ 42', 42],
		['−7', -7],
		['2e3', 2000],
		['1.5e-7', 1.5e-7],
		['1,5e3', 1500],
		['1 000', 1000],
		['1 234,5', 1234.5],
		['1,00,5', none],
		['1,00,000', none],
		['1,5.5', none],
		['1.5,5', none],
		['1.000,50', none],
		['1,234,56', none],
		['1234,567', none],
		['0,123', none],
		[',123', none],
		['1,,000', none],
		['1 5', none],
		['1 00 5', none],
		['1 234,567', none],
		['1.2.3', none],
		['1.234 567', none],
		['--5', none],
		['5-', none],
		['1x', none],
		['.', none],
		[',', none],
		['-', none],
		['e5', none],
		['1e400', none],
		['5 €', none]
	],
	'en-IN': [
		['1,00,000', 100000],
		['12,34,567.5', 1234567.5],
		['1,234', 1234],
		['1,5', 1.5],
		['1,000,000', 1000000],
		['1,00,5', none],
		['1,000,00', none],
		['123,45,678', none]
	],
	de: [
		['3,5', 3.5],
		['3.5', 3.5],
		['1.000', 1000],
		['-1.000', -1000],
		['1.234.567,8', 1234567.8],
		['1,000', 1],
		['1.5e-7', 1.5e-7],
		['1.234e-7', 1.234e-7],
		['1.234e+21', 1.234e21],
		['1 234,567', 1234.567],
		['1.00.5', none],
		['1.5,5', none],
		['1,5.5', none],
		['0.123', none],
		['1.0000,5', none]
	],
	'de-CH': [
		["1'234.5", 1234.5],
		['1’234’567.5', 1234567.5],
		['1.5', 1.5],
		['1.000', 1],
		["1'5", none],
		["1'00'5", none],
		["1'234’567", 1234567]
	],
	fr: [
		['1,5', 1.5],
		['1.5', 1.5],
		['1.000', 1],
		['1 234,5', 1234.5],
		['1\u00a0234,5', 1234.5],
		['1\u202f234\u202f567,5', 1234567.5],
		['1 5', none],
		['1\u202f00\u202f5', none],
		['1,234,567', none]
	],
	es: [
		['1234,5', 1234.5],
		['1.234,5', 1234.5],
		['1.234', 1234],
		['1.5', 1.5],
		['12.345,6', 12345.6],
		['1.00.5', none]
	],
	pl: [
		['1234,5', 1234.5],
		['1 234,5', 1234.5],
		['12\u00a0345,6', 12345.6],
		['1.5', 1.5],
		['1 00 5', none]
	],
	'ar-EG': [
		['١٬٢٣٤٫٥', 1234.5],
		['1234٫5', 1234.5],
		['\u061c-٧', -7]
	]
};
for (const [locale, cases] of Object.entries(CASES)) {
	describe(locale, () => {
		it.each(cases)('"%s" is %s', (text, expected) => expect(parse(locale, text)).toBe(expected));
	});
}

describe('text in the format of the field', () => {
	const eur: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR' };
	const usd: Intl.NumberFormatOptions = { style: 'currency', currency: 'USD' };
	const accounting: Intl.NumberFormatOptions = { ...usd, currencySign: 'accounting' };
	const percent: Intl.NumberFormatOptions = { style: 'percent', maximumFractionDigits: 1 };
	it.each<[string, Intl.NumberFormatOptions, string, number | undefined]>([
		['de', eur, '1.234,50 €', 1234.5],
		['de', eur, '€ 5', none],
		['de', eur, '5€', 5],
		['de', eur, '-5 €', -5],
		['de', eur, '--5 €', none],
		['de', eur, '5- €', none],
		['de', eur, '1.00.5 €', none],
		['de', eur, '5 $', none],
		['de', eur, '1.5', 1.5],
		['en', usd, '$1,234.50', 1234.5],
		['en', usd, '$1,5', 1.5],
		['en', usd, '$.50', 0.5],
		['en', usd, '$', none],
		['en', accounting, '($1,234.50)', -1234.5],
		['en', accounting, '($5)', -5],
		['en', accounting, '(5)', none],
		// Austria groups currencies by ".", other numbers by a space
		['de-AT', eur, '€ 1.234,50', 1234.5],
		['de-AT', eur, '1.234', 1234],
		// French Switzerland writes "." in currencies, "," elsewhere
		['fr-CH', eur, "1'234.50 €", 1234.5],
		['fr-CH', eur, '1234,5', 1234.5],
		['en', percent, '12.5%', 0.125],
		['de', percent, '12,5 %', 0.125],
		['de', percent, '0,125', 0.125],
		['en', { style: 'unit', unit: 'liter-per-kilometer' }, '5 L/km', 5],
		['en', { style: 'unit', unit: 'day', unitDisplay: 'long' }, '1 day', 1],
		['en', { style: 'unit', unit: 'day', unitDisplay: 'long' }, '2 days', 2],
		['en', { notation: 'compact' }, '1.2K', 1200],
		['en', { notation: 'compact' }, '1.2Q', none],
		['fr', { notation: 'compact', compactDisplay: 'long' }, 'mille', 1000],
		['sv', { notation: 'scientific' }, '−1,234×10^25', -1.234e25],
		['en', { notation: 'scientific' }, '1.234E-5', 1.234e-5],
		['en', { minimumIntegerDigits: 4 }, '0,005', 5],
		['en', { maximumSignificantDigits: 2 }, '1.5', 1.5],
		['ar-EG', { ...eur, numberingSystem: 'latn' }, '1234.5', 1234.5]
	])('%s %j: "%s" is %s', (locale, format, text, expected) => expect(parse(locale, text, format)).toBe(expected));
});

describe('text the browser shows in another order is no number', () => {
	it.each([
		['override', '\u202e0015'],
		['override in Arabic digits', '\u202e٠٠١٥'],
		['embedding', '\u202b12\u202c'],
		['isolate', '\u2067' + '12\u2069'],
		['mark between digits', '\u200f12\u200f34'],
		['mark next to a separator', '\u200f12\u200f.34'],
		['mark behind a separator', '\u200f1,\u200f234'],
		['mark behind a space', '\u200f1 \u061c234']
	])('%s', (_, text) => {
		for (const locale of ['en', 'de', 'ar-EG', 'he']) {
			expect(parse(locale, text)).toBe(none);
			expect(parse(locale, text, { style: 'currency', currency: 'EUR' })).toBe(none);
			expect(parse(locale, text, { notation: 'scientific' })).toBe(none);
		}
	});
	it('marks around the number are read over', () => {
		expect(parse('en', '\u200e12.5\u200e')).toBe(12.5);
		expect(parse('en', '\u200e-\u200e12.5')).toBe(-12.5);
		expect(parse('en', '\u061c-1,234\u200f')).toBe(-1234);
	});
	it('a long run of marks costs no time', () => {
		const start = performance.now();
		expect(parse('en', `1${'\u200f'.repeat(200_000)}x`)).toBe(none);
		expect(performance.now() - start).toBeLessThan(2000);
	});
});

describe('infinity is no number', () => {
	it.each(['∞', '-∞', '+∞', 'Infinity', '-Infinity', 'NaN'])('%s', (text) => {
		for (const format of [
			undefined,
			{ notation: 'scientific' },
			{ notation: 'engineering' },
			{ notation: 'compact' },
			{ style: 'percent' }
		] as const)
			for (const locale of ['en-US', 'de', 'ar-EG']) expect(parse(locale, text, format)).toBe(none);
	});
});

describe('what the field shows is read back as the same number', () => {
	const LOCALES =
		'en en-IN en-ZA en-CH de de-AT de-CH de-LI fr fr-CH fr-CA es es-MX pl pt pt-PT it it-CH nl da sv nb fi et lt lv cs sk sl hr sr mk bg ru uk ro hu el tr ka hy he ar ar-EG fa ur ckb ps hi hi-u-nu-deva bn mr ne ta gu th th-u-nu-thai my dz vi id ja ko zh rm gsw af sq eu ca gl is ga'.split(
			' '
		);
	const NUMBERS = [
		0, 1, -1, 2, 5, -7, 0.5, -0.25, 1.5, 12.25, 100, 999, 1000, -1000, 1234, 1234.5, -1234.5, 12345, 100000, 1234567.25, -12345678.5
	];
	const FORMATS: Intl.NumberFormatOptions[] = [
		{},
		{ style: 'currency', currency: 'EUR' },
		{ style: 'currency', currency: 'CHF', currencySign: 'accounting' },
		{ style: 'currency', currency: 'USD', currencyDisplay: 'code' },
		{ style: 'currency', currency: 'EUR', currencyDisplay: 'name' },
		{ style: 'percent', maximumFractionDigits: 2 },
		{ style: 'unit', unit: 'kilometer', unitDisplay: 'long' },
		{ style: 'unit', unit: 'kilometer-per-hour' },
		{ signDisplay: 'always', maximumFractionDigits: 2 },
		{ style: 'unit', unit: 'foot', unitDisplay: 'long' },
		{ useGrouping: false }
	];
	it.each(LOCALES)('%s', (locale) => {
		for (const format of [undefined, ...FORMATS]) {
			const display = format && new Intl.NumberFormat(locale, format);
			const reader = numberText(locale, format, display);
			// NumberInput: `plain()`, also with three decimals and as an exponent
			for (const n of [...NUMBERS, 1.234, -0.123, 1.5e-7, 1.234e-9, 1e21, 1.234e25]) {
				const plain = /e/.test(String(n)) ? String(n) : String(n).replace('.', reader.decimal);
				expect(reader.parse(plain), `${JSON.stringify(format)} ${plain}`).toBe(n);
			}
			if (!display) continue;
			for (const n of NUMBERS) {
				const text = display.format(n);
				// Arabic writes one foot and minus one foot the same way, by the word alone.
				if (n < 0 && text === display.format(-n)) continue;
				expect(reader.parse(text), `${JSON.stringify(format)} ${text}`).toBe(n);
			}
		}
	});
	it.each(LOCALES)('%s, rounded formats: the text stays the same', (locale) => {
		for (const format of [
			{ notation: 'compact' },
			{ notation: 'compact', compactDisplay: 'long' },
			{ notation: 'scientific' },
			{ notation: 'engineering' },
			{ style: 'currency', currency: 'JPY', notation: 'compact' },
			{ maximumSignificantDigits: 2 },
			{ minimumFractionDigits: 3 }
		] as Intl.NumberFormatOptions[]) {
			const display = new Intl.NumberFormat(locale, format);
			for (const n of NUMBERS) {
				const text = display.format(n);
				const back = numberText(locale, format, display).parse(text);
				expect(typeof back === 'number' ? display.format(back) : back, `${JSON.stringify(format)} ${n}`).toBe(text);
			}
		}
	});
});
