/*
 * The styles that have art of their own (#283). A module of its own, so that a bundle which only needs the names carries nothing
 * else. Theme-independent and framework-free (SSR-safe).
 */

/** The styles with their own folder under `assets/`, named like the families of their themes (`data-theme="pop-dark"` is `pop`). */
export const ART_STYLES = ['code', 'pop', 'line', 'flower'] as const;

/** A style with its own art: the first part of a path under `assets/`. */
export type ArtStyle = (typeof ART_STYLES)[number];
