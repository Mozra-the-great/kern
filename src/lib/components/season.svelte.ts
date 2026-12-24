import { normaliseSeasonState, sharedSeasonStore, type SeasonState } from './season-state.js';

/*
 * Reactive view of the shared season store (see season-state.ts). Every copy of this module mirrors the store into
 * its own state, so `setSeason()` and `setSeasonDecorations()` from either build update what is rendered.
 * The state is normalised on the way in: another kern copy may have written the shared store. Read it inside
 * `$derived`.
 */
const store = sharedSeasonStore();
let current: SeasonState = $state.raw(normaliseSeasonState(store.state));
store.subscribe(() => {
	current = normaliseSeasonState(store.state);
});

/** The season state of the page: the active set, the art's base URL and the visitor's switch. Reactive. */
export function season(): SeasonState {
	return current;
}
