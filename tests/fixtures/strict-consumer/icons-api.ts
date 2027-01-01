// The signs and their names under the same strict flags.
import type { IconArt, IconGroup, IconName, IconPart } from '@mozra-the-great/kern';
import * as icons from '@mozra-the-great/kern/icons';
import { ICON_GROUPS, ICON_LOADERS, ICON_NAMES, iconSettings, isIconName } from '@mozra-the-great/kern/icons';
import { iconArrowRight } from '@mozra-the-great/kern/icons/arrow-right';

export const names: readonly IconName[] = ICON_NAMES;
export const groups: readonly IconGroup[] = Object.keys(ICON_GROUPS).filter((group): group is IconGroup => group in ICON_GROUPS);
export const navigation: readonly IconName[] = ICON_GROUPS.navigation;
export const signs: readonly IconArt[] = [iconSettings, iconArrowRight, icons.iconTrash];

/** A sign of the app's own, in one style and in all four. */
const line: readonly IconPart[] = [['M4 12h16', 2]];
export const own: IconArt = { line };
export const ownInAll = {
	code: [['M4 11h16v2h-16z']],
	pop: [['M4 12h16', 2.5]],
	line,
	flower: [['M4 11h16v2h-16z', 0]],
	mirror: true
} as const satisfies IconArt;

/** A sign by a name that comes from data: loaded when it is needed. */
export async function signOf(name: string): Promise<IconArt | undefined> {
	return isIconName(name) ? await ICON_LOADERS[name]() : undefined;
}
