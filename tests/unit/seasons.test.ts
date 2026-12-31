/**
 * Season and special-day sets (#184), node side: the date rules (fixed days, Easter and the dates that move
 * with it, Advent, harvest festival), the priority between overlapping windows, time-zone safety, the
 * choices, and the art data against the shipped files.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ART_STYLES } from '../../src/lib/components/art-styles.js';
import { CODE_ART } from '../../src/lib/components/code-art.js';
import { MASCOT_NAMES, MASCOT_SOURCES } from '../../src/lib/components/mascots.js';
import { en } from '../../src/lib/components/strings.js';
import { de } from '../../src/lib/components/strings-de.js';
import { THEME_TEXT_SETS } from '../../src/lib/components/theme-texts.js';
import {
	accessoryBox,
	addDays,
	adventCandles,
	adventSunday,
	calendarDate,
	carnival,
	compareDates,
	easterSunday,
	harvestSunday,
	isCalendarDate,
	isSeasonChoice,
	isSeasonSet,
	MASCOT_HEADS,
	resolveSeason,
	SEASON_ART,
	SEASON_KINDS,
	SEASON_PRIORITY,
	SEASON_SETS,
	seasonArtOf,
	seasonBadgePath,
	seasonFileStem,
	seasonOn,
	seasonSetsOn,
	seasonVectorArt,
	seasonWindows,
	toCalendarDate,
	weekday,
	type CalendarDate,
	type SeasonSet
} from '../../src/lib/components/seasons.js';
import { pixelGrid, type PixelGrid } from '../tokens/art-edges.js';

const d = (year: number, month: number, day: number): CalendarDate => ({ year, month, day });
const iso = (c: CalendarDate): string =>
	`${String(c.year).padStart(4, '0')}-${String(c.month).padStart(2, '0')}-${String(c.day).padStart(2, '0')}`;
const on = (value: string): SeasonSet | undefined => seasonOn(value)?.set;
const assets = join(import.meta.dirname, '../../assets');

describe('calendar arithmetic', () => {
	it('adds days across months, years and leap days', () => {
		expect(addDays(d(2024, 2, 28), 1)).toEqual(d(2024, 2, 29));
		expect(addDays(d(2023, 2, 28), 1)).toEqual(d(2023, 3, 1));
		expect(addDays(d(2026, 12, 31), 1)).toEqual(d(2027, 1, 1));
		expect(addDays(d(2026, 1, 1), -1)).toEqual(d(2025, 12, 31));
		expect(addDays(d(2026, 3, 29), 1)).toEqual(d(2026, 3, 30)); // the night the clocks change in Europe
	});

	it('knows the weekday', () => {
		expect(weekday(d(2026, 12, 2))).toBe(3);
		expect(weekday(d(2026, 12, 25))).toBe(5);
		expect(weekday(d(2000, 1, 1))).toBe(6);
	});

	it('handles the years 0 to 99 as themselves (Date.UTC would read them as 19xx)', () => {
		expect(addDays(d(50, 12, 31), 1)).toEqual(d(51, 1, 1));
		expect(compareDates(d(50, 1, 1), d(1950, 1, 1))).toBeLessThan(0);
	});

	it('validates calendar dates', () => {
		expect(isCalendarDate(d(2024, 2, 29))).toBe(true);
		expect(isCalendarDate(d(2023, 2, 29))).toBe(false);
		expect(isCalendarDate(d(2026, 13, 1))).toBe(false);
		expect(isCalendarDate(d(2026, 4, 31))).toBe(false);
		expect(isCalendarDate({ year: 2026, month: 1.5, day: 1 })).toBe(false);
		expect(isCalendarDate(null)).toBe(false);
		expect(isCalendarDate('2026-01-01')).toBe(false);
	});

	it('reads YYYY-MM-DD as a calendar date, never as a UTC instant', () => {
		expect(toCalendarDate('2026-12-06')).toEqual(d(2026, 12, 6));
		expect(toCalendarDate(' 2026-12-06 ')).toEqual(d(2026, 12, 6));
		for (const bad of ['2026-02-30', '2026-12-6', '06.12.2026', '', '2026-12-06T00:00:00Z'])
			expect(toCalendarDate(bad), bad).toBeUndefined();
		expect(toCalendarDate(new Date(Number.NaN))).toBeUndefined();
		expect(toCalendarDate({ year: 2026, month: 2, day: 30 })).toBeUndefined();
		const copy = toCalendarDate(d(2026, 1, 2));
		expect(copy).toEqual(d(2026, 1, 2));
	});
});

describe('time zones', () => {
	// 23:30 UTC on December 5 is already December 6 in Berlin, still December 5 in New York.
	const instant = new Date(Date.UTC(2026, 11, 5, 23, 30));

	it('reads an instant in the given zone', () => {
		expect(calendarDate(instant, 'Europe/Berlin')).toEqual(d(2026, 12, 6));
		expect(calendarDate(instant, 'America/New_York')).toEqual(d(2026, 12, 5));
		expect(calendarDate(instant, 'UTC')).toEqual(d(2026, 12, 5));
		expect(seasonOn(instant, 'Europe/Berlin')?.set).toBe('stNicholas');
		expect(seasonOn(instant, 'America/New_York')?.set).toBe('advent');
	});

	it('uses the device zone without a zone and for an unknown one', () => {
		const local = d(instant.getFullYear(), instant.getMonth() + 1, instant.getDate());
		expect(calendarDate(instant)).toEqual(local);
		expect(calendarDate(instant, '')).toEqual(local);
		expect(calendarDate(instant, 'Not/AZone')).toEqual(local);
	});

	it('gives the same set for a calendar date in every zone (no instant involved)', () => {
		const zones = ['Pacific/Kiritimati', 'Pacific/Pago_Pago', 'Asia/Kolkata', 'Europe/Berlin'];
		for (const tz of zones) expect(seasonOn('2026-12-06', tz)?.set, tz).toBe('stNicholas');
	});
});

describe('movable dates', () => {
	it('computes Easter Sunday (Gregorian)', () => {
		const known: [number, string][] = [
			[1818, '1818-03-22'],
			[1943, '1943-04-25'],
			[2000, '2000-04-23'],
			[2008, '2008-03-23'],
			[2011, '2011-04-24'],
			[2019, '2019-04-21'],
			[2024, '2024-03-31'],
			[2025, '2025-04-20'],
			[2026, '2026-04-05'],
			[2027, '2027-03-28'],
			[2038, '2038-04-25'],
			[2285, '2285-03-22']
		];
		for (const [year, date] of known) expect(iso(easterSunday(year)), String(year)).toBe(date);
	});

	it('always falls on a Sunday between March 22 and April 25', () => {
		for (let year = 1900; year <= 2200; year++) {
			const easter = easterSunday(year);
			expect(weekday(easter)).toBe(0);
			expect(compareDates(easter, d(year, 3, 22))).toBeGreaterThanOrEqual(0);
			expect(compareDates(easter, d(year, 4, 25))).toBeLessThanOrEqual(0);
		}
	});

	it('runs Carnival from Weiberfastnacht (Thursday) to Shrove Tuesday', () => {
		expect(carnival(2026)).toEqual({ start: d(2026, 2, 12), end: d(2026, 2, 17) });
		expect(carnival(2027)).toEqual({ start: d(2027, 2, 4), end: d(2027, 2, 9) });
		for (let year = 2000; year <= 2100; year++) {
			const { start, end } = carnival(year);
			expect(weekday(start)).toBe(4);
			expect(weekday(end)).toBe(2);
		}
	});

	it('puts the fourth Sunday of Advent on the last Sunday before December 25', () => {
		expect([1, 2, 3, 4].map((n) => iso(adventSunday(2026, n as 1 | 2 | 3 | 4)))).toEqual([
			'2026-11-29',
			'2026-12-06',
			'2026-12-13',
			'2026-12-20'
		]);
		// Christmas on a Sunday: the fourth Sunday of Advent is a week earlier, the first one as early as it gets.
		expect(iso(adventSunday(2022, 4))).toBe('2022-12-18');
		expect(iso(adventSunday(2022, 1))).toBe('2022-11-27');
		// Christmas on a Monday: the fourth Sunday of Advent is Christmas Eve.
		expect(iso(adventSunday(2023, 4))).toBe('2023-12-24');
		expect(iso(adventSunday(2023, 1))).toBe('2023-12-03');
	});

	it('lights one more Advent candle each Sunday, none outside Advent', () => {
		expect(adventCandles(d(2026, 11, 28))).toBe(0);
		expect(adventCandles(d(2026, 11, 29))).toBe(1);
		expect(adventCandles(d(2026, 12, 5))).toBe(1);
		expect(adventCandles(d(2026, 12, 6))).toBe(2);
		expect(adventCandles(d(2026, 12, 13))).toBe(3);
		expect(adventCandles(d(2026, 12, 20))).toBe(4);
		expect(adventCandles(d(2026, 12, 23))).toBe(4);
		expect(adventCandles(d(2026, 12, 24))).toBe(0);
		expect(adventCandles(d(2026, 6, 1))).toBe(0);
	});

	it('puts harvest festival on the first Sunday in October', () => {
		expect(iso(harvestSunday(2026))).toBe('2026-10-04');
		expect(iso(harvestSunday(2023))).toBe('2023-10-01');
		expect(iso(harvestSunday(2028))).toBe('2028-10-01');
		expect(iso(harvestSunday(2027))).toBe('2027-10-03');
	});
});

describe('the set of a day', () => {
	it('follows the windows of the design reference through a year', () => {
		const year: [string, SeasonSet | undefined][] = [
			['2026-01-01', 'newYear'],
			['2026-01-02', 'newYear'],
			['2026-01-03', 'winter'],
			['2026-02-12', 'carnival'],
			['2026-02-13', 'valentine'],
			['2026-02-14', 'valentine'],
			['2026-02-17', 'carnival'],
			['2026-02-18', 'winter'],
			['2026-02-28', 'winter'],
			['2026-03-01', undefined],
			['2026-03-08', 'womensDay'],
			['2026-03-21', undefined],
			['2026-03-22', 'easter'],
			['2026-04-06', 'easter'],
			['2026-04-07', undefined],
			['2026-04-22', 'earthDay'],
			['2026-05-09', 'europeDay'],
			['2026-06-01', 'pride'],
			['2026-06-30', 'pride'],
			['2026-07-15', undefined],
			['2026-08-31', undefined],
			['2026-09-01', 'autumn'],
			['2026-09-28', 'harvest'],
			['2026-10-03', 'unityDay'],
			['2026-10-04', 'harvest'],
			['2026-10-05', 'autumn'],
			['2026-10-24', 'halloween'],
			['2026-11-02', 'halloween'],
			['2026-11-03', 'autumn'],
			['2026-11-28', 'autumn'],
			['2026-11-29', 'advent'],
			['2026-12-06', 'stNicholas'],
			['2026-12-10', 'humanRightsDay'],
			['2026-12-23', 'advent'],
			['2026-12-24', 'christmas'],
			['2026-12-26', 'christmas'],
			['2026-12-27', 'winter'],
			['2026-12-30', 'winter'],
			['2026-12-31', 'newYear']
		];
		for (const [date, set] of year) expect(on(date), date).toBe(set);
	});

	it('keeps February 29 in winter (unless Carnival falls on it)', () => {
		expect(on('2032-02-29')).toBe('winter');
		// 2028: Easter on April 16, Carnival from February 24 to 29.
		expect(on('2028-02-29')).toBe('carnival');
	});

	it('lets special days win over holidays and the shorter special day win over the longer one', () => {
		// 2038: Easter on April 25, Carnival from March 4 to 9 covers Women's Day.
		expect(seasonSetsOn(d(2038, 3, 8))).toEqual(['womensDay', 'carnival']);
		expect(on('2038-03-08')).toBe('womensDay');
		expect(on('2038-03-09')).toBe('carnival');
		// 2018: Easter on April 1, Carnival from February 8 to 13 covers February 13.
		expect(on('2018-02-13')).toBe('valentine');
		// 2019: Easter on April 21, its window (April 7 to 22) covers Earth Day.
		expect(seasonSetsOn(d(2019, 4, 22))).toEqual(['earthDay', 'easter']);
		// 2008: Easter on March 23, its window (March 9 to 24) is near Women's Day; 2024: March 17 to April 1.
		expect(on('2024-03-17')).toBe('easter');
		// Holidays win over seasons; Advent over Christmas.
		expect(seasonSetsOn(d(2026, 12, 2))).toEqual(['advent', 'christmas']);
		expect(seasonSetsOn(d(2026, 10, 31))).toEqual(['halloween', 'autumn']);
		expect(seasonSetsOn(d(2026, 10, 3))).toEqual(['unityDay', 'harvest', 'autumn']);
	});

	it('starts Advent in November in the years where the first Sunday comes before December', () => {
		expect(seasonOn('2022-11-27')).toEqual({ set: 'advent', candles: 1 });
		expect(on('2022-11-26')).toBe('autumn');
		expect(seasonOn('2023-12-02')).toEqual({ set: 'christmas', candles: 0 });
		expect(seasonOn('2023-12-03')).toEqual({ set: 'advent', candles: 1 });
	});

	it('counts the candles of the day in Advent', () => {
		expect(seasonOn('2026-12-02')).toEqual({ set: 'advent', candles: 1 });
		expect(seasonOn('2026-12-14')).toEqual({ set: 'advent', candles: 3 });
		expect(seasonOn('2026-12-21')).toEqual({ set: 'advent', candles: 4 });
		expect(seasonOn('2026-12-06')).toEqual({ set: 'stNicholas', candles: 0 });
	});

	it('never fails and stays inside a window of its set, every day from 1990 to 2100', () => {
		for (let day = d(1990, 1, 1); day.year <= 2100; day = addDays(day, 1)) {
			const result = seasonOn(day);
			if (result === undefined) continue;
			const windows = seasonWindows(day.year).filter((w) => w.set === result.set);
			expect(
				windows.some((w) => compareDates(day, w.start) >= 0 && compareDates(day, w.end) <= 0),
				iso(day)
			).toBe(true);
			expect(result.candles > 0, iso(day)).toBe(result.set === 'advent');
		}
	});

	it('gives undefined for something that is not a date', () => {
		expect(seasonOn('tomorrow')).toBeUndefined();
		expect(seasonOn(new Date('nope'))).toBeUndefined();
	});
});

describe('choices', () => {
	it('knows the sets and the choices', () => {
		expect(SEASON_SETS).toEqual(THEME_TEXT_SETS);
		expect(SEASON_SETS).toHaveLength(17);
		expect(isSeasonSet('pride')).toBe(true);
		expect(isSeasonSet('summer')).toBe(false);
		expect(isSeasonChoice('auto')).toBe(true);
		expect(isSeasonChoice('off')).toBe(true);
		expect(isSeasonChoice('christmas')).toBe(true);
		expect(isSeasonChoice('Christmas')).toBe(false);
		expect(isSeasonChoice(undefined)).toBe(false);
	});

	it('ranks every set exactly once, special days first', () => {
		expect([...SEASON_PRIORITY].sort()).toEqual([...SEASON_SETS].sort());
		const rank = (kind: string): number[] => SEASON_PRIORITY.flatMap((set, i) => (SEASON_KINDS[set] === kind ? [i] : []));
		expect(Math.max(...rank('special'))).toBeLessThan(Math.min(...rank('holiday')));
		expect(Math.max(...rank('holiday'))).toBeLessThan(Math.min(...rank('season')));
	});

	it('resolves auto, off and a fixed set', () => {
		expect(resolveSeason('off', '2026-12-24')).toBeUndefined();
		expect(resolveSeason('auto', '2026-12-24')).toEqual({ set: 'christmas', candles: 0 });
		expect(resolveSeason('auto', '2026-07-01')).toBeUndefined();
		expect(resolveSeason('pride', '2026-12-24')).toEqual({ set: 'pride', candles: 0 });
		expect(resolveSeason('advent', '2026-12-14')).toEqual({ set: 'advent', candles: 3 });
		expect(resolveSeason('advent', '2026-07-01')).toEqual({ set: 'advent', candles: 4 });
		expect(resolveSeason('summer' as never, '2026-07-01')).toBeUndefined();
	});
});

describe('the art', () => {
	const pieces = (set: SeasonSet) => {
		const art = SEASON_ART[set];
		return [art.icon, art.outfit, art.accessory.art, art.particles?.art, art.strip?.art, art.corner?.art].filter((p) => p !== undefined);
	};

	it('names only shipped Code files, and every set has a badge, a costume and an accessory', () => {
		for (const set of SEASON_SETS) {
			for (const path of pieces(set)) expect(Object.hasOwn(CODE_ART, path), `${set}: ${path}`).toBe(true);
			expect(SEASON_ART[set].icon).toBe(`seasonal/badge-${seasonFileStem(set)}`);
			expect(SEASON_ART[set].outfit).toBe(`outfits/stuffy-${seasonFileStem(set)}`);
			expect(SEASON_ART[set].accessory.art.startsWith('seasonal/deco-')).toBe(true);
		}
	});

	it('uses whole-number scales and puts each strip on one edge', () => {
		for (const set of SEASON_SETS) {
			const { strip, corner } = SEASON_ART[set];
			if (strip) expect(Number.isInteger(strip.scale) && strip.scale >= 1, set).toBe(true);
			if (corner) expect(Number.isInteger(corner.scale) && corner.scale >= 1, set).toBe(true);
		}
	});

	it('leaves no gap at an edge: what hangs begins in the first row, what stands ends in the last', () => {
		const painted = (path: string, row: 0 | -1): boolean =>
			pixelGrid(readFileSync(join(assets, 'code', `${path}.svg`), 'utf8'))
				.at(row)
				?.some((fill) => fill !== null) ?? false;
		for (const set of SEASON_SETS) {
			const { strip, corner } = SEASON_ART[set];
			if (strip) expect(painted(strip.art, strip.edge === 'top' ? 0 : -1), `${set}: ${strip.art}`).toBe(true);
			if (corner?.hangs) expect(painted(corner.art, 0), `${set}: ${corner.art}`).toBe(true);
		}
	});

	it('adds the wreath with the candles of the day in Advent', () => {
		for (const candles of [1, 2, 3, 4]) {
			const art = seasonArtOf({ set: 'advent', candles });
			expect(art.icon).toBe(candles === 4 ? 'seasonal/badge-advent' : `seasonal/badge-advent-${String(candles)}`);
			expect(art.corner?.art).toBe(`seasonal/deco-advent-${String(candles)}`);
			expect(art.particles).toEqual(SEASON_ART.christmas.particles);
		}
		expect(seasonArtOf({ set: 'advent', candles: 0 }).icon).toBe('seasonal/badge-advent-1');
		expect(seasonArtOf({ set: 'advent', candles: 9 }).icon).toBe('seasonal/badge-advent');
		expect(seasonArtOf({ set: 'christmas', candles: 0 })).toBe(SEASON_ART.christmas);
	});

	it('places the accessory on every mascot in whole pixels, inside its width', () => {
		for (const mascot of MASCOT_NAMES) {
			for (const set of SEASON_SETS) {
				const box = accessoryBox(mascot, set);
				const { cols, rows } = CODE_ART[box.art];
				expect(box, `${mascot} ${set}`).toMatchObject({ art: SEASON_ART[set].accessory.art, width: cols, height: rows });
				expect(Number.isInteger(box.x) && Number.isInteger(box.bottom), `${mascot} ${set}`).toBe(true);
				expect(box.x, `${mascot} ${set}`).toBeGreaterThanOrEqual(0);
				expect(box.x + box.width, `${mascot} ${set}`).toBeLessThanOrEqual(MASCOT_SOURCES[mascot].cols);
			}
		}
	});

	it('puts the accessory on the head: it touches the figure, and rises above it', () => {
		const pixels = (path: string): PixelGrid => pixelGrid(readFileSync(join(assets, 'code', `${path}.svg`), 'utf8'));
		for (const mascot of MASCOT_NAMES) {
			const figure = pixels(MASCOT_SOURCES[mascot].art);
			for (const set of SEASON_SETS) {
				const box = accessoryBox(mascot, set);
				const piece = pixels(box.art);
				/** The row of the figure in which the first row of the accessory lies; negative above the figure. */
				const first = figure.length - box.bottom - box.height;
				// Some pixel of the accessory lies on a pixel of the figure, or directly above one.
				const worn = piece.some((line, row) =>
					line.some((fill, col) => fill !== null && [0, 1].some((below) => (figure[first + row + below]?.[box.x + col] ?? null) !== null))
				);
				expect(worn, `${mascot} ${set}: floats above the head`).toBe(true);
				expect(first, `${mascot} ${set}: hidden in the figure`).toBeLessThan(MASCOT_HEADS[mascot].top);
			}
		}
	});

	it('never covers an eye: the darkest colour of each figure is that of its eyes', () => {
		const pixels = (path: string): PixelGrid => pixelGrid(readFileSync(join(assets, 'code', `${path}.svg`), 'utf8'));
		const light = (fill: string): number => [1, 3, 5].reduce((sum, at) => sum + parseInt(fill.slice(at, at + 2), 16), 0);
		for (const mascot of MASCOT_NAMES) {
			const figure = pixels(MASCOT_SOURCES[mascot].art);
			const dark = figure
				.flat()
				.filter((fill) => fill !== null)
				.reduce((a, b) => (light(b) < light(a) ? b : a));
			const eyes = figure.flatMap((line, row) => line.flatMap((fill, col) => (fill === dark ? [{ row, col }] : [])));
			// Two eyes of the same size, one in each half; otherwise the rule in the title no longer holds for this figure.
			const left = eyes.filter(({ col }) => col < MASCOT_HEADS[mascot].middle);
			expect([left.length, eyes.length - left.length], mascot).toEqual([eyes.length / 2, eyes.length / 2]);
			for (const set of SEASON_SETS) {
				const box = accessoryBox(mascot, set);
				const piece = pixels(box.art);
				const first = figure.length - box.bottom - box.height;
				const covered = eyes.filter(({ row, col }) => (piece[row - first]?.[col - box.x] ?? null) !== null);
				expect(covered, `${mascot} ${set}`).toEqual([]);
			}
		}
	});

	it('names the badge of a day in each style, and counts the Advent candles', () => {
		expect(ART_STYLES).toEqual(['code', 'pop', 'line', 'flower']);
		expect(seasonBadgePath({ set: 'easter', candles: 0 }, 'pop')).toBe('pop/seasonal/badge-easter');
		expect(seasonBadgePath({ set: 'humanRightsDay', candles: 0 }, 'line')).toBe('line/seasonal/badge-human-rights-day');
		const wreaths = [0, 1, 2, 3, 4, 9, Number.NaN].map((candles) => seasonBadgePath({ set: 'advent', candles }, 'flower'));
		expect(wreaths).toEqual([
			'flower/seasonal/badge-advent-1',
			'flower/seasonal/badge-advent-1',
			'flower/seasonal/badge-advent-2',
			'flower/seasonal/badge-advent-3',
			'flower/seasonal/badge-advent',
			'flower/seasonal/badge-advent',
			'flower/seasonal/badge-advent-1'
		]);
	});

	it('names the vector art of every set, and those files exist', () => {
		expect(seasonFileStem('humanRightsDay')).toBe('human-rights-day');
		expect(seasonFileStem('stNicholas')).toBe('st-nicholas');
		for (const set of SEASON_SETS) {
			const files = seasonVectorArt(set);
			expect(Object.keys(files)).toEqual(['popOutfit', 'lineOutfit', 'popBadge', 'lineBadge', 'flowerBadge']);
			for (const file of Object.values<string>(files)) expect(existsSync(join(assets, file)), file).toBe(true);
		}
	});
});

describe('the set names', () => {
	it('exist in English and German for every set, and nothing else', () => {
		expect(Object.keys(en.themeToggle.seasons).sort()).toEqual([...SEASON_SETS].sort());
		expect(Object.keys(de.themeToggle.seasons).sort()).toEqual([...SEASON_SETS].sort());
	});
});
