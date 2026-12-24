import { artUrl } from './mascots.js';
import type { CodeArt } from './code-art.js';
import type { SeasonArtSource } from './season-state.js';

/* URLs of the season art (#184). Separate from season-state.ts because `artUrl` brings the table of all Code art. */

/** The URL of one piece of Code art from a `SeasonArtSource`, or `undefined` (no source, or the function has none). */
export function seasonArtUrl(source: SeasonArtSource | undefined, path: CodeArt): string | undefined {
	if (source === undefined) return undefined;
	if (typeof source === 'function') {
		// A throwing source must never break the rendering that asks for the URL: that piece is left out.
		let url: unknown;
		try {
			url = source(path);
		} catch {
			return undefined;
		}
		return typeof url === 'string' && url !== '' ? url : undefined;
	}
	return typeof source === 'string' && source !== '' ? artUrl(source, path) : undefined;
}

/**
 * A CSS `url()` for a URL string: quoted, with quotes, backslashes and line breaks escaped, so a URL from the
 * consumer can never end the value (used for the background tiles of the season art).
 */
export function cssUrl(url: string): string {
	return `url("${url.replace(/["\\\n\r\f]/g, (c) => `\\${c.charCodeAt(0).toString(16)} `)}")`;
}
