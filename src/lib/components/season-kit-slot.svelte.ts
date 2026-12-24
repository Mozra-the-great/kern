import type SeasonButton from './SeasonButton.svelte';

/*
 * The slot through which ThemeToggle gets the season button (#257). It must not import it, or every app with a theme
 * toggle ships it. Two ways to fill the slot:
 * - `setSeason` registers the kit, before it updates the store. An app that calls it has the kit in its bundle
 *   anyway, so the button is there in the same render: on the server, at hydration and after a later call.
 * - The season was set by another kern copy (the elements bundle next to the Svelte package: the store is
 *   shared on `globalThis`, the slot is not). Then ThemeToggle asks for the kit and it is loaded as a chunk.
 * The slot is module state, not on `globalThis`: a component only works with the Svelte runtime it was built with.
 */
export interface SeasonKit {
	readonly SeasonButton: typeof SeasonButton;
}

let kit: SeasonKit | undefined = $state.raw();
let loading = false;

/** The season code, or `undefined` while no one brought it. Reactive. */
export function currentSeasonKit(): SeasonKit | undefined {
	return kit;
}

export function registerSeasonKit(next: SeasonKit): void {
	kit = next;
}

/**
 * Loads the kit when a set is active that this copy did not set. Call it from an effect (browser only). A chunk
 * that does not load leaves the toggle as it is without a season; the next change of the season tries again.
 */
export function loadSeasonKit(): void {
	if (kit !== undefined || loading) return;
	loading = true;
	import('./season-kit.js')
		.then((module) => registerSeasonKit(module.seasonKit))
		.catch(() => undefined)
		.finally(() => (loading = false));
}
