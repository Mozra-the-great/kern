/*
 * Reads a number from text as people write it in a locale (#260). Used by NumberInput. The rule behind all of it: text is
 * read as the number it shows, or as none; never as another one. So a separator has to stand where the locale puts it.
 */

/** How one formatter writes numbers. All characters as `clean()` leaves them. */
interface Notation {
	decimal: string;
	group: string;
	/** Digits of the last group, and of the ones before it (India: 3 and 2). */
	last: number;
	other: number;
}

export interface NumberText {
	/** The decimal separator of the locale. */
	readonly decimal: string;
	/** null for empty text, undefined for text that is not a number. */
	parse(raw: string): number | null | undefined;
}

/** Digits with whatever may stand between them; the second one also takes a leading decimal separator ("$.50"). */
const RUNS = [/\d(?:[\d .,'٬٫]*\d)?/, /[.,٫]\d(?:[\d .,'٬٫]*\d)?/];

/** The invisible marks for the writing direction that formatters put around a sign or a currency. */
const MARKS = /[\u061c\u200e\u200f]/g;
/** One of them inside a number: there it can make the browser show the digits in another order. */
const MARK_INSIDE = /\d[\s.,'’ʼ٬٫]*[\u061c\u200e\u200f][\s.,'’ʼ٬٫\u061c\u200e\u200f]*\d/;

/** `n` times ten to the power of `k`, without the error of a multiplication. */
function scale(n: number, k: number): number {
	const [mantissa, exponent = '0'] = String(n).split('e');
	return Number(`${mantissa}e${Number(exponent) + k}`);
}

/** The ten digits of a numbering system, 0 first; none for the Latin ones. */
function digitsOf(locale: string, numberingSystem: string | undefined): string[] {
	const options: Intl.NumberFormatOptions = { useGrouping: false };
	if (numberingSystem) options.numberingSystem = numberingSystem;
	const digits = Array.from(new Intl.NumberFormat(locale, options).format(9876543210)).reverse();
	return digits.length === 10 && digits[0] !== '0' ? digits : [];
}

/**
 * Undoes what only concerns the look: digits of another script, marks for the writing direction, the kinds of spaces, minus
 * signs and apostrophes. A space stays only between two digits, where it can group them. What can turn digits around on screen
 * stays, so the text is no number: a mark inside the number, and the direction overrides and isolates (U+202A-E, U+2066-9).
 */
function clean(raw: string, digits: string[][]): string {
	let s = raw;
	for (const set of digits) set.forEach((digit, i) => (s = s.replaceAll(digit, String(i))));
	if (!MARK_INSIDE.test(s)) s = s.replace(MARKS, '');
	return s
		.replace(/[−‒–]/g, '-')
		.replace(/[’ʼ]/g, "'")
		.replace(/\s+/g, ' ')
		.replace(/ (?!\d)/g, '')
		.replace(/(^|\D) /g, '$1');
}

function notationOf(formatter: Intl.NumberFormat): Notation {
	const parts = formatter.formatToParts(1234567890.5);
	const find = (type: string, fallback: string): string => {
		const value = parts.find((p) => p.type === type)?.value ?? fallback;
		return /^\s$/.test(value) ? ' ' : value.replace('’', "'");
	};
	const groups = parts.filter((p) => p.type === 'integer').map((p) => p.value.length);
	const last = groups.length > 1 ? (groups.at(-1) ?? 3) : 3;
	return { decimal: find('decimal', '.'), group: find('group', ','), last, other: groups.length > 2 ? (groups.at(-2) ?? last) : last };
}

/**
 * The digits of an integer without its group separators; undefined when one stands in an impossible place. A space groups in
 * every locale, and groups of three are fine where the locale has others. `zeros`: also with leading zeros ("0,005").
 */
function ungroup(text: string, { group, last, other }: Notation, zeros: boolean): string | undefined {
	const separator = /\D/.exec(text)?.[0];
	if (!separator) return text;
	if (separator !== group && separator !== ' ') return undefined;
	const [first = '', ...rest] = text.split(separator);
	if (!/^\d+$/.test(first) || (first.startsWith('0') && !zeros)) return undefined;
	const fits = (end: number, between: number): boolean =>
		first.length <= between && rest.every((g, i) => /^\d+$/.test(g) && g.length === (i === rest.length - 1 ? end : between));
	return fits(last, other) || fits(3, 3) ? first + rest.join('') : undefined;
}

/**
 * Reads cleaned text that is nothing but a number. Where "." or "," groups thousands, a single one is still the decimal point
 * unless exactly three digits follow it: "1,5" is 1.5 and "1,000" is 1000 in English, "3.5" is 3.5 and "1.000" is 1000 in
 * German. Where neither the decimal separator nor the group is a ".", it is a decimal point as well.
 */
function read(text: string, notation: Notation, zeros = false): number | undefined {
	const m = /^([+-]?)([^e]*)(?:e([+-]?\d+))?$/i.exec(text);
	if (!m) return undefined;
	const [, sign, body = '', exponent] = m;
	const { decimal, group } = notation;
	let point = body.indexOf(decimal);
	if (point < 0) {
		const other = group === ',' ? ',' : '.';
		const at = body.indexOf(other);
		const thousands = other === group && /^\d{3}$/.test(body.slice(at + 1));
		// "1.234e-7" is how a very small or large number is shown, in every locale.
		if (at >= 0 && at === body.lastIndexOf(other) && (!thousands || (exponent && other === '.'))) point = at;
	}
	const fraction = point < 0 ? '' : body.slice(point + 1);
	const integer = ungroup(point < 0 ? body : body.slice(0, point), notation, zeros);
	if (integer === undefined || !/^\d*$/.test(fraction) || !(integer + fraction)) return undefined;
	const n = Number(`${integer || '0'}.${fraction || '0'}e${exponent ?? '0'}`);
	if (!Number.isFinite(n)) return undefined;
	return sign === '-' && n !== 0 ? -n : n;
}

/** `display`: the formatter made with `format`, whose texts are read too ("1.234,50 €", "12 %", "(CHF 5.00)"). */
export function numberText(locale: string, format?: Intl.NumberFormatOptions, display?: Intl.NumberFormat | null): NumberText {
	const plain = notationOf(new Intl.NumberFormat(locale));
	const digits = [digitsOf(locale, undefined)];
	const notations = [plain];
	let shown = plain;
	if (format && display) {
		// Currencies have separators of their own in some locales (Austria, Switzerland). All of them, whatever `format` leaves out.
		const full: Intl.NumberFormatOptions = {
			...format,
			notation: 'standard',
			useGrouping: true,
			minimumFractionDigits: 1,
			maximumFractionDigits: 1
		};
		delete full.minimumSignificantDigits;
		delete full.maximumSignificantDigits;
		shown = notationOf(new Intl.NumberFormat(locale, full));
		digits.push(digitsOf(locale, format.numberingSystem));
		// The text while editing is written with the plain ones and must not be misread.
		if (shown.group === plain.decimal) notations.push(shown);
		else notations.unshift(shown);
	}
	const standard = (format?.notation ?? 'standard') === 'standard';
	/** The powers of ten to try: a compact text goes to trillions, an exponent as far as the numbers. */
	const reach = standard ? 0 : format?.notation === 'compact' ? 24 : 330;
	const shift = format?.style === 'percent' ? -2 : 0;

	/** What stands around the number, without the sign in front of it. */
	function frame(text: string, run: RegExp): { digits: string; minus: boolean; rest: string } | undefined {
		const m = run.exec(text);
		if (!m) return undefined;
		const before = text.slice(0, m.index);
		return { digits: m[0], minus: before.includes('-'), rest: `${before.replace(/[+-]/, '')}#${text.slice(m.index + m[0].length)}` };
	}
	/** Text with a currency, a unit, a percent sign …: what `display` writes around the number that is meant. */
	function readShown(text: string, formatter: Intl.NumberFormat): number | undefined {
		for (const run of RUNS) {
			const typed = frame(text, run);
			const size = typed && read(typed.digits, shown, true);
			// Some texts name the number without a digit: "mille", one and two of a unit in Arabic.
			const sizes = typed ? (size === undefined ? [] : [size]) : [1, 2];
			const strict = typed && standard && read(typed.digits, shown) !== undefined ? typed : undefined;
			// "1.2K" and "1.2E3" name a power of ten in a way only the formatter knows: the one that gives the same text.
			for (let k = -reach; k <= reach; k++) {
				for (const n of sizes.flatMap((s) => [scale(s, k + shift), -scale(s, k + shift)])) {
					// "∞" is not a number to enter.
					if (!Number.isFinite(n)) continue;
					const candidate = clean(formatter.format(n), digits);
					if (candidate === text) return n;
					const written = strict ? frame(candidate, RUNS[0]) : undefined;
					if (written && written.minus === strict?.minus && written.rest === strict.rest) return n;
				}
			}
		}
		return undefined;
	}

	return {
		decimal: plain.decimal,
		parse(raw) {
			const text = clean(raw, digits);
			if (!text) return null;
			for (const notation of notations) {
				const n = read(text, notation);
				if (n !== undefined) return n;
			}
			return display ? readShown(text, display) : undefined;
		}
	};
}
