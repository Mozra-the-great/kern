/**
 * Which sign a component shows. The drawings change with the art, so a test asks for the sign by the name of its constant and not by
 * its path data.
 */
import { ART_STYLES } from '../../src/lib/components/art-styles.js';
import * as signs from '../../src/lib/icons/signs/index.js';
import type { IconArt } from '../../src/lib/icons/types.js';

const drawing = (art: IconArt): string => ART_STYLES.flatMap((style) => (art[style] ?? []).map(([d]) => d)).join('\n');

/** The constant of the first sign inside `root` (`iconPlay`), `null` without one. */
export function signIn(root: ParentNode | null | undefined): string | null {
	const svg = root?.querySelector('svg.k-icon');
	if (!svg) return null;
	const drawn = [...svg.querySelectorAll('path')].map((path) => path.getAttribute('d')).join('\n');
	return Object.entries(signs).find(([, art]) => drawing(art) === drawn)?.[0] ?? 'an unknown sign';
}
