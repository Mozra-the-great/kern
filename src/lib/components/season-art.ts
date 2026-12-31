import { artUrl } from './mascots.js';
import type { CodeArt } from './code-art.js';
import type { SeasonArtSource, SeasonBadgeSource } from './season-state.js';

/* URLs of the season art (#184). Separate from season-state.ts because `artUrl` brings the table of all Code art. */

/** What a source gives for `path`: a function is asked, a folder URL goes through `inFolder`. */
function fromSource(
	source: SeasonArtSource | SeasonBadgeSource | undefined,
	path: string,
	inFolder: (folder: string) => string
): string | undefined {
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
	return typeof source === 'string' && source !== '' ? inFolder(source) : undefined;
}

/** The URL of one piece of Code art from a `SeasonArtSource`, or `undefined` (no source, or the function has none). */
export function seasonArtUrl(source: SeasonArtSource | undefined, path: CodeArt): string | undefined {
	return fromSource(source, path, (folder) => artUrl(folder, path));
}

/** The URL of a season badge (`seasonBadgePath`) from a `SeasonBadgeSource`, or `undefined` (no source, or the function has none). */
export function seasonBadgeUrl(source: SeasonBadgeSource | undefined, path: string): string | undefined {
	return fromSource(source, path, (folder) => `${folder.endsWith('/') ? folder : `${folder}/`}${path}.svg`);
}

/**
 * Action for the `<img>` of a season picture: `src` is right after hydration too. Svelte keeps the `src` of the server there, but a page
 * that was rendered on another day than it is opened (prerendered, or from a cache) has the picture of that day. Two spellings of the same
 * URL (relative on the server, absolute in the browser) are left alone, so nothing loads twice. The `<img>` needs the comment
 * `svelte-ignore hydration_attribute_changed`: the difference is expected.
 */
export function seasonSrc(img: HTMLImageElement, src: string): { update(src: string): void } {
	const update = (now: string): void => {
		const link = document.createElement('a');
		link.href = now;
		if (img.src !== link.href) img.setAttribute('src', now);
	};
	update(src);
	return { update };
}

/**
 * A CSS `url()` for a URL string: quoted, with quotes, backslashes and line breaks escaped, so a URL from the
 * consumer can never end the value (used for the background tiles of the season art).
 */
export function cssUrl(url: string): string {
	return `url("${url.replace(/["\\\n\r\f]/g, (c) => `\\${c.charCodeAt(0).toString(16)} `)}")`;
}
