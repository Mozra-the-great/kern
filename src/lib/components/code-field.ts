/*
 * Pure rules of CodeField (#246): how many digits a code has, how they are grouped, and what is left of a
 * typed, pasted or filled-in text. Shared by the component and <k-code-field>.
 */

/** Digits of a code: a whole number from 1 to 32; anything that is not a finite number is 6 (as in PinInput). */
export function codeLength(length: number | undefined): number {
	return Math.max(1, Math.min(32, Math.floor(length !== undefined && Number.isFinite(length) ? length : 6)));
}

/**
 * The digits 0-9 of a text, at most `max` of them. Full-width digits count as digits (NFKC); spaces,
 * hyphens and everything else are dropped.
 */
export function codeDigits(text: string | null | undefined, max = Infinity): string {
	const digits = (text ?? '').normalize('NFKC').replace(/[^0-9]/g, '');
	return digits.length > max ? digits.slice(0, max) : digits;
}

/**
 * Indexes of the digits that start a new group, i.e. that have a separator before them: `[3, 3]` gives `[3]`.
 * Groups that are not positive whole numbers with the sum `count` are ignored as a whole: no separator.
 */
export function codeBreaks(groups: readonly number[] | undefined, count: number): number[] {
	if (!Array.isArray(groups)) return [];
	const sizes = groups as readonly number[];
	const breaks: number[] = [];
	let sum = 0;
	for (const size of sizes) {
		if (!Number.isInteger(size) || size < 1) return [];
		if (sum > 0) breaks.push(sum);
		sum += size;
	}
	return sum === count ? breaks : [];
}
