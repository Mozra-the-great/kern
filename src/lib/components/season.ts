import { seasonKit } from './season-kit.js';
import { isSeasonChoice } from './season-sets.js';
import {
	artSource,
	readStored,
	sharedSeasonStore,
	type SeasonArtSource,
	type SeasonBadgeSource,
	type SeasonStore
} from './season-state.js';
import { registerSeasonKit } from './season-kit-slot.svelte.js';
import { resolveSeason, type CalendarDate, type SeasonChoice, type SeasonDay } from './seasons.js';

export { cssUrl, seasonArtUrl, seasonBadgeUrl } from './season-art.js';
export {
	createSeasonStore,
	getSeason,
	normaliseSeasonState,
	resetSeason,
	setSeasonDecorations,
	sharedSeasonStore,
	type SeasonArtSource,
	type SeasonBadgeSource,
	type SeasonState,
	type SeasonStore
} from './season-state.js';

/*
 * The page's season state (#184): which set is active, where the art is served, and whether the visitor
 * switched the decorations off. Off until the consumer calls `setSeason`: no component shows any season art
 * before that. Like the strings and the toast queue, the state lives on a well-known global
 * (`globalThis[Symbol.for('kern.season')]`), so the Svelte package and the custom-elements bundle on one page
 * share it. Nothing here touches `window` or `document`; `localStorage` is read only for a `persist` key.
 *
 * `setSeason` also brings the season button of ThemeToggle (season-kit.ts, #257): only an app that calls it ships that
 * code. The store itself is in season-state.ts, which the components import.
 */

/** What `setSeason` takes besides the choice. */
export interface SeasonOptions {
	/** Where the art is served (`SeasonArtSource`); without it nothing is drawn (the theme button still shows). */
	base?: SeasonArtSource | undefined;
	/**
	 * Where the badges of all four styles are served (`SeasonBadgeSource`: the `assets/` folder, not `assets/code/`). With it
	 * the season button of `ThemeToggle` shows the badge of the active theme; without it Code's from `base` in every theme.
	 */
	badges?: SeasonBadgeSource | undefined;
	/** The day to show (default: today). A `Date`, a `YYYY-MM-DD` string or a `CalendarDate`. */
	date?: Date | string | CalendarDate | undefined;
	/** IANA time zone in which "today" (or a `Date`) is read; default the device's zone. */
	timeZone?: string | undefined;
	/** `localStorage` key that remembers the visitor's decorations switch (`setSeasonDecorations`). */
	persist?: string | undefined;
}

/**
 * Turns the season sets on for the page: `auto` (the set of the day by the date rules), one set (fixed) or
 * `off`. Returns the active set, or `undefined` when nothing shows. Call it once at start (in the browser, or
 * with the same arguments for every request on the server); call it again to change the choice or the day
 * (a page open over midnight keeps its day until then). With `persist`, the visitor's decorations switch is
 * read from and written to `localStorage` under that key. Anything that is not a choice counts as `off`.
 */
export function setSeason(
	choice: SeasonChoice,
	options: SeasonOptions | null = {},
	store: SeasonStore = sharedSeasonStore()
): SeasonDay | undefined {
	// Plain-JS callers may pass null (or nothing that is an object) as options.
	const opts: SeasonOptions = typeof options === 'object' && options !== null ? options : {};
	const valid: SeasonChoice = isSeasonChoice(choice) ? choice : 'off';
	const day = valid === 'off' ? undefined : resolveSeason(valid, opts.date ?? new Date(), opts.timeZone);
	const persist = typeof opts.persist === 'string' && opts.persist !== '' ? opts.persist : undefined;
	const stored = persist === undefined ? undefined : readStored(persist);
	const base = artSource(opts.base);
	const badges = artSource(opts.badges);
	// Before the update: whoever renders because of it finds the kit.
	registerSeasonKit(seasonKit);
	store.update({ choice: valid, day, base, badges, persist, decorations: stored ?? store.state.decorations });
	return day;
}
