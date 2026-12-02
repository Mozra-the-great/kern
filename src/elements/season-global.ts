// window.kern.season and window.kern.themeTexts (#184): the season sets and the facts of the theme button's
// season card for pages without a bundler. Installed by the all-in-one bundle, by `elements/season` (no tag) and
// by `elements/season-decor`; not by the toaster, strings or accent entries, which stay as small as they were.
// An explicit call, not a module side effect (package.json "sideEffects").
import { getSeason, resetSeason, setSeason, setSeasonDecorations } from '../lib/components/season.js';
import { SEASON_SETS, seasonOn } from '../lib/components/seasons.js';
import { deThemeTexts } from '../lib/components/theme-texts-de.js';
import {
	getThemeTexts,
	getThemeTextsLang,
	registerThemeTexts,
	resetThemeTexts,
	setThemeTexts,
	setThemeTextsLocale,
	themeTextsEn
} from '../lib/components/theme-texts.js';
import { installGlobal } from './global.js';
import type { KernSeasonApi, KernThemeTextsApi } from './types.js';

function seasonApi(): KernSeasonApi {
	return {
		set: (choice, options) => setSeason(choice, options),
		reset: () => resetSeason(),
		get: () => getSeason(),
		setDecorations: (visible) => setSeasonDecorations(visible),
		on: (value, timeZone) => seasonOn(value, timeZone),
		sets: SEASON_SETS
	};
}

function themeTextsApi(): KernThemeTextsApi {
	return {
		set: setThemeTexts,
		reset: resetThemeTexts,
		get: getThemeTexts,
		register: registerThemeTexts,
		setLocale: setThemeTextsLocale,
		get lang() {
			return getThemeTextsLang();
		},
		en: themeTextsEn,
		de: deThemeTexts
	};
}

/** Installs `window.kern` (installGlobal) and adds `season` and `themeTexts`; registers the built-in theme-text bundles. */
export function installSeasonGlobal(): void {
	registerThemeTexts('en', themeTextsEn);
	registerThemeTexts('de', deThemeTexts);
	installGlobal();
	if (typeof window === 'undefined' || !window.kern) return;
	window.kern.season ??= seasonApi();
	window.kern.themeTexts ??= themeTextsApi();
}

export {
	setSeason,
	resetSeason,
	getSeason,
	setSeasonDecorations,
	seasonOn,
	SEASON_SETS,
	setThemeTexts,
	resetThemeTexts,
	getThemeTexts,
	getThemeTextsLang,
	registerThemeTexts,
	setThemeTextsLocale,
	themeTextsEn,
	deThemeTexts
};
