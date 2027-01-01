/*
 * The names of kern's one-colour signs, by what they are for (docs/icons.md says what each one means). Every sign is drawn in all four
 * styles, `assets/<style>/icons/<name>.svg` (tests/unit/icons.test.ts). Framework-free and without drawings.
 */

/** The signs in groups, in the order of a picker. */
export const ICON_GROUPS = {
	/** Getting around. */
	navigation: [
		'home',
		'search',
		'menu',
		'more',
		'close',
		'arrow-left',
		'arrow-right',
		'arrow-up',
		'arrow-down',
		'chevron-left',
		'chevron-right',
		'chevron-up',
		'chevron-down',
		'settings',
		'sliders',
		'filter',
		'sort',
		'grid',
		'list',
		'fullscreen',
		'external',
		'globe'
	],
	/** Doing something. */
	actions: [
		'plus',
		'minus',
		'check',
		'edit',
		'trash',
		'copy',
		'share',
		'send',
		'download',
		'upload',
		'refresh',
		'undo',
		'redo',
		'save',
		'print',
		'attach',
		'link',
		'pin',
		'bookmark',
		'bookmark-filled',
		'archive',
		'eye',
		'eye-off',
		'log-in',
		'log-out',
		'drag',
		'magic'
	],
	states: ['info', 'help', 'warning', 'error', 'success', 'wifi', 'wifi-off', 'lock', 'unlock', 'shield'],
	people: [
		'user',
		'users',
		'user-plus',
		'bell',
		'bell-off',
		'message',
		'messages',
		'mail',
		'inbox',
		'phone',
		'at',
		'thumbs-up',
		'thumbs-down',
		'heart',
		'heart-filled',
		'star',
		'star-filled',
		'flag'
	],
	time: ['calendar', 'clock', 'alarm', 'stopwatch', 'history', 'repeat'],
	/** Sound, pictures and the devices for them. */
	media: [
		'play',
		'pause',
		'stop',
		'next',
		'previous',
		'volume',
		'mute',
		'mic',
		'mic-off',
		'camera',
		'video',
		'image',
		'music',
		'headphones',
		'smartphone',
		'computer'
	],
	/** Numbers, places, prices. */
	business: ['chart', 'trend-up', 'trend-down', 'map-pin', 'tag', 'cart'],
	/** How the page looks. */
	appearance: ['palette', 'sun', 'moon'],
	accessibility: ['wheelchair', 'hearing', 'vision', 'sign-language', 'easy-language', 'captions', 'contrast', 'text-size']
} as const;

export type IconGroup = keyof typeof ICON_GROUPS;
export type IconName = (typeof ICON_GROUPS)[IconGroup][number];

/** Every name, group after group. */
export const ICON_NAMES: readonly IconName[] = /* @__PURE__ */ Object.values(ICON_GROUPS).flat();

/** Whether a value from outside (a menu of a CMS, a JSON file) names one of the signs. */
export const isIconName = (value: unknown): value is IconName => (ICON_NAMES as readonly unknown[]).includes(value);
