<script lang="ts">
	import { strings } from './strings.svelte.js';
	import { tick, untrack } from 'svelte';
	import Field from './Field.svelte';
	import Button from './Button.svelte';
	import { matchesAccept } from './accept.js';
	import { joinIds } from './data-utils.js';
	import {
		collect,
		droppedItems,
		entryOf,
		pathOf,
		readFolders,
		shownName,
		type DroppedItem,
		type FileDropEntry,
		type FileDropReadError
	} from './folder-files.js';
	import { flushNow, typedTextHost, watchForm, type FormPart } from './typed-text.svelte.js';

	interface Props {
		label?: string | undefined;
		hint?: string | undefined;
		/** Error text from outside, e.g. a failed upload. Rejected files add their own message. */
		error?: string | undefined;
		/** Announce the `error` prop as `role="alert"` (the default); turn off when the page announces it itself. Messages for refused files are never announced. */
		announce?: boolean | undefined;
		/** Same syntax as `<input accept>`: `.pdf`, `image/*`, `image/png`. Also enforced for dropped files. */
		accept?: string | undefined;
		multiple?: boolean | undefined;
		/**
		 * Takes whole folders as well (implies `multiple`): a drop walks through them, and a second button opens the folder
		 * dialog where the browser has one. `accept` and `maxSize` apply to each file in them. Hidden files (`.DS_Store`)
		 * are included. While a dropped folder is read, nothing else is taken and the form (`field` mode) cannot be submitted.
		 */
		folders?: boolean | undefined;
		/** Largest allowed file in bytes. */
		maxSize?: number | undefined;
		/**
		 * `field` (default): a form field that keeps the chosen files in a list (remove buttons, `files`,
		 * form value) and adds new ones to it. `dispatch`: hands every pick or drop to `onfiles` and
		 * forgets it (no list, `files` stays empty, no form value, the same file can be picked again),
		 * for tools that process files at once.
		 */
		mode?: 'field' | 'dispatch' | undefined;
		/** The chosen files (`field` mode). */
		files?: File[] | undefined;
		/** `field`: the full list of chosen files after every change. `dispatch`: the files of this pick or drop. */
		onfiles?: ((files: File[]) => void) | undefined;
		/**
		 * With `folders`: the same files as `onfiles`, each with its path in the chosen folder. Called right after `onfiles`;
		 * use one of the two. The paths come from the user's disk: a server must not use them as file paths unchecked.
		 */
		onentries?: ((entries: FileDropEntry[]) => void) | undefined;
		/** With `folders`: the files and folders of a drop that could not be read. Called before `onreject` and `onfiles`; the rest is taken. */
		onreaderror?: ((errors: FileDropReadError[]) => void) | undefined;
		/**
		 * Called with the refused files of a pick or drop: type not in `accept`, larger than `maxSize`, or
		 * more than one without `multiple` (all but the first).
		 */
		onreject?: ((files: File[]) => void) | undefined;
		/**
		 * Show and announce a message for refused files (`typeError`, `sizeError`, `countError`) and unreadable ones
		 * (`unreadableError`). Turn off when the host reports them itself from `onreject` and `onreaderror`.
		 */
		rejectMessages?: boolean | undefined;
		/** Form field name; the files are submitted with the form (`field` mode). */
		name?: string | undefined;
		disabled?: boolean | undefined;
		required?: boolean | undefined;
		id?: string | undefined;
		/** Text in the drop zone. */
		dropLabel?: string | undefined;
		/**
		 * Label of a separate button that opens the file picker. Without it the whole zone is the button;
		 * with it the zone is a group (named by `label` and the drop text) that holds this button.
		 */
		buttonLabel?: string | undefined;
		/** Prefix of the remove buttons' accessible names: "Remove report.pdf". */
		removeLabel?: string | undefined;
		/** Accessible name of the list of chosen files. */
		listLabel?: string | undefined;
		/** Message for a file that is too large. `{name}` and `{max}` are replaced. */
		sizeError?: string | undefined;
		/** Message for a file of a type that is not accepted. `{name}` is replaced. */
		typeError?: string | undefined;
		/** Message when several files were offered but only one is allowed. */
		countError?: string | undefined;
		/** Announced after a change. `{count}` is replaced. */
		statusLabel?: string | undefined;
		/** With `folders`: label of the button that opens the folder dialog. */
		folderLabel?: string | undefined;
		/** With `folders`: shown in the zone and announced while a dropped folder is read. */
		readingLabel?: string | undefined;
		/** With `folders`: label of the button that stops reading a dropped folder. */
		cancelLabel?: string | undefined;
		/** With `folders`: announced after that button was used. */
		cancelledLabel?: string | undefined;
		/** With `folders`: why the form cannot be submitted while a folder is read. */
		pendingError?: string | undefined;
		/** With `folders`: message for a file or folder that cannot be read. `{name}` is replaced by its path. */
		unreadableError?: string | undefined;
		/** With `folders`: the path in `onreaderror` and its message for a dropped item without a name. */
		unnamedLabel?: string | undefined;
		/** With `folders`: ends the message when more files have a problem than it names. `{count}` is replaced. */
		moreErrors?: string | undefined;
		class?: string | undefined;
	}
	let {
		label,
		hint,
		error,
		announce,
		accept,
		multiple: multipleProp = false,
		folders = false,
		maxSize,
		mode = 'field',
		files = $bindable(),
		onfiles,
		onentries,
		onreaderror,
		onreject,
		rejectMessages = true,
		name,
		disabled = false,
		required = false,
		id,
		dropLabel,
		buttonLabel,
		removeLabel: removeLabelProp,
		listLabel: listLabelProp,
		sizeError: sizeErrorProp,
		typeError: typeErrorProp,
		countError: countErrorProp,
		statusLabel: statusLabelProp,
		folderLabel: folderLabelProp,
		readingLabel: readingLabelProp,
		cancelLabel: cancelLabelProp,
		cancelledLabel: cancelledLabelProp,
		pendingError: pendingErrorProp,
		unreadableError: unreadableErrorProp,
		unnamedLabel: unnamedLabelProp,
		moreErrors: moreErrorsProp,
		class: cls = ''
	}: Props = $props();
	const removeLabel = $derived(removeLabelProp ?? strings().fileDrop.removeLabel);
	const listLabel = $derived(listLabelProp ?? strings().fileDrop.listLabel);
	const sizeError = $derived(sizeErrorProp ?? strings().fileDrop.sizeError);
	const typeError = $derived(typeErrorProp ?? strings().fileDrop.typeError);
	const countError = $derived(countErrorProp ?? strings().fileDrop.countError);
	const statusLabel = $derived(statusLabelProp ?? strings().fileDrop.statusLabel);
	const folderLabel = $derived(folderLabelProp ?? strings().fileDrop.folderLabel);
	const readingLabel = $derived(readingLabelProp ?? strings().fileDrop.readingLabel);
	const cancelLabel = $derived(cancelLabelProp ?? strings().fileDrop.cancelLabel);
	const cancelledLabel = $derived(cancelledLabelProp ?? strings().fileDrop.cancelledLabel);
	const pendingError = $derived(pendingErrorProp ?? strings().fileDrop.pendingError);
	const unreadableError = $derived(unreadableErrorProp ?? strings().fileDrop.unreadableError);
	const unnamedLabel = $derived(unnamedLabelProp ?? strings().fileDrop.unnamedLabel);
	const moreErrors = $derived(moreErrorsProp ?? strings().fileDrop.moreErrors);
	const multiple = $derived(multipleProp || folders);
	const uid = $props.id();
	const zoneId = $derived(id ?? `${uid}-zone`);
	const promptId = `${uid}-prompt`;
	const labelId = `${uid}-label`;
	const dispatch = $derived(mode === 'dispatch');
	// `files` has no fallback, so binding `undefined` behaves like leaving the prop out.
	const fileList = $derived(dispatch ? [] : (files ?? []));
	const prompt = $derived(
		dropLabel ??
			(buttonLabel
				? folders
					? strings().fileDrop.dropFolders
					: multiple
						? strings().fileDrop.dropMany
						: strings().fileDrop.dropOne
				: folders
					? strings().fileDrop.dropFoldersOrChoose
					: multiple
						? strings().fileDrop.dropManyOrChoose
						: strings().fileDrop.dropOneOrChoose)
	);

	let input: HTMLInputElement | undefined = $state();
	let folderInput: HTMLInputElement | undefined = $state();
	/** The browser has a folder dialog. Known after mounting only, so the server and the first render agree. */
	let folderDialog = $state(false);
	let wrap: HTMLDivElement | undefined = $state();
	let listEl: HTMLUListElement | undefined = $state();
	let dragging = $state(false);
	let dragDepth = 0;
	let problems = $state<string[]>([]);
	let status = $state('');
	const shownError = $derived(error || problems.join(' ') || undefined);

	const fill = (tpl: string, vars: Record<string, string>): string => tpl.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m);

	function formatSize(bytes: number): string {
		const units = ['B', 'KB', 'MB', 'GB'];
		let v = bytes;
		let u = 0;
		while (v >= 1024 && u < units.length - 1) {
			v /= 1024;
			u++;
		}
		return `${u === 0 || v >= 10 ? Math.round(v) : v.toFixed(1)} ${units[u]}`;
	}

	/** The browser has the last word: a <fieldset disabled> around the component does not reach `disabled`. */
	const isDisabled = (): boolean => disabled || (folders && !!input?.matches(':disabled'));

	/** A dropped folder is being read. */
	let reading = $state(false);
	let stopReading: (() => void) | undefined;
	/** What was chosen is checked and refused files are reported; the list does not have the accepted ones yet. */
	let adding = $state(false);
	/** Counts what ends a drop early: `reset()`, disabling, unmounting. Callbacks of an older drop are not called any more. */
	let ended = 0;
	/** The list is incomplete until then, so the form must not be submitted with it. */
	const problem = $derived((reading || adding) && !dispatch ? { flag: 'badInput' as const, message: pendingError } : undefined);
	const part: FormPart = {
		get problem() {
			return problem;
		},
		commit: () => false,
		discard() {
			cancelReading();
			return '';
		},
		holds() {
			if (!problem) return false;
			problems = [pendingError];
			status = pendingError;
			return true;
		}
	};
	const host = typedTextHost();
	if (host) host.field = part;
	let form: ReturnType<typeof watchForm> | undefined;
	/** Tells the form at once: it may be submitted before Svelte flushes. */
	function markProblem() {
		if (host) host.changed();
		else {
			form?.update();
			input?.setCustomValidity(problem?.message ?? '');
		}
	}
	$effect(() => {
		folderDialog = 'webkitdirectory' in HTMLInputElement.prototype;
	});
	$effect(() => {
		const el = input;
		// An element resets its files itself.
		if (host || !el) return;
		return untrack(() => {
			const watched = (form = watchForm(
				el,
				() => el.form,
				() => part,
				flushNow,
				// The browser empties the native input: the list must not show files that are not sent any more.
				reset
			));
			return () => watched.destroy();
		});
	});
	$effect(() => {
		if (!folders || host) return;
		input?.setCustomValidity(problem?.message ?? '');
	});
	// A fieldset around the component is disabled during the walk; inside an element `disabled` says so.
	$effect(() => {
		if (!reading || !input) return;
		const observer = new MutationObserver(() => {
			if (isDisabled()) cancelReading();
		});
		observer.observe(input.getRootNode(), { subtree: true, attributes: true, attributeFilter: ['disabled'] });
		return () => observer.disconnect();
	});
	$effect(() => () => {
		ended++;
		stopReading?.();
		reading = false;
	});

	/** Reads the dropped folders; nothing else is taken meanwhile. */
	function readDrop(items: readonly DroppedItem[]) {
		problems = [];
		reading = true;
		status = readingLabel;
		markProblem();
		stopReading = readFolders(items, (entries, errors) => {
			// Disabled by a fieldset in this very task.
			if (isDisabled()) {
				cancelReading();
				return;
			}
			problems = [];
			if (entries.length || errors.length) {
				// Ends the reading itself, once the list is complete.
				add(
					entries.map((e) => e.file),
					errors
				);
				return;
			}
			// Empty folders only.
			endReading();
			status = fill(statusLabel, { count: String(fileList.length) });
		});
	}
	/** The form may be submitted again. The cancel button goes away: the focus must not get lost with it. */
	function endReading() {
		const button = wrap?.querySelector('[data-cancel]');
		if (button && (button.getRootNode() as Document | ShadowRoot).activeElement === button) pickControl()?.focus();
		reading = false;
		adding = false;
		markProblem();
	}
	function cancelReading(message = '') {
		ended++;
		if (!reading) return;
		stopReading?.();
		problems = [];
		status = message;
		endReading();
	}

	const sameFile = (a: File, b: File): boolean => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

	/** The control that opens the picker: the zone, or the separate button. */
	const pickControl = (): HTMLButtonElement | null => wrap?.querySelector<HTMLButtonElement>('[data-pick]') ?? null;

	/** What the native input holds; undefined when it is not known. */
	let mirrored: { input: HTMLInputElement; files: File[] } | undefined;
	/**
	 * Mirrors `files` into the native input so the form submits them. That is slow for thousands of files (Chromium needs
	 * quadratic time for `DataTransfer.items.add()`), so not without need: a custom element submits its files itself, and
	 * its input is only emptied, so the same file can be picked again.
	 */
	function syncInput() {
		if (!input) return;
		if (host) {
			if (input.files?.length) input.value = '';
			return;
		}
		if (typeof DataTransfer === 'undefined') return;
		const list = [...fileList];
		if (
			mirrored?.input === input &&
			input.files?.length === list.length &&
			mirrored.files.length === list.length &&
			mirrored.files.every((f, i) => f === list[i])
		)
			return;
		const dt = new DataTransfer();
		for (const f of list) dt.items.add(f);
		input.files = dt.files;
		mirrored = { input, files: list };
	}
	$effect(() => {
		void fileList;
		void input;
		syncInput();
	});

	/** With `folders` a handler that throws must not cost the user the other files of the folder. */
	function call(handler: () => void) {
		if (!folders) {
			handler();
			return;
		}
		try {
			handler();
		} catch (error) {
			reportError(error);
		}
	}

	/** `onfiles`, then `onentries`: an app uses one of them. */
	function report(list: File[]) {
		const drop = ended;
		call(() => onfiles?.(list));
		if (folders && drop === ended) call(() => onentries?.(list.map(entryOf)));
	}

	function commit(next: File[]) {
		files = next;
		// Before the handlers: they may read or submit the form, and the browser validates it before Svelte flushes.
		syncInput();
		if (folders) endReading();
		report(next);
	}

	/** Files that differ in their folder only are different files. */
	function newFiles(list: File[]): File[] {
		if (!folders) return list.filter((f) => !fileList.some((g) => sameFile(f, g)));
		const key = (f: File): string => JSON.stringify([pathOf(f), f.size, f.lastModified]);
		const known = new Set(fileList.map(key));
		return list.filter((f) => !known.has(key(f)));
	}

	/** A folder can hold any number of files with a problem: the first ones are named, the rest is counted. */
	const MAX_MESSAGES = 3;
	function shorten(msgs: string[]): string[] {
		if (!folders || msgs.length <= MAX_MESSAGES) return msgs;
		return [...msgs.slice(0, MAX_MESSAGES), fill(moreErrors, { count: String(msgs.length - MAX_MESSAGES) })];
	}

	/** The path or name as it is shown. */
	const shownNameOf = (f: File): string => shownName(folders ? pathOf(f) : f.name);

	/** Looks at name, type and size only; the content of a file is never read. */
	function add(list: File[], unread: FileDropReadError[] = []) {
		if (disabled || (list.length === 0 && unread.length === 0)) return;
		const drop = ended;
		/** `reset()`, or disabled: by a handler, or by the page while the folder was read. */
		const isOver = (): boolean => folders && (drop !== ended || isDisabled());
		const msgs = unread.map((e) => fill(unreadableError, { name: shownName(e.path) }));
		const refused: File[] = [];
		let ok: File[] = [];
		for (const f of list) {
			if (!matchesAccept(f, accept)) {
				refused.push(f);
				msgs.push(fill(typeError, { name: shownNameOf(f) }));
			} else if (maxSize !== undefined && f.size > maxSize) {
				refused.push(f);
				msgs.push(fill(sizeError, { name: shownNameOf(f), max: formatSize(maxSize) }));
			} else ok.push(f);
		}
		if (!multiple && ok.length > 1) {
			refused.push(...ok.slice(1));
			msgs.push(countError);
			ok = ok.slice(0, 1);
		}
		// Without rejectMessages the host reports refused files (from onreject).
		const own = rejectMessages ? shorten(msgs) : [];
		problems = own;
		// Like stuffcloud's dropzone: the refused files are reported first, then the accepted ones.
		if (folders && !adding) {
			adding = true;
			markProblem();
		}
		if (unread.length) call(() => onreaderror?.(unread));
		if (refused.length && !isOver()) call(() => onreject?.(refused));
		if (isOver()) {
			cancelReading();
			endReading();
			return;
		}
		// A submit that was held back in a handler has put its own message there.
		if (folders) problems = own;
		if (ok.length === 0) {
			if (folders) endReading();
			status = own.join(' ');
		} else if (dispatch) {
			if (folders) endReading();
			status = [fill(statusLabel, { count: String(ok.length) }), ...own].join(' ');
			report(ok);
		} else {
			const next = multiple ? [...fileList, ...newFiles(ok)] : ok;
			const count = fill(statusLabel, { count: String(next.length) });
			status = folders ? [count, ...own].join(' ') : own.length ? own.join(' ') : count;
			commit(next);
		}
	}

	/** Not `disabled` while a folder is read: the button would lose the focus. */
	const pick = (el: HTMLInputElement | undefined) => {
		if (!reading) el?.click();
	};

	function onpick() {
		// The dialog may have been open when a folder was dropped.
		if (!reading) add(Array.from(input?.files ?? []));
		mirrored = undefined;
		// Cancelling the picker clears the native input in some browsers. In dispatch mode this empties
		// it, so picking the same file again fires again.
		syncInput();
	}

	function onpickfolder() {
		const list = Array.from(folderInput?.files ?? []);
		// Emptied, so the same folder can be picked again.
		if (folderInput) folderInput.value = '';
		if (!reading) add(list);
	}

	/**
	 * Clears the chosen files, the messages and the native input, e.g. after the files were uploaded, and stops reading a
	 * dropped folder. Does not call `onfiles`: that reports user input only.
	 */
	export function reset(): void {
		cancelReading();
		mirrored = undefined;
		files = [];
		problems = [];
		status = '';
		dragDepth = 0;
		dragging = false;
		if (input) input.value = '';
	}

	async function remove(i: number) {
		problems = [];
		const next = fileList.filter((_, j) => j !== i);
		status = fill(statusLabel, { count: String(next.length) });
		commit(next);
		await tick();
		const buttons = listEl?.querySelectorAll<HTMLButtonElement>('button.rm');
		(buttons && buttons.length ? buttons[Math.min(i, buttons.length - 1)] : pickControl())?.focus();
	}

	$effect.pre(() => {
		if (disabled) dragging = false;
		if (disabled || !folders) untrack(() => cancelReading());
	});
	const takesDrop = (): boolean => !reading && !isDisabled();
	function dragenter(e: DragEvent) {
		e.preventDefault();
		dragDepth++;
		if (takesDrop()) dragging = true;
	}
	function dragover(e: DragEvent) {
		e.preventDefault();
		if (e.dataTransfer) e.dataTransfer.dropEffect = takesDrop() ? 'copy' : 'none';
		if (takesDrop()) dragging = true;
	}
	function dragleave() {
		dragDepth = Math.max(0, dragDepth - 1);
		if (dragDepth === 0) dragging = false;
	}
	function drop(e: DragEvent) {
		e.preventDefault();
		dragDepth = 0;
		dragging = false;
		if (!folders) add(Array.from(e.dataTransfer?.files ?? []));
		else if (e.dataTransfer && takesDrop()) {
			const items = droppedItems(e.dataTransfer, unnamedLabel);
			if (items.some((item) => item.entry)) {
				readDrop(items);
				return;
			}
			const [entries, errors] = collect(items);
			add(
				entries.map((entry) => entry.file),
				errors
			);
		}
	}
</script>

<Field
	{label}
	{hint}
	error={shownError}
	announce={announce !== false && !!error}
	{required}
	for={buttonLabel ? undefined : zoneId}
	labelId={(buttonLabel || folders) && label ? labelId : undefined}
	class={cls}
>
	{#snippet children({ describedby, invalid })}
		<div class="k-filedrop" data-mode={mode} bind:this={wrap}>
			{#if buttonLabel}
				<div
					class="drop zone split"
					class:dragging
					class:invalid
					class:disabled
					class:reading
					role="group"
					aria-busy={reading || undefined}
					aria-labelledby={joinIds(label ? labelId : undefined, promptId)}
					ondragenter={dragenter}
					ondragover={dragover}
					ondragleave={dragleave}
					ondrop={drop}
				>
					<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
						<path d="M12 16V4M7 9l5-5 5 5M4 15v4h16v-4" fill="none" stroke="currentColor" stroke-width="2" />
					</svg>
					<span class="prompt" id={promptId}>{reading ? readingLabel : prompt}</span>
					{#if folders}
						<div class="actions">
							{@render pickButton(describedby)}
							{@render folderButtons(describedby)}
						</div>
					{:else}
						{@render pickButton(describedby)}
					{/if}
					{@render native()}
				</div>
			{:else}
				<div class="drop" role="presentation" ondragenter={dragenter} ondragover={dragover} ondragleave={dragleave} ondrop={drop}>
					<button
						type="button"
						id={zoneId}
						class="zone"
						class:dragging
						class:invalid
						class:reading
						data-pick=""
						{disabled}
						aria-busy={reading || undefined}
						aria-disabled={reading || undefined}
						aria-describedby={joinIds(label ? promptId : undefined, describedby)}
						onclick={() => pick(input)}
					>
						<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
							<path d="M12 16V4M7 9l5-5 5 5M4 15v4h16v-4" fill="none" stroke="currentColor" stroke-width="2" />
						</svg>
						<span class="prompt" id={promptId}>{reading ? readingLabel : prompt}</span>
					</button>
					{@render native()}
				</div>
				{#if folders && (folderDialog || reading)}
					<div class="actions">{@render folderButtons(joinIds(label ? labelId : undefined, describedby))}</div>
				{/if}
			{/if}
			{#if fileList.length}
				<ul class="files" aria-label={listLabel} bind:this={listEl}>
					{#each fileList as f, i (i)}
						{@const shown = shownNameOf(f)}
						<li>
							<span class="fname">{shown}</span>
							<span class="fsize">{formatSize(f.size)}</span>
							<button type="button" class="rm" {disabled} aria-label="{removeLabel} {shown}" onclick={() => remove(i)}>
								<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2" /></svg>
							</button>
						</li>
					{/each}
				</ul>
			{/if}
			<div class="sr" role="status">{status}</div>
		</div>
	{/snippet}
</Field>

{#snippet pickButton(describedby: string | undefined)}
	<Button
		id={zoneId}
		variant="secondary"
		size="sm"
		data-pick=""
		{disabled}
		aria-disabled={reading || undefined}
		aria-describedby={describedby}
		onclick={() => pick(input)}
	>
		{buttonLabel}
	</Button>
{/snippet}

{#snippet folderButtons(describedby: string | undefined)}
	{#if folderDialog}{@render folderButton(describedby)}{/if}
	{#if reading}
		<Button variant="secondary" size="sm" data-cancel="" aria-describedby={describedby} onclick={() => cancelReading(cancelledLabel)}>
			{cancelLabel}
		</Button>
	{/if}
{/snippet}

{#snippet folderButton(describedby: string | undefined)}
	<Button
		variant="secondary"
		size="sm"
		data-pick-folder=""
		{disabled}
		aria-disabled={reading || undefined}
		aria-describedby={describedby}
		onclick={() => pick(folderInput)}
	>
		{folderLabel}
	</Button>
	<!-- No `accept`: refused files are reported, not hidden. No `name`: the files are submitted through the first input. -->
	<input
		bind:this={folderInput}
		type="file"
		class="native"
		webkitdirectory
		multiple
		{disabled}
		tabindex="-1"
		aria-hidden="true"
		onchange={onpickfolder}
	/>
{/snippet}

{#snippet native()}
	<input
		bind:this={input}
		type="file"
		class="native"
		{accept}
		{multiple}
		name={dispatch ? undefined : name}
		{disabled}
		required={!dispatch && required}
		tabindex="-1"
		aria-hidden="true"
		onchange={onpick}
	/>
{/snippet}

<style>
	.k-filedrop {
		position: relative;
		display: grid;
		gap: var(--k-space-3);
		min-width: 0;
	}
	.drop {
		position: relative;
	}
	.zone {
		display: grid;
		justify-items: center;
		align-content: center;
		gap: var(--k-space-2);
		width: 100%;
		box-sizing: border-box;
		min-height: 140px;
		padding: var(--k-filedrop-pad);
		border: var(--k-border-w) dashed var(--k-line-dashed);
		border-radius: var(--k-radius-card);
		background: var(--k-filedrop-bg);
		color: var(--k-fg);
		font: inherit;
		text-align: center;
		cursor: pointer;
		transition:
			background-color var(--k-dur) var(--k-ease),
			border-color var(--k-dur) var(--k-ease),
			box-shadow var(--k-dur) var(--k-ease);
	}
	button.zone > * {
		pointer-events: none;
	}
	button.zone:hover:not(:disabled) {
		border-color: var(--k-fg);
	}
	.zone:focus-visible {
		outline: var(--k-focus-w) solid var(--k-focus);
		outline-offset: var(--k-focus-offset);
	}
	.zone:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}
	.zone.invalid {
		border-color: var(--k-danger);
	}
	/* dragging: solid line and inset ring on top of the colour change */
	.zone.dragging {
		border-style: solid;
		border-color: var(--k-accent-mark);
		background: var(--k-surface-selected);
		box-shadow: inset 0 0 0 var(--k-filedrop-drag-ring) var(--k-accent-mark);
	}
	/* Separate picker button: the zone is a group with the drop text and the button. */
	.split {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--k-filedrop-split-gap);
		min-height: 0;
		text-align: start;
		cursor: default;
	}
	.split .icon {
		flex: none;
	}
	.split .prompt {
		flex: 1 1 var(--k-filedrop-prompt-basis);
	}
	.split.disabled {
		opacity: 0.55;
	}
	.zone.reading {
		cursor: progress;
	}
	.actions {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		gap: var(--k-space-2);
		min-width: 0;
	}
	.icon {
		display: var(--k-filedrop-icon);
		width: 28px;
		height: 28px;
		color: var(--k-fg-hint);
		transition: transform var(--k-dur) var(--k-ease);
	}
	.dragging .icon {
		transform: translateY(-4px);
		color: var(--k-accent-text);
	}
	.prompt {
		font-family: var(--k-filedrop-prompt-font);
		font-size: var(--k-filedrop-prompt-size);
		font-weight: var(--k-filedrop-prompt-weight);
		text-transform: var(--k-filedrop-prompt-transform);
		letter-spacing: var(--k-filedrop-prompt-tracking);
		overflow-wrap: anywhere;
	}
	/* The real input is invisible and stays under the zone, so native validation bubbles point at it. */
	.native {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		opacity: 0;
		pointer-events: none;
	}

	.files {
		display: grid;
		gap: var(--k-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.files li {
		display: flex;
		align-items: center;
		gap: var(--k-space-3);
		min-width: 0;
		padding: var(--k-space-1) var(--k-space-1) var(--k-space-1) var(--k-space-3);
		border: var(--k-border-w) solid var(--k-line);
		border-radius: var(--k-radius-field);
		background: var(--k-bg-raised);
	}
	.fname {
		flex: 1;
		min-width: 0;
		overflow-wrap: anywhere;
		font-size: var(--k-text-sm);
	}
	.fsize {
		flex: none;
		font-family: var(--k-font-mono);
		font-size: var(--k-text-xs);
		color: var(--k-fg-muted);
	}
	.rm {
		display: grid;
		place-items: center;
		flex: none;
		width: 40px;
		height: 40px;
		padding: 0;
		border: var(--k-border-w) solid transparent;
		border-radius: var(--k-radius-control);
		background: transparent;
		color: var(--k-fg);
		cursor: pointer;
	}
	.rm svg {
		width: 16px;
		height: 16px;
	}
	.rm:hover:not(:disabled) {
		background: var(--k-bg-sunken);
	}
	.rm:focus-visible {
		outline: var(--k-focus-w) solid var(--k-focus);
		outline-offset: var(--k-focus-offset);
	}
	.rm:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
		border: 0;
	}
	@media (forced-colors: active) {
		.zone {
			border-color: CanvasText;
		}
		/* Dragging: a solid, heavier Highlight edge (the tint and the inset ring are dropped). */
		.zone.dragging {
			border-width: 3px;
			border-color: Highlight;
		}
		.zone.invalid {
			border-style: double;
			border-width: 3px;
		}
		.zone:disabled,
		.split.disabled {
			opacity: 1;
			border-color: GrayText;
			color: GrayText;
		}
		.icon,
		.dragging .icon {
			color: CanvasText;
		}
		.zone:disabled .icon,
		.split.disabled .icon {
			color: GrayText;
		}
		.rm {
			border-color: ButtonText;
			color: ButtonText;
		}
		.rm:disabled {
			opacity: 1;
			border-color: GrayText;
			color: GrayText;
		}
	}
</style>
