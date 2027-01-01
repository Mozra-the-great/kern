// kern — Svelte 5 component kit. Import a theme: `import '@mozra-the-great/kern/themes.css'`
// and set data-theme="code" | "flower" | … on <html>.
export { default as Button } from './components/Button.svelte';
export { default as IconButton } from './components/IconButton.svelte';
export { default as Link } from './components/Link.svelte';
export { default as Badge } from './components/Badge.svelte';
export { default as Tag } from './components/Tag.svelte';
export { default as Avatar } from './components/Avatar.svelte';
export { default as Spinner } from './components/Spinner.svelte';
export { default as Progress } from './components/Progress.svelte';
export { default as Divider } from './components/Divider.svelte';
export { default as Field } from './components/Field.svelte';
export { default as Input } from './components/Input.svelte';
export { default as Textarea } from './components/Textarea.svelte';
export { default as Select } from './components/Select.svelte';
export { default as Checkbox } from './components/Checkbox.svelte';
export { default as RadioGroup } from './components/RadioGroup.svelte';
export { default as Switch } from './components/Switch.svelte';
export { default as Card } from './components/Card.svelte';
export { default as Alert } from './components/Alert.svelte';
export { default as Toaster } from './components/Toaster.svelte';
export { default as Modal } from './components/Modal.svelte';
export { default as Drawer } from './components/Drawer.svelte';
export { default as Tabs } from './components/Tabs.svelte';
export { default as TabLinks } from './components/TabLinks.svelte';
export { default as Accordion } from './components/Accordion.svelte';
export { default as AccordionItem } from './components/AccordionItem.svelte';
export { default as Tooltip } from './components/Tooltip.svelte';
export { default as DropdownMenu } from './components/DropdownMenu.svelte';
export { default as Table } from './components/Table.svelte';
export { default as Skeleton } from './components/Skeleton.svelte';
export { default as EmptyState } from './components/EmptyState.svelte';
export { default as Breadcrumb } from './components/Breadcrumb.svelte';
export { default as Pagination } from './components/Pagination.svelte';
export { default as Navbar } from './components/Navbar.svelte';
export { default as Slider } from './components/Slider.svelte';
export { default as FileDrop } from './components/FileDrop.svelte';
export type { FileDropEntry, FileDropReadError } from './components/folder-files.js';
export { default as Carousel } from './components/Carousel.svelte';
export { default as Popover } from './components/Popover.svelte';
export { default as Combobox } from './components/Combobox.svelte';
export { default as ContextMenu } from './components/ContextMenu.svelte';
export { default as CommandPalette } from './components/CommandPalette.svelte';
export { default as TreeView } from './components/TreeView.svelte';
export { default as DatePicker } from './components/DatePicker.svelte';
export { default as Typewriter } from './components/Typewriter.svelte';
export { default as Caret } from './components/Caret.svelte';
export { default as Scramble } from './components/Scramble.svelte';
export { default as CountUp } from './components/CountUp.svelte';
export { default as Odometer } from './components/Odometer.svelte';
export { default as Marquee } from './components/Marquee.svelte';
export { default as Reveal } from './components/Reveal.svelte';
export { default as Highlight } from './components/Highlight.svelte';
export { default as GridBackground } from './components/GridBackground.svelte';
export { default as Terminal } from './components/Terminal.svelte';
export { default as Label } from './components/Label.svelte';
export { default as NumberInput } from './components/NumberInput.svelte';
export { default as PinInput } from './components/PinInput.svelte';
export { default as Rating } from './components/Rating.svelte';
export { default as SegmentedControl } from './components/SegmentedControl.svelte';
export { default as Stepper } from './components/Stepper.svelte';
export { default as TagInput } from './components/TagInput.svelte';
export { default as ToggleGroup } from './components/ToggleGroup.svelte';
export { default as ColorPicker } from './components/ColorPicker.svelte';
export { default as DataTable } from './components/DataTable.svelte';
export { default as Stat } from './components/Stat.svelte';
export { default as Sparkline } from './components/Sparkline.svelte';
export { default as Heatmap } from './components/Heatmap.svelte';
export { default as HistoryBar } from './components/HistoryBar.svelte';
export { default as Timeline } from './components/Timeline.svelte';
export { default as Code } from './components/Code.svelte';
export { default as CodeBlock } from './components/CodeBlock.svelte';
export { default as CodeField } from './components/CodeField.svelte';
export { default as CopyButton } from './components/CopyButton.svelte';
export { default as DownloadButton } from './components/DownloadButton.svelte';
export { default as StatusMessage } from './components/StatusMessage.svelte';
export { default as Kbd } from './components/Kbd.svelte';
export { default as VisuallyHidden } from './components/VisuallyHidden.svelte';
export { default as RelativeTime } from './components/RelativeTime.svelte';
export { default as StatusDot } from './components/StatusDot.svelte';
export { default as ThemeToggle } from './components/ThemeToggle.svelte';
export { default as ProgressRing } from './components/ProgressRing.svelte';
export { default as Collapsible } from './components/Collapsible.svelte';
export { default as Resizable } from './components/Resizable.svelte';
export { default as ScrollArea } from './components/ScrollArea.svelte';
export { default as Tile } from './components/Tile.svelte';
export { default as TileGrid } from './components/TileGrid.svelte';
export { default as SortableList } from './components/SortableList.svelte';
export { default as SelectGrid } from './components/SelectGrid.svelte';
export { default as SelectionFrame } from './components/SelectionFrame.svelte';

export { default as Prose } from './components/Prose.svelte';
export { default as SkipLink } from './components/SkipLink.svelte';
export { default as LiveAnnouncer } from './components/LiveAnnouncer.svelte';
export { default as OnlineStatus } from './components/OnlineStatus.svelte';
export { announce, createAnnouncer, sharedAnnouncer, ANNOUNCE_CLEAR_MS, ANNOUNCE_REPEAT_MS } from './components/announcer.js';
export type { Announcer, AnnouncerHost, Politeness } from './components/announcer.js';
export { parseProse } from './components/prose.js';
export type { ProseParagraph, ProseSegment } from './components/prose.js';
export {
	setStrings,
	resetStrings,
	getStrings,
	getLang,
	registerStrings,
	setLocale,
	followLang,
	createStringsStore,
	sharedStringsStore,
	en
} from './components/strings.js';
export type { KernBundle, KernStrings, KernStringsInput, StringsStore } from './components/strings.js';
export { de } from './components/strings-de.js';
export {
	setThemeTexts,
	resetThemeTexts,
	getThemeTexts,
	getThemeTextsLang,
	registerThemeTexts,
	setThemeTextsLocale,
	fillThemeText,
	createThemeTextsStore,
	sharedThemeTextsStore,
	themeTextsEn,
	THEME_TEXT_SETS
} from './components/theme-texts.js';
export type { ThemeTexts, ThemeTextSet, ThemeTextsBundle, ThemeTextsInput, ThemeTextsStore } from './components/theme-texts.js';
export { deThemeTexts } from './components/theme-texts-de.js';
export { themeTexts, themeTextsLang } from './components/theme-texts.svelte.js';
export { toast, toasts, dismissToast, createToastQueue, sharedToastQueue, TOAST_DURATIONS, TOAST_MAX } from './components/toast.svelte.js';
export type { ToastItem, ToastInput, ToastTone, ToastCloseReason, ToastQueue } from './components/toast.svelte.js';
export type { SelectOption } from './components/Select.svelte';
export type { RadioOption } from './components/RadioGroup.svelte';
export type { TabItem } from './components/Tabs.svelte';
export type { TabLinkItem } from './components/TabLinks.svelte';
export type { AccordionEntry } from './components/Accordion.svelte';
export type { MenuEntry } from './components/DropdownMenu.svelte';
export type { Column } from './components/Table.svelte';
export type { BreadcrumbItem } from './components/Breadcrumb.svelte';
export type { NavbarItem, NavbarActionsContext } from './components/Navbar.svelte';
export type { PaginationSlot } from './components/Pagination.svelte';
export type { PopoverPlacement } from './components/Popover.svelte';
export type { ComboboxOption } from './components/Combobox.svelte';
export type { Command } from './components/CommandPalette.svelte';
export type { TreeNode, TreeItemState } from './components/TreeView.svelte';
export type { TerminalLine } from './components/Terminal.svelte';
export type { PinInputType } from './components/PinInput.svelte';
export type { SegmentOption } from './components/SegmentedControl.svelte';
export type { StepItem, StepState } from './components/Stepper.svelte';
export type { ToggleOption } from './components/ToggleGroup.svelte';
export type { ColorSwatch } from './components/ColorPicker.svelte';
export type { Hsv, Rgba } from './components/color.js';
export type { DataColumn, DataRowKey, DataSortDir } from './components/DataTable.svelte';
export type { HeatmapDatum } from './components/Heatmap.svelte';
export type { HistoryItem, HistoryStatus } from './components/HistoryBar.svelte';
export type { TimelineItem, TimelineStatus } from './components/Timeline.svelte';
export type { SortableItem } from './components/SortableList.svelte';
export type { SelectGridItem } from './components/SelectGrid.svelte';
export { moveItem } from './components/reorder.js';
export {
	SELECTION_CORNERS,
	SELECTION_MAX_SIDE,
	centredRatioRect,
	clampRect,
	dragCorner,
	isSelectionRect,
	moveRect,
	setSide,
	stepSide,
	wholeRect
} from './components/selection.js';
export type { SelectionCorner, SelectionRatio, SelectionRect } from './components/selection.js';
export type { ItemKey } from './components/reorder.js';
export { themeScript, createThemeScript, scriptHash, themeScriptHash, themePair, isDarkTheme } from './components/theme.js';
export type { ThemeOption, ThemeScriptOptions } from './components/theme.js';
export {
	accentTokens,
	accentCss,
	installAccent,
	removeAccent,
	applyAccent,
	clearAccent,
	createAccentScript,
	accentGround,
	ACCENT_GROUNDS,
	ACCENT_BASE_GROUND,
	ACCENT_TOKENS
} from './components/accent.js';
export type {
	AccentAdjustment,
	AccentCheck,
	AccentCssOk,
	AccentCssOptions,
	AccentCssResult,
	AccentError,
	AccentErrorCode,
	AccentFailure,
	AccentGround,
	AccentOk,
	AccentOptions,
	AccentResult,
	AccentRole,
	AccentScheme,
	AccentScriptOptions,
	AccentSurfacesInput,
	ApplyAccentOptions,
	InstallAccentOptions,
	RemoveAccentOptions
} from './components/accent.js';
export type { ResizablePanel } from './components/Resizable.svelte';
export type { CopyStatus } from './components/CopyButton.svelte';
export type { DownloadContent, DownloadStatus } from './components/DownloadButton.svelte';
export { REVOKE_DELAY_MS, sanitizeFileName, saveBlob, saveText, textMimeType } from './components/download.js';
export type { DownloadError, DownloadErrorCode, DownloadFailure, DownloadOk, DownloadResult, SaveOptions } from './components/download.js';
export { matchesAccept, splitFiles } from './components/accept.js';
export type { SplitFiles } from './components/accept.js';
export type { FieldControlProps } from './components/Field.svelte';
export type { KbdKey } from './components/Kbd.svelte';
export type { TimeInput } from './components/RelativeTime.svelte';
export type { DotStatus } from './components/StatusDot.svelte';
export { default as Mascot } from './components/Mascot.svelte';
export type { MascotArt, MascotMotion } from './components/Mascot.svelte';
/* eslint-disable @typescript-eslint/no-deprecated -- the old stuffcloud names are re-exported on purpose until 1.0 (#85) */
export {
	MASCOT_ALIASES,
	MASCOT_NAMES,
	MASCOT_SOURCES,
	CODE_ART,
	STUFFCLOUD_ART,
	BOB_PERIOD_MS,
	BOB_OFFSET_PX,
	COMPACT_MAX_WIDTH_PX,
	isMascotName,
	isMascotAlias,
	resolveMascotName,
	isCodeArt,
	isStuffcloudArt,
	artPath,
	artUrl,
	normaliseScale,
	integerScale,
	mascotSize
} from './components/mascots.js';
export type { CodeArt, MascotAlias, MascotName, MascotRole, MascotSource, PixelGrid, StuffcloudArt } from './components/mascots.js';
/* eslint-enable @typescript-eslint/no-deprecated */
export { default as Icon } from './components/Icon.svelte';
// The signs themselves: `import { iconSearch } from '@mozra-the-great/kern/icons'` (src/lib/icons/index.ts).
export type { IconArt, IconPart } from './icons/types.js';
export type { IconGroup, IconName } from './icons/names.js';
export { default as Sticker } from './components/Sticker.svelte';
export {
	STICKER_NAMES,
	STICKER_CATEGORIES,
	STICKER_CATEGORY,
	STICKERS_BY_CATEGORY,
	isStickerName,
	isStickerCategory,
	stickersOfCategory,
	stickerPath,
	stickerGrid,
	stickerUrl
} from './components/stickers.js';
export type { StickerCategory, StickerName } from './components/stickers.js';
export { ART_STYLES } from './components/art-styles.js';
export type { ArtStyle } from './components/art-styles.js';
export { TOOL_AREAS, toolIconPath, areaIconPath } from './components/tool-icons.js';
export type { ToolArea } from './components/tool-icons.js';
export { default as SeasonDecor } from './components/SeasonDecor.svelte';
export {
	SEASON_SETS,
	SEASON_KINDS,
	SEASON_PRIORITY,
	SEASON_ART,
	MASCOT_HEADS,
	addDays,
	weekday,
	compareDates,
	isCalendarDate,
	calendarDate,
	toCalendarDate,
	easterSunday,
	carnival,
	adventSunday,
	adventCandles,
	harvestSunday,
	seasonWindows,
	seasonSetsOn,
	seasonOn,
	isSeasonSet,
	isSeasonChoice,
	resolveSeason,
	seasonArtOf,
	accessoryBox,
	seasonFileStem,
	seasonVectorArt,
	seasonBadgePath
} from './components/seasons.js';
export type {
	AccessoryBox,
	CalendarDate,
	SeasonAccessory,
	SeasonArt,
	SeasonChoice,
	SeasonCorner,
	SeasonDay,
	SeasonKind,
	SeasonParticles,
	SeasonSet,
	SeasonStrip,
	SeasonVectorArt,
	SeasonWindow
} from './components/seasons.js';
export {
	setSeason,
	resetSeason,
	getSeason,
	setSeasonDecorations,
	seasonArtUrl,
	createSeasonStore,
	sharedSeasonStore
} from './components/season.js';
export type { SeasonArtSource, SeasonBadgeSource, SeasonOptions, SeasonState, SeasonStore } from './components/season.js';
export { season } from './components/season.svelte.js';
