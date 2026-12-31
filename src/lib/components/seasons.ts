import type { ArtStyle } from './art-styles.js';
import { CODE_ART, type CodeArt } from './code-art.js';
import type { MascotName } from './mascots.js';
import { isSeasonSet } from './season-sets.js';
import type { ThemeTextSet } from './theme-texts.js';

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

export { SEASON_SETS, isSeasonChoice, isSeasonSet } from './season-sets.js';

/** The id of a season or special-day set: the keys of the theme texts (`winter`, `newYear` … `christmas`). */
export type SeasonSet = ThemeTextSet;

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
	/** It hangs on a thread: the picture starts at the upper edge of the page and comes out from behind the header. */
	readonly hangs?: boolean | undefined;
}

/** What a mascot wears on its head, in the pixels of the mascot. */
export interface SeasonAccessory {
	readonly art: CodeArt;
	/** How many rows of the head it covers: 0 stands on the head, 2 is pulled over it, less than 0 lies above it (on ears or bumps). */
	readonly sink: number;
	/** Another `sink` for the mascots whose ears or eyes are in the way. */
	readonly on?: Readonly<Partial<Record<MascotName, number>>> | undefined;
}

/** Everything a set brings. Every file is a Code pixel-art file under `assets/code/`. */
export interface SeasonArt {
	/** The picture of the theme button: the badge of the set (in Advent the wreath, see `seasonArtOf`). */
	readonly icon: CodeArt;
	/** What the mascots wear on their heads. Stuffy has a costume instead (`outfit`) wherever the art source has it. */
	readonly accessory: SeasonAccessory;
	/** Stuffy dressed for the set (#283): a picture of its own, Stuffy in the middle of its lower edge, larger than the plain one. */
	readonly outfit: CodeArt;
	readonly particles?: SeasonParticles | undefined;
	readonly strip?: SeasonStrip | undefined;
	readonly corner?: SeasonCorner | undefined;
}

/*
 * How deep a piece sits. Four heads are not like the others: the frog has his eyes in two bumps above the head, the fox has a single row
 * of forehead, the cloud is narrow at the top, and the bunny's ears stand where a hat wants to be.
 */
type Seat = Omit<SeasonAccessory, 'art'>;
/** A band or a brim. */
const BAND: Seat = { sink: 2, on: { hop: -1, ember: 1, cumulo: 3 } };
/** A dome: deeper on the bunny, so that the tips of its ears look out beside it. */
const DOME: Seat = { sink: 2, on: { ...BAND.on, bun: 3 } };
/** A thing that lies on the head; the bunny carries it on the tips of its ears. */
const RESTING: Seat = { sink: 1, on: { hop: -1, bun: -3, cumulo: 2 } };
/** A narrow piece: it stands between ears and eyes. */
const NARROW: Seat = { sink: 1 };

const hat = (name: string, seat: Seat): SeasonAccessory => ({ art: `seasonal/deco-${name}` as CodeArt, ...seat });
const fall = (name: string, seconds: number, motion: 'fall' | 'drift' = 'fall'): SeasonParticles => ({
	art: `seasonal/deco-${name}` as CodeArt,
	motion,
	seconds
});
const strip = (name: string, edge: 'top' | 'bottom', scale = 5): SeasonStrip => ({ art: `seasonal/deco-${name}` as CodeArt, edge, scale });
/** Every corner piece is at the end side: headings and mascots stand at the start side. */
const corner = (name: string, scale: number, hangs?: true): SeasonCorner => ({
	art: `seasonal/deco-${name}` as CodeArt,
	side: 'end',
	scale,
	hangs
});
const art = (set: SeasonSet, accessory: SeasonAccessory, parts: Omit<SeasonArt, 'icon' | 'accessory' | 'outfit'> = {}): SeasonArt => ({
	icon: badgeFile({ set, candles: 4 }) as CodeArt,
	accessory,
	outfit: `outfits/stuffy-${seasonFileStem(set)}` as CodeArt,
	...parts
});

const christmasDecor = { particles: fall('snow', 50), strip: strip('garland', 'top') } as const;

/**
 * The art of each set. Advent has the decoration of Christmas; `seasonArtOf` adds the wreath with the candles of the day, as the
 * icon (`seasonal/badge-advent-1` to `-3`, then `badge-advent`) and in the corner (`seasonal/deco-advent-1` to `-4`).
 */
export const SEASON_ART: Readonly<Record<SeasonSet, SeasonArt>> = {
	winter: art('winter', hat('beanie', DOME), { particles: fall('snow', 60), strip: strip('icicles', 'top') }),
	newYear: art('newYear', hat('partyhat', NARROW), {
		particles: fall('confetti', 70),
		strip: strip('sparks', 'bottom'),
		corner: corner('fireworks', 7)
	}),
	valentine: art('valentine', hat('heart', BAND), { particles: fall('heartdrift', 80), strip: strip('hearts', 'top') }),
	carnival: art('carnival', hat('jester', DOME), { particles: fall('confetti', 70), strip: strip('bunting', 'top') }),
	womensDay: art('womensDay', hat('violet', { sink: 1, on: { ...RESTING.on, bun: 2 } }), {
		strip: strip('violets', 'bottom'),
		corner: corner('venus', 6)
	}),
	earthDay: art('earthDay', hat('sprout', NARROW), { strip: strip('grass', 'bottom'), corner: corner('earth', 6) }),
	easter: art('easter', hat('bunnyears', BAND), { strip: strip('eggs', 'bottom') }),
	europeDay: art('europeDay', hat('eucrown', DOME), { corner: corner('euflag', 5) }),
	pride: art('pride', hat('rainbow', RESTING), { strip: strip('rainbowline', 'top', 2) }),
	autumn: art('autumn', hat('leaf', RESTING), { particles: fall('leaves', 70), strip: strip('leafpile', 'bottom') }),
	unityDay: art('unityDay', hat('flagband', BAND), { strip: strip('flagline', 'top', 2) }),
	harvest: art('harvest', hat('apple', RESTING), { particles: fall('leaves', 80), strip: strip('harvest', 'bottom') }),
	halloween: art('halloween', hat('witch', BAND), {
		particles: fall('bats', 90, 'drift'),
		strip: strip('pumpkins', 'bottom'),
		corner: corner('spider', 6, true)
	}),
	stNicholas: art('stNicholas', hat('mitre', DOME), { strip: strip('boots', 'bottom') }),
	humanRightsDay: art('humanRightsDay', hat('dove', RESTING), { strip: strip('people', 'bottom') }),
	advent: art('advent', hat('santa', DOME), christmasDecor),
	christmas: art('christmas', hat('santa', DOME), christmasDecor)
};

/** The candles that burn on an Advent day, 1 to 4 whatever an untyped caller passes. */
function litCandles(day: SeasonDay): 1 | 2 | 3 | 4 {
	return Math.min(4, Math.max(1, Math.trunc(day.candles) || 1)) as 1 | 2 | 3 | 4;
}

/** The badge of a day inside the folder of a style: the same name in all four, in Advent with the candles until all of them burn. */
function badgeFile(day: SeasonDay): string {
	const lit = day.set === 'advent' ? litCandles(day) : 4;
	return `seasonal/badge-${seasonFileStem(day.set)}${lit < 4 ? `-${String(lit)}` : ''}`;
}

/** The art of an active set; for Advent the wreath with the day's candles (1 to 4) is the icon and the corner. */
export function seasonArtOf(day: SeasonDay): SeasonArt {
	const base = SEASON_ART[day.set];
	if (day.set !== 'advent') return base;
	const wreath = `seasonal/deco-advent-${litCandles(day)}` as CodeArt;
	return { ...base, icon: badgeFile(day) as CodeArt, corner: { art: wreath, side: 'end', scale: 6 } };
}

/**
 * Where the head of each mascot is, in art pixels: `top` is the row in which it begins, without ears, gills and the bumps of the
 * eyes, `middle` its centre, from the left edge.
 */
export const MASCOT_HEADS: Readonly<Record<MascotName, { readonly top: number; readonly middle: number }>> = {
	stuffy: { top: 1, middle: 9 },
	mochi: { top: 2, middle: 7 },
	hop: { top: 2, middle: 7 },
	bun: { top: 3, middle: 5 },
	bloop: { top: 0, middle: 7 },
	waddle: { top: 0, middle: 6 },
	ember: { top: 2, middle: 7 },
	boo: { top: 0, middle: 5 },
	cumulo: { top: 0, middle: 6 }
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
 * Where a set's accessory sits on a mascot, in art pixels of that mascot: in the middle of its head and `sink` rows into it. It has
 * the pixels of the mascot and lies on the same grid (whole numbers), so hat and head look like one picture at every scale.
 */
export function accessoryBox(mascot: MascotName, set: SeasonSet): AccessoryBox {
	const { art: picture, sink, on } = SEASON_ART[set].accessory;
	const { cols: width, rows: height } = CODE_ART[picture];
	const { top, middle } = MASCOT_HEADS[mascot];
	return {
		art: picture,
		x: Math.floor(middle - width / 2),
		bottom: MASCOT_GRIDS[mascot].rows - top - (on?.[mascot] ?? sink),
		width,
		height
	};
}

/** The file stem of a set (`stuffy-<stem>.svg`, `badge-<stem>.svg`): `newYear` → `new-year`. */
export function seasonFileStem(set: SeasonSet): string {
	return set.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
}

/**
 * Path under `assets/`, without `.svg`, of the badge of a day in one style: `seasonBadgePath(day, 'pop')` gives
 * `pop/seasonal/badge-easter`. Advent counts the Sundays: `badge-advent-1` to `badge-advent-3`, then `badge-advent` with all four
 * candles lit.
 */
export function seasonBadgePath(day: SeasonDay, style: ArtStyle): string {
	return `${style}/${badgeFile(day)}`;
}

/** The vector art of a set: paths under `assets/`, with `.svg`. */
export interface SeasonVectorArt {
	readonly popOutfit: string;
	readonly lineOutfit: string;
	readonly popBadge: string;
	readonly lineBadge: string;
	readonly flowerBadge: string;
}

/**
 * Paths under `assets/` of the vector art of a set: Stuffy dressed for the set in the pop and line themes (`pop/outfits/…`,
 * `line/outfits/…`) and the badge of the set in the three vector styles (`pop/seasonal/badge-….svg` …). For the badge of a day in
 * any style, the lit candles of Advent included, there is `seasonBadgePath`.
 */
export function seasonVectorArt(set: SeasonSet): SeasonVectorArt {
	const stem = seasonFileStem(set);
	return {
		popOutfit: `pop/outfits/stuffy-${stem}.svg`,
		lineOutfit: `line/outfits/stuffy-${stem}.svg`,
		popBadge: `pop/seasonal/badge-${stem}.svg`,
		lineBadge: `line/seasonal/badge-${stem}.svg`,
		flowerBadge: `flower/seasonal/badge-${stem}.svg`
	};
}
