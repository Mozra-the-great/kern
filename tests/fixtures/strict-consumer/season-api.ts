// The season sets under the same strict flags (#184): the date rules, the choices, the page state and its art source.
import {
	accessoryBox,
	adventCandles,
	ART_STYLES,
	areaIconPath,
	calendarDate,
	carnival,
	easterSunday,
	getSeason,
	isSeasonChoice,
	resetSeason,
	resolveSeason,
	SEASON_ART,
	SEASON_PRIORITY,
	SEASON_SETS,
	season,
	seasonArtOf,
	seasonArtUrl,
	seasonBadgePath,
	seasonOn,
	seasonVectorArt,
	seasonWindows,
	setSeason,
	setSeasonDecorations,
	TOOL_AREAS,
	toCalendarDate,
	toolIconPath
} from '@mozra-the-great/kern';
import type {
	AccessoryBox,
	ArtStyle,
	CalendarDate,
	SeasonArt,
	SeasonArtSource,
	SeasonBadgeSource,
	SeasonChoice,
	SeasonDay,
	SeasonOptions,
	SeasonSet,
	SeasonState,
	SeasonWindow,
	ToolArea
} from '@mozra-the-great/kern';

export const sets: readonly SeasonSet[] = SEASON_SETS;
export const order: readonly SeasonSet[] = SEASON_PRIORITY;
export const easter: CalendarDate = easterSunday(2027);
export const fasching: { readonly start: CalendarDate; readonly end: CalendarDate } = carnival(2027);
export const windows: readonly SeasonWindow[] = seasonWindows(2027);
export const lit: number = adventCandles({ year: 2026, month: 12, day: 14 });
export const today: CalendarDate = calendarDate(new Date(), 'Europe/Berlin');
export const parsed: CalendarDate | undefined = toCalendarDate('2026-12-24');
export const day: SeasonDay | undefined = seasonOn('2026-12-24', undefined);
export const art: SeasonArt = SEASON_ART.christmas;
export const box: AccessoryBox = accessoryBox('stuffy', 'pride');
export const vector: string = seasonVectorArt('newYear').popOutfit;
export const badgePaths: readonly string[] = ART_STYLES.map((style: ArtStyle) => seasonBadgePath({ set: 'advent', candles: 2 }, style));
export const icons: readonly string[] = [toolIconPath('qr', 'line'), ...TOOL_AREAS.map((area: ToolArea) => areaIconPath(area, 'flower'))];

export function pick(value: string): SeasonDay | undefined {
	const choice: SeasonChoice = isSeasonChoice(value) ? value : 'off';
	return resolveSeason(choice, new Date());
}

const files: Record<string, string> = {};
const source: SeasonArtSource = (path) => files[path];
const badges: SeasonBadgeSource = (path) => files[path];
const options: SeasonOptions = { base: source, badges, date: undefined, timeZone: undefined, persist: undefined };

export function start(): SeasonDay | undefined {
	const active = setSeason('auto', options);
	setSeason('christmas', { base: '/assets/code', badges: undefined });
	setSeason('christmas', { base: '/assets/code', badges: '/assets' });
	setSeasonDecorations(false);
	const state: SeasonState = getSeason();
	const icon: string | undefined = state.day === undefined ? undefined : seasonArtUrl(state.base, seasonArtOf(state.day).icon);
	resetSeason();
	return icon === undefined ? undefined : active;
}

export function reactive(): boolean {
	return season().decorations;
}
