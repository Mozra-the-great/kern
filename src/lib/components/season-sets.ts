import type { SeasonChoice, SeasonSet } from './seasons.js';

/*
 * The ids of the 17 sets and the checks on them, apart from the theme texts and the date rules, which an app that only
 * needs the ids must not ship (#257). Calendar order, as in the theme texts; a set without an entry here does not compile.
 */
const IDS: Readonly<Record<SeasonSet, true>> = {
	winter: true,
	newYear: true,
	valentine: true,
	carnival: true,
	womensDay: true,
	earthDay: true,
	easter: true,
	europeDay: true,
	pride: true,
	autumn: true,
	unityDay: true,
	harvest: true,
	halloween: true,
	stNicholas: true,
	humanRightsDay: true,
	advent: true,
	christmas: true
};

/** Every set, in calendar order from winter to Christmas (Advent sits on top of Christmas). */
export const SEASON_SETS: readonly SeasonSet[] = /* @__PURE__ */ Object.keys(IDS) as SeasonSet[];

export function isSeasonSet(value: unknown): value is SeasonSet {
	return typeof value === 'string' && Object.hasOwn(IDS, value);
}

export function isSeasonChoice(value: unknown): value is SeasonChoice {
	return value === 'auto' || value === 'off' || isSeasonSet(value);
}
