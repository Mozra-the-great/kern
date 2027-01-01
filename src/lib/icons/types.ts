/*
 * The form of a one-colour sign (docs/icons.md). Framework-free and without code, so a module of signs carries nothing else.
 */

/**
 * One part of a sign: path data on a grid of 24 units and how it is drawn. A number above 0 is a line of that width, `0` is an area with
 * holes (the even-odd rule), no number is a plain area. Every part takes the colour of the text around the sign.
 */
export type IconPart = readonly [d: string, line?: number | undefined];

/**
 * A sign, drawn once for each style. The theme shows its own drawing (`--k-icon-<style>`); a style that is missing gets the first one
 * there is, and a sign with a single drawing looks the same in every theme.
 */
export interface IconArt {
	readonly code?: readonly IconPart[] | undefined;
	readonly pop?: readonly IconPart[] | undefined;
	readonly line?: readonly IconPart[] | undefined;
	readonly flower?: readonly IconPart[] | undefined;
	/** It points along the reading direction (an arrow back), so it is mirrored where text runs from right to left. */
	readonly mirror?: boolean | undefined;
}
