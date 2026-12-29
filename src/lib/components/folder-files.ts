/*
 * The files of dropped folders, with their paths (#273). Used by FileDrop. A dropped folder has no content in
 * `dataTransfer.files`; its files are only reachable through the entries of `dataTransfer.items`, which the browser hands
 * out while the drop event is handled. Names and paths are looked at, the content of a file never is.
 */

/** A file and where it lay in the chosen folder. */
export interface FileDropEntry {
	readonly file: File;
	/**
	 * Relative path with `/` and without a leading slash, starting with the name of the chosen folder (`site/css/main.css`);
	 * the name of a file that was chosen on its own. It comes from the disk of the user: show it as text, and never use it
	 * as a path on a server unchecked.
	 */
	readonly path: string;
}

/** A file or folder the browser could not read. */
export interface FileDropReadError {
	/** Path of the file or folder, like `FileDropEntry.path`. */
	readonly path: string;
	readonly error: Error;
}

/** One dropped file or folder, and what reading it brought. */
export interface DroppedItem {
	readonly path: string;
	/** Still to be read. */
	readonly entry?: FileSystemEntry;
	file?: File;
	error?: Error;
	children?: readonly DroppedItem[];
}

/** Reads that run at the same time: enough to be quick, few enough for a folder with thousands of files. */
export const PARALLEL_READS = 16;

/** Paths of files that came out of a dropped folder; the browser does not note them on the `File`. */
const paths = new WeakMap<File, string>();

/** Path of a file: the one of its dropped folder, `webkitRelativePath` (folder dialog), or its name. */
export function pathOf(file: File): string {
	return paths.get(file) ?? (file.webkitRelativePath || file.name);
}

/**
 * A name for display. Control and direction characters become a replacement character: `photos` + U+202E + `gpj.exe` would
 * otherwise read `photosexe.jpg`, and turn around the rest of the sentence it stands in.
 */
export const shownName = (name: string): string => name.replace(/[\p{Cc}\p{Bidi_Control}]/gu, '\uFFFD');

export const entryOf = (file: File): FileDropEntry => ({ file, path: pathOf(file) });

/**
 * What was dropped. Only works while the `drop` event is handled. Without entries (old browsers) these are the plain files.
 * An item the browser gives no access to is an error; without a name it is called `unnamed`.
 */
export function droppedItems(
	data: Pick<DataTransfer, 'files'> & { readonly items?: DataTransfer['items'] | undefined },
	unnamed: string
): DroppedItem[] {
	const dropped: DroppedItem[] = [];
	const files = Array.from(data.files);
	const items = Array.from(data.items ?? []).filter((item) => item.kind === 'file');
	for (const [i, item] of items.entries()) {
		const entry = (item as { webkitGetAsEntry?: () => FileSystemEntry | null }).webkitGetAsEntry?.();
		const file = entry?.isDirectory ? null : item.getAsFile();
		if (file) dropped.push({ path: file.name, file });
		else if (entry) dropped.push({ path: entry.name, entry });
		else {
			// The two lists only match when they are equally long.
			const name = files.length === items.length ? files[i]?.name : undefined;
			dropped.push({ path: name || unnamed, error: new Error('The browser gives no access to this item.') });
		}
	}
	return files.length && dropped.every((item) => item.error) ? files.map((file) => ({ path: file.name, file })) : dropped;
}

/** The results in the order of the folders, whichever read ended first: a folder's content stands where the folder does. */
export function collect(items: readonly DroppedItem[]): [FileDropEntry[], FileDropReadError[]] {
	const entries: FileDropEntry[] = [];
	const errors: FileDropReadError[] = [];
	const rest = [...items].reverse();
	for (let item = rest.pop(); item; item = rest.pop()) {
		const { path, file, error, children = [] } = item;
		if (file) {
			paths.set(file, path);
			entries.push({ file, path });
		}
		if (error) errors.push({ path, error });
		for (let i = children.length - 1; i >= 0; i--) rest.push(children[i]);
	}
	return [entries, errors];
}

/** One entry that throws must not stop the others. */
function attempt(fail: (error: unknown) => void, read: () => void): void {
	try {
		read();
	} catch (error) {
		fail(error);
	}
}

/**
 * Walks through the dropped folders and calls `done` once, with every file and with what could not be read. Returns a
 * function that stops the walk; `done` is not called after it.
 */
export function readFolders(
	items: readonly DroppedItem[],
	done: (entries: FileDropEntry[], errors: FileDropReadError[]) => void
): () => void {
	let running = 0;
	let over = false;
	const waiting: DroppedItem[] = [];
	const enqueue = (list: readonly DroppedItem[]) => {
		for (let i = list.length - 1; i >= 0; i--) if (list[i]?.entry) waiting.push(list[i]);
	};

	function next(): void {
		while (!over && running < PARALLEL_READS) {
			const item = waiting.pop();
			if (!item) break;
			running++;
			read(item, item.entry as FileSystemEntry);
		}
		if (over || running > 0) return;
		over = true;
		done(...collect(items));
	}

	function read(item: DroppedItem, entry: FileSystemEntry): void {
		let settled = false;
		const settle = () => {
			if (settled || over) return;
			settled = true;
			// Also after an error: what the folder gave before it still counts.
			enqueue(item.children ?? []);
			running--;
			next();
		};
		const fail = (error: unknown) => {
			if (!settled) item.error = error instanceof Error ? error : new Error(String(error));
			settle();
		};
		if (entry.isDirectory) {
			readAll(item, entry as FileSystemDirectoryEntry, settle, fail);
			return;
		}
		attempt(fail, () => {
			(entry as FileSystemFileEntry).file((file) => {
				item.file = file;
				settle();
			}, fail);
		});
	}

	/** `readEntries()` gives a part of the folder (Chromium: at most 100 entries); an empty part is the end. */
	function readAll(folder: DroppedItem, entry: FileSystemDirectoryEntry, settle: () => void, fail: (error: unknown) => void): void {
		const children: DroppedItem[] = (folder.children = []);
		attempt(fail, () => {
			const reader = entry.createReader();
			const more = () => {
				reader.readEntries((batch) => {
					if (over) return;
					for (const child of batch) children.push({ path: `${folder.path}/${child.name}`, entry: child });
					if (batch.length > 0) attempt(fail, more);
					else settle();
				}, fail);
			};
			more();
		});
	}

	enqueue(items);
	next();
	return () => {
		over = true;
	};
}
