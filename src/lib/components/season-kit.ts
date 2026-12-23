import SeasonButton from './SeasonButton.svelte';
import type { SeasonKit } from './season-kit-slot.svelte.js';

/*
 * What a season adds to ThemeToggle: the season button with its card. Imported statically by season.ts
 * (`setSeason` registers it) and dynamically by the slot (season-kit-slot.svelte.ts), never by ThemeToggle (#257).
 */
export const seasonKit: SeasonKit = { SeasonButton };
