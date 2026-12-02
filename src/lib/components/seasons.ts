import { CODE_ART, type CodeArt } from './code-art.js';
import type { MascotName } from './mascots.js';
import { THEME_TEXT_SETS, type ThemeTextSet } from './theme-texts.js';

/*
 * Season and special-day sets (#184): which set is active on a day, and the Code pixel art each set
 * brings (particles behind the content, a strip under the header or above the footer, a corner sprite,
 * an accessory for the mascots, the icon of the theme button). Everything here is pure: no `window`, no
 * `document`, no clock. A day is a calendar date (`{ year, month, day }`), never an instant, so a rule
 * gives the same answer in every time zone; `calendarDate` turns an instant into the date of a zone.
 *
 * The windows follow the design reference (German calendar). Priority: special days win over holidays,
 * holidays over seasons; among the special days the shorter window wins. Spring and summer have no set.
 */

/** The id of a season or special-day set: the keys of the theme texts (`winter`, `newYear` … `christmas`). */
export type SeasonSet = ThemeTextSet;

/** Every set, in calendar order from winter to Christmas (Advent sits on top of Christmas). */
export const SEASON_SETS: readonly SeasonSet[] = THEME_TEXT_SETS;

/** What a page shows: `auto` (the set of the day), `off` (nothing) or one set, fixed. */
export type SeasonChoice = 'auto' | 'off' | SeasonSet;

/** `season` (winter, autumn), `holiday` (Christmas, Advent, Easter, Halloween, harvest) or `special` (single days). */
export type SeasonKind = 'season' | 'holiday' | 'special';

/** A calendar date: `month` 1 to 12, `day` 1 to 31. No time, no zone. */
export interface CalendarDate {
	readonly year: number;
	readonly month: number;
	readonly day: number;
}

/** The active set of a day. `candles` is the number of Advent candles lit (1 to 4 for `advent`, else 0). */
export interface SeasonDay {
	readonly set: SeasonSet;
	readonly candles: number;
}

/** One date range of a set, both ends included. A set can have several in a year (winter: January and late December). */
export interface SeasonWindow {
	readonly set: SeasonSet;
	readonly start: CalendarDate;
	readonly end: CalendarDate;
}

/** The kind of every set. */
export const SEASON_KINDS: Readonly<Record<SeasonSet, SeasonKind>> = {
	winter: 'season',
	newYear: 'special',
	valentine: 'special',
	carnival: 'special',
	womensDay: 'special',
	earthDay: 'special',
	easter: 'holiday',
	europeDay: 'special',
	pride: 'special',
	autumn: 'season',
	unityDay: 'special',
	harvest: 'holiday',
	halloween: 'holiday',
	stNicholas: 'special',
	humanRightsDay: 'special',
	advent: 'holiday',
	christmas: 'holiday'
};

/**
 * The order in which overlapping windows win, first wins: the single special days, then the longer
 * special days by length, then the holidays (Advent before Christmas: the wreath sits on top of it),
 * then the seasons.
 */
export const SEASON_PRIORITY: readonly SeasonSet[] = [
	'womensDay',
	'earthDay',
	'europeDay',
	'unityDay',
	'stNicholas',
	'humanRightsDay',
	'valentine',
	'newYear',
	'carnival',
	'pride',
	'advent',
	'easter',
	'halloween',
	'harvest',
	'christmas',
	'winter',
	'autumn'
];

/* ───────────────────────────── calendar arithmetic ───────────────────────────── */

const DAY_MS = 86_400_000;

/** Days since 1970-01-01 of a calendar date (proleptic Gregorian, no time zone involved). */
function serial(d: CalendarDate): number {
	// setUTCFullYear, not Date.UTC: Date.UTC reads the years 0 to 99 as 1900 to 1999.
	const t = new Date(0);
	t.setUTCFullYear(d.year, d.month - 1, d.day);
	return Math.round(t.getTime() / DAY_MS);
}

function fromSerial(n: number): CalendarDate {
	const t = new Date(n * DAY_MS);
	return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() };
}

function date(year: number, month: number, day: number): CalendarDate {
	return { year, month, day };
}

/** `date` moved by `days` (negative goes back). */
export function addDays(d: CalendarDate, days: number): CalendarDate {
	return fromSerial(serial(d) + days);
}

/** 0 = Sunday … 6 = Saturday. */
export function weekday(d: CalendarDate): number {
	return new Date(serial(d) * DAY_MS).getUTCDay();
}

/** Negative when `a` is before `b`, 0 on the same day, positive after. */
export function compareDates(a: CalendarDate, b: CalendarDate): number {
	return serial(a) - serial(b);
}

/** Whether a value is a real calendar date (integers, month 1 to 12, a day that exists in that month). */
export function isCalendarDate(value: unknown): value is CalendarDate {
	if (typeof value !== 'object' || value === null) return false;
	const { year, month, day } = value as Record<string, unknown>;
	if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
	const d = { year, month, day } as CalendarDate;
	if (d.month < 1 || d.month > 12 || d.day < 1) return false;
	const back = fromSerial(serial(d));
	return back.month === d.month && back.day === d.day;
}

/**
 * The calendar date of an instant: in `timeZone` (an IANA name such as `Europe/Berlin`) or, without one,
 * in the zone of the device. An unknown zone falls back to the device's zone.
 */
export function calendarDate(instant: Date, timeZone?: string): CalendarDate {
	if (timeZone !== undefined && timeZone !== '') {
		try {
			const parts = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(
				instant
			);
			const part = (type: string): number => Number(parts.find((p) => p.type === type)?.value);
			const d = { year: part('year'), month: part('month'), day: part('day') };
			if (isCalendarDate(d)) return d;
		} catch {
			/* unknown zone (RangeError): the device's zone below */
		}
	}
	return date(instant.getFullYear(), instant.getMonth() + 1, instant.getDate());
}

/**
 * A calendar date from what a caller has: a `CalendarDate`, a `Date` (its date in `timeZone`, see
 * `calendarDate`) or a string `YYYY-MM-DD` (read as that calendar date, never as a UTC instant).
 * Anything else, an invalid `Date` and a malformed or impossible string give `undefined`.
 */
export function toCalendarDate(value: Date | string | CalendarDate, timeZone?: string): CalendarDate | undefined {
	if (value instanceof Date) return Number.isNaN(value.getTime()) ? undefined : calendarDate(value, timeZone);
	if (typeof value === 'string') {
		const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
		if (!m) return undefined;
		const d = date(Number(m[1]), Number(m[2]), Number(m[3]));
		return isCalendarDate(d) ? d : undefined;
	}
	return isCalendarDate(value) ? date(value.year, value.month, value.day) : undefined;
}

/* ───────────────────────────── movable dates ───────────────────────────── */

/** Easter Sunday of a year (Gregorian calendar, the anonymous algorithm of Meeus, Jones and Butcher). */
export function easterSunday(year: number): CalendarDate {
	const a = year % 19;
	const b = Math.floor(year / 100);
	const c = year % 100;
	const d = Math.floor(b / 4);
	const e = b % 4;
	const f = Math.floor((b + 8) / 25);
	const g = Math.floor((b - f + 1) / 3);
	const h = (19 * a + b - d - g + 15) % 30;
	const i = Math.floor(c / 4);
	const k = c % 4;
	const l = (32 + 2 * e + 2 * i - h - k) % 7;
	const m = Math.floor((a + 11 * h + 22 * l) / 451);
	const month = Math.floor((h + l - 7 * m + 114) / 31);
	const day = ((h + l - 7 * m + 114) % 31) + 1;
	return date(year, month, day);
}

/** Carnival: from Weiberfastnacht (Easter minus 52 days, a Thursday) to Shrove Tuesday (Easter minus 47 days). */
export function carnival(year: number): { readonly start: CalendarDate; readonly end: CalendarDate } {
	const easter = easterSunday(year);
	return { start: addDays(easter, -52), end: addDays(easter, -47) };
}

/** The `n`th Sunday of Advent (1 to 4): the fourth is the last Sunday before December 25, each earlier one a week before. */
export function adventSunday(year: number, n: 1 | 2 | 3 | 4): CalendarDate {
	const christmas = date(year, 12, 25);
	const back = weekday(christmas) === 0 ? 7 : weekday(christmas);
	return addDays(christmas, -back - 7 * (4 - n));
}

/** How many Advent candles are lit on a day: 1 from the first Sunday of Advent, up to 4; 0 outside Advent (it ends on December 23). */
export function adventCandles(day: CalendarDate): number {
	if (day.month < 11 || compareDates(day, date(day.year, 12, 23)) > 0) return 0;
	let lit = 0;
	for (const n of [1, 2, 3, 4] as const) if (compareDates(day, adventSunday(day.year, n)) >= 0) lit = n;
	return lit;
}

/** Harvest festival Sunday: the first Sunday in October. */
export function harvestSunday(year: number): CalendarDate {
	const first = date(year, 10, 1);
	return addDays(first, (7 - weekday(first)) % 7);
}

/* ───────────────────────────── windows and rules ───────────────────────────── */

/**
 * Every window that touches `year`, in calendar order of `SEASON_SETS`. New Year runs from December 31 to
 * January 2, so a year has two pieces of it (January 1 to 2 of this year, December 31); the same holds for
 * winter (January 3 to the end of February, December 27 to 30).
 */
export function seasonWindows(year: number): readonly SeasonWindow[] {
	const w = (set: SeasonSet, start: CalendarDate, end: CalendarDate): SeasonWindow => ({ set, start, end });
	const easter = easterSunday(year);
	const carnivalDays = carnival(year);
	const harvest = harvestSunday(year);
	return [
		w('winter', date(year, 1, 3), addDays(date(year, 3, 1), -1)),
		w('winter', date(year, 12, 27), date(year, 12, 30)),
		w('newYear', date(year, 1, 1), date(year, 1, 2)),
		w('newYear', date(year, 12, 31), date(year, 12, 31)),
		w('valentine', date(year, 2, 13), date(year, 2, 14)),
		w('carnival', carnivalDays.start, carnivalDays.end),
		w('womensDay', date(year, 3, 8), date(year, 3, 8)),
		w('earthDay', date(year, 4, 22), date(year, 4, 22)),
		w('easter', addDays(easter, -14), addDays(easter, 1)),
		w('europeDay', date(year, 5, 9), date(year, 5, 9)),
		w('pride', date(year, 6, 1), date(year, 6, 30)),
		w('autumn', date(year, 9, 1), date(year, 11, 30)),
		w('unityDay', date(year, 10, 3), date(year, 10, 3)),
		w('harvest', addDays(harvest, -6), harvest),
		w('halloween', date(year, 10, 24), date(year, 11, 2)),
		w('stNicholas', date(year, 12, 6), date(year, 12, 6)),
		w('humanRightsDay', date(year, 12, 10), date(year, 12, 10)),
		w('advent', adventSunday(year, 1), date(year, 12, 23)),
		w('christmas', date(year, 12, 1), date(year, 12, 26))
	];
}

/** Every set whose window contains the day, in priority order (the first one is the active set). */
export function seasonSetsOn(day: CalendarDate): readonly SeasonSet[] {
	const hits = new Set<SeasonSet>();
	for (const win of seasonWindows(day.year)) {
		if (compareDates(day, win.start) >= 0 && compareDates(day, win.end) <= 0) hits.add(win.set);
	}
	return SEASON_PRIORITY.filter((set) => hits.has(set));
}

/**
 * The set of a day by the date rules, or `undefined` (spring, summer and the gaps between): pass a
 * `CalendarDate`, a `YYYY-MM-DD` string or a `Date` (read in `timeZone`, default the device's zone).
 */
export function seasonOn(value: Date | string | CalendarDate, timeZone?: string): SeasonDay | undefined {
	const day = toCalendarDate(value, timeZone);
	if (day === undefined) return undefined;
	const set = seasonSetsOn(day)[0];
	return set === undefined ? undefined : { set, candles: set === 'advent' ? adventCandles(day) : 0 };
}

export function isSeasonSet(value: unknown): value is SeasonSet {
	return typeof value === 'string' && (SEASON_SETS as readonly string[]).includes(value);
}

export function isSeasonChoice(value: unknown): value is SeasonChoice {
	return value === 'auto' || value === 'off' || isSeasonSet(value);
}

/**
 * What a choice shows on a day: `off` (and anything that is not a choice) nothing, `auto` the set of the
 * day (`seasonOn`), a set that set. A fixed `advent` lights the candles of the day, or all four outside Advent.
 */
export function resolveSeason(choice: SeasonChoice, value: Date | string | CalendarDate, timeZone?: string): SeasonDay | undefined {
	if (choice === 'auto') return seasonOn(value, timeZone);
	if (!isSeasonSet(choice)) return undefined;
	if (choice !== 'advent') return { set: choice, candles: 0 };
	const day = toCalendarDate(value, timeZone);
	const lit = day === undefined ? 0 : adventCandles(day);
	return { set: 'advent', candles: lit > 0 ? lit : 4 };
}

/* ───────────────────────────── art ───────────────────────────── */

/** Particles: a tile of a few sprites, repeated over the page twice at two sizes, drifting slowly behind the content. */
export interface SeasonParticles {
	readonly art: CodeArt;
	/** `fall` moves down, `drift` moves down and to the end side. */
	readonly motion: 'fall' | 'drift';
	/** Seconds for one tile of the smaller layer (the slower the calmer). */
	readonly seconds: number;
}

/** A strip repeated along the edge under the header (`top`) or above the footer (`bottom`). */
export interface SeasonStrip {
	readonly art: CodeArt;
	readonly edge: 'top' | 'bottom';
	/** Whole CSS pixels per art pixel. */
	readonly scale: number;
}

/** A single sprite in a top corner of the page, behind the content. */
export interface SeasonCorner {
	readonly art: CodeArt;
	readonly side: 'start' | 'end';
	/** Whole CSS pixels per art pixel. */
	readonly scale: number;
}

/** What a mascot wears. `lift` is where the accessory's lower edge sits on Stuffy, in art pixels above Stuffy's lower edge. */
export interface SeasonAccessory {
	readonly art: CodeArt;
	readonly lift: number;
}

/** Everything a set brings. Every file is a Code pixel-art file under `assets/code/`. */
export interface SeasonArt {
	/** The picture of the theme button (the accessory, or the wreath in Advent). */
	readonly icon: CodeArt;
	readonly accessory: SeasonAccessory;
	readonly particles?: SeasonParticles | undefined;
	readonly strip?: SeasonStrip | undefined;
	readonly corner?: SeasonCorner | undefined;
}

const hat = (name: string, lift = 8.6): SeasonAccessory => ({ art: `seasonal/deco-${name}` as CodeArt, lift });
const fall = (name: string, seconds: number, motion: 'fall' | 'drift' = 'fall'): SeasonParticles => ({
	art: `seasonal/deco-${name}` as CodeArt,
	motion,
	seconds
});
const strip = (name: string, edge: 'top' | 'bottom', scale = 5): SeasonStrip => ({ art: `seasonal/deco-${name}` as CodeArt, edge, scale });
const corner = (name: string, scale: number, side: 'start' | 'end' = 'end'): SeasonCorner => ({
	art: `seasonal/deco-${name}` as CodeArt,
	side,
	scale
});
const art = (accessory: SeasonAccessory, parts: Omit<SeasonArt, 'icon' | 'accessory'> = {}): SeasonArt => ({
	icon: accessory.art,
	accessory,
	...parts
});

const christmasArt = art(hat('santa'), { particles: fall('snow', 50), strip: strip('garland', 'top') });

/**
 * The art of each set, as in the design reference. Advent has the Christmas art; `seasonArtOf` adds the
 * wreath with the candles of the day (`seasonal/deco-advent-1` to `-4`) as icon and corner.
 */
export const SEASON_ART: Readonly<Record<SeasonSet, SeasonArt>> = {
	winter: art(hat('beanie'), { particles: fall('snow', 60), strip: strip('icicles', 'top') }),
	newYear: art(hat('partyhat'), { particles: fall('confetti', 70), strip: strip('sparks', 'bottom'), corner: corner('fireworks', 7) }),
	valentine: art(hat('heart'), { particles: fall('heartdrift', 80), strip: strip('hearts', 'top') }),
	carnival: art(hat('jester', 8.4), { particles: fall('confetti', 70), strip: strip('bunting', 'top') }),
	womensDay: art(hat('violet'), { strip: strip('violets', 'bottom'), corner: corner('venus', 6) }),
	earthDay: art(hat('sprout'), { strip: strip('grass', 'bottom'), corner: corner('earth', 6) }),
	easter: art(hat('bunnyears', 8.7), { strip: strip('eggs', 'bottom') }),
	europeDay: art(hat('eucrown'), { corner: corner('euflag', 5) }),
	pride: art(hat('rainbow', 8.4), { strip: strip('rainbowline', 'top', 2) }),
	autumn: art(hat('leaf'), { particles: fall('leaves', 70), strip: strip('leafpile', 'bottom') }),
	unityDay: art(hat('flagband'), { strip: strip('flagline', 'top', 2) }),
	harvest: art(hat('apple'), { particles: fall('leaves', 80), strip: strip('harvest', 'bottom') }),
	halloween: art(hat('witch'), {
		particles: fall('bats', 90, 'drift'),
		strip: strip('pumpkins', 'bottom'),
		corner: corner('spider', 6, 'start')
	}),
	stNicholas: art(hat('mitre'), { strip: strip('boots', 'bottom') }),
	humanRightsDay: art(hat('dove'), { strip: strip('people', 'bottom') }),
	advent: christmasArt,
	christmas: christmasArt
};

/** The art of an active set; for Advent the wreath with the day's candles (1 to 4) is the icon and the corner. */
export function seasonArtOf(day: SeasonDay): SeasonArt {
	const base = SEASON_ART[day.set];
	if (day.set !== 'advent') return base;
	const lit = Math.min(4, Math.max(1, Math.trunc(day.candles) || 1));
	const wreath = `seasonal/deco-advent-${lit}` as CodeArt;
	return { ...base, icon: wreath, corner: { art: wreath, side: 'end', scale: 6 } };
}

/** Where the head of each mascot is: `top` in art pixels from the top of its art, `scale` the size of an accessory on it. */
export const MASCOT_HEADS: Readonly<Record<Exclude<MascotName, 'stuffy'>, { readonly top: number; readonly scale: number }>> = {
	mochi: { top: 2, scale: 0.7 },
	hop: { top: 1.6, scale: 0.7 },
	bun: { top: 2.6, scale: 0.45 },
	bloop: { top: 0.6, scale: 0.8 },
	waddle: { top: 0.6, scale: 0.75 },
	ember: { top: 2, scale: 0.65 },
	boo: { top: 0.6, scale: 0.8 },
	cumulo: { top: 0.4, scale: 0.55 }
};

/** A box in art pixels of a mascot: `x` from its left edge, `bottom` from its lower edge (may be above its top). */
export interface AccessoryBox {
	readonly art: CodeArt;
	readonly x: number;
	readonly bottom: number;
	readonly width: number;
	readonly height: number;
}

const MASCOT_GRIDS: Readonly<Record<MascotName, { cols: number; rows: number }>> = {
	stuffy: CODE_ART['mascots/axo'],
	mochi: CODE_ART['mascots/mascot-cat'],
	hop: CODE_ART['mascots/mascot-frog'],
	bun: CODE_ART['mascots/mascot-bunny'],
	bloop: CODE_ART['mascots/mascot-jelly'],
	waddle: CODE_ART['mascots/mascot-penguin'],
	ember: CODE_ART['mascots/mascot-fox'],
	boo: CODE_ART['mascots/mascot-ghost'],
	cumulo: CODE_ART['mascots/mascot-cloudy']
};

/**
 * Where a set's accessory sits on a mascot, in art pixels of that mascot (the design reference's placement):
 * full size on Stuffy at the set's `lift`, scaled to the head of every other mascot and sunk into it a little.
 */
export function accessoryBox(mascot: MascotName, set: SeasonSet): AccessoryBox {
	const { accessory } = SEASON_ART[set];
	const grid = CODE_ART[accessory.art];
	const own = MASCOT_GRIDS[mascot];
	if (mascot === 'stuffy') {
		return { art: accessory.art, x: (own.cols - grid.cols) / 2, bottom: accessory.lift, width: grid.cols, height: grid.rows };
	}
	const head = MASCOT_HEADS[mascot];
	const width = grid.cols * head.scale;
	const height = grid.rows * head.scale;
	return { art: accessory.art, x: (own.cols - width) / 2, bottom: own.rows - head.top - height * 0.15, width, height };
}

/** The file stem of a set in the pop and line art (`stuffy-<stem>.svg`, `badge-<stem>.svg`): `newYear` → `new-year`. */
export function seasonFileStem(set: SeasonSet): string {
	return set.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
}

/**
 * Paths under `assets/` of the vector art of a set for the pop and line themes: Stuffy dressed for the set
 * (`pop/outfits/…`, `line/outfits/…`) and the round pop badge (`pop/seasonal/badge-….svg`).
 */
export function seasonVectorArt(set: SeasonSet): { readonly popOutfit: string; readonly lineOutfit: string; readonly popBadge: string } {
	const stem = seasonFileStem(set);
	return {
		popOutfit: `pop/outfits/stuffy-${stem}.svg`,
		lineOutfit: `line/outfits/stuffy-${stem}.svg`,
		popBadge: `pop/seasonal/badge-${stem}.svg`
	};
}
