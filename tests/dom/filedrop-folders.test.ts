/**
 * FileDrop with `folders` (#273): dropped folders, the folder dialog, paths, unreadable files, cancelling, forms.
 * jsdom has neither file system entries nor `webkitdirectory`: the entries are stand-ins whose reads end when the test
 * says so, and the property is put on the prototype. Real folders are in tests/elements/file-drop.spec.ts.
 */
import { fireEvent, render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { flushSync, type Component } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import FileDrop from '../../src/lib/components/FileDrop.svelte';
import {
	PARALLEL_READS,
	droppedItems,
	pathOf,
	readFolders,
	shownName,
	type FileDropEntry,
	type FileDropReadError
} from '../../src/lib/components/folder-files.js';
import { provideTypedTextHost, type TypedTextHost } from '../../src/lib/components/typed-text.svelte.js';
import { fileOf, flush } from './helpers.js';
import { reactive } from './reactive.svelte.js';

type Read = () => void;
/** `later` collects the reads instead of answering them: the test ends them in the order it wants. */
interface Options {
	later?: Read[];
}
const answer = ({ later }: Options, read: Read): void => {
	if (later) later.push(read);
	else queueMicrotask(read);
};

function fileEntry(name: string, options: Options & { error?: unknown; file?: File } = {}): FileSystemEntry {
	return {
		name,
		isFile: true,
		isDirectory: false,
		file: (ok: (file: File) => void, fail: (error: unknown) => void) => {
			answer(options, () => {
				if ('error' in options) fail(options.error);
				else ok(options.file ?? fileOf(name));
			});
		}
	} as unknown as FileSystemEntry;
}

/** Like Chromium: at most 100 entries per call, an empty array at the end. */
function folderEntry(
	name: string,
	children: readonly FileSystemEntry[],
	options: Options & { error?: unknown; errorAfter?: number } = {}
): FileSystemEntry {
	return {
		name,
		isFile: false,
		isDirectory: true,
		createReader: () => {
			let at = 0;
			return {
				readEntries: (ok: (batch: FileSystemEntry[]) => void, fail: (error: unknown) => void) => {
					answer(options, () => {
						if ('error' in options && at >= (options.errorAfter ?? 0)) {
							fail(options.error);
							return;
						}
						const batch = children.slice(at, at + 100);
						at += batch.length;
						ok(batch);
					});
				}
			};
		}
	} as unknown as FileSystemEntry;
}

const item = (entry: FileSystemEntry | null, file: File | null = null): object => ({
	kind: 'file',
	webkitGetAsEntry: () => entry,
	getAsFile: () => file
});
const fileItem = (file: File): object => item(fileEntry(file.name), file);

const zone = (): HTMLElement => document.querySelector<HTMLElement>('.drop') as HTMLElement;
const dropItems = (...items: object[]): Promise<boolean> => fireEvent.drop(zone(), { dataTransfer: { files: [], items } });
const dropFolder = (...entries: FileSystemEntry[]): Promise<boolean> => dropItems(...entries.map((e) => item(e)));
const status = (): string => screen.getByRole('status').textContent;
const message = (): string => document.querySelector('.error')?.textContent.trim() ?? '';
const reading = (): boolean => document.querySelector('.zone')?.getAttribute('aria-busy') === 'true';
const done = (): Promise<void> => vi.waitFor(() => expect(reading()).toBe(false));
const mainInput = (): HTMLInputElement => document.querySelector('input[type="file"]:not([webkitdirectory])') as HTMLInputElement;
const folderInput = (): HTMLInputElement | null => document.querySelector('input[webkitdirectory]');
const folderButton = (): HTMLButtonElement => screen.getByRole<HTMLButtonElement>('button', { name: 'Choose folder' });

const picked = (path: string): File => {
	const file = fileOf(path.split('/').at(-1) ?? '');
	Object.defineProperty(file, 'webkitRelativePath', { value: path });
	return file;
};

type Files = (files: File[]) => void;
type Entries = (entries: FileDropEntry[]) => void;
type Errors = (errors: FileDropReadError[]) => void;
const spies = () => ({ onfiles: vi.fn<Files>(), onentries: vi.fn<Entries>(), onreject: vi.fn<Files>(), onreaderror: vi.fn<Errors>() });
const pathsOf = (spy: ReturnType<typeof spies>['onentries']): string[] | undefined => spy.mock.lastCall?.[0].map((e) => e.path);

beforeEach(() => {
	Object.defineProperty(HTMLInputElement.prototype, 'webkitdirectory', { configurable: true, value: false, writable: true });
});
afterEach(() => {
	Reflect.deleteProperty(HTMLInputElement.prototype, 'webkitdirectory');
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

describe('FileDrop without folders', () => {
	it('stays as it was: no folder button, no entries, the plain name, the messages in full', async () => {
		const on = spies();
		render(FileDrop, { label: 'Upload', multiple: true, accept: '.txt', ...on });
		expect(document.querySelectorAll('input')).toHaveLength(1);
		expect(screen.getAllByRole('button')).toHaveLength(1);
		const refused = ['1', '2', '3', '4', '5'].map((n) => fileOf(`${n}.pdf`));
		const text = picked('site/a.txt');
		const asEntry = vi.fn();
		await fireEvent.drop(zone(), { dataTransfer: { files: [text, ...refused], items: [{ kind: 'file', webkitGetAsEntry: asEntry }] } });
		expect(asEntry).not.toHaveBeenCalled();
		expect(on.onfiles).toHaveBeenCalledWith([text]);
		expect(on.onentries).not.toHaveBeenCalled();
		expect(screen.getByRole('list').textContent).not.toContain('site/');
		expect(message()).toContain('5.pdf is not an accepted file type.');
	});
});

describe('FileDrop: a dropped folder', () => {
	it('gives every file with its path, takes several files without `multiple`, and skips empty folders', async () => {
		const on = spies();
		render(FileDrop, { label: 'Site', folders: true, ...on });
		await dropFolder(
			folderEntry('site', [
				fileEntry('index.html'),
				folderEntry('empty', []),
				folderEntry('css', [fileEntry('main.css'), folderEntry('deep', [fileEntry('x.css')])]),
				fileEntry('.DS_Store')
			])
		);
		await done();
		const expected = ['site/index.html', 'site/css/main.css', 'site/css/deep/x.css', 'site/.DS_Store'];
		expect(pathsOf(on.onentries)).toEqual(expected);
		expect(on.onfiles).toHaveBeenCalledTimes(1);
		expect(on.onfiles.mock.lastCall?.[0]).toEqual(on.onentries.mock.lastCall?.[0].map((e) => e.file));
		expect(on.onfiles.mock.invocationCallOrder[0]).toBeLessThan(on.onentries.mock.invocationCallOrder[0] ?? 0);
		expect([...document.querySelectorAll('.fname')].map((e) => e.textContent)).toEqual(expected);
		expect(screen.getByRole('button', { name: 'Remove site/css/main.css' })).toBeTruthy();
		expect(status()).toBe('Files selected: 4');
	});

	it('asks for the entries while the event is handled, and reads a folder with more than 100 entries to its end', async () => {
		const on = spies();
		render(FileDrop, { folders: true, mode: 'dispatch', ...on });
		const names = Array.from({ length: 250 }, (_, i) => `${i}.txt`);
		const asEntry = vi.fn(() =>
			folderEntry(
				'many',
				names.map((n) => fileEntry(n))
			)
		);
		const event = new Event('drop', { bubbles: true, cancelable: true });
		Object.defineProperty(event, 'dataTransfer', {
			value: { files: [], items: [{ kind: 'file', webkitGetAsEntry: asEntry, getAsFile: () => null }] }
		});
		zone().dispatchEvent(event);
		expect(asEntry).toHaveBeenCalledTimes(1);
		await vi.waitFor(() => expect(on.onentries).toHaveBeenCalled());
		expect(pathsOf(on.onentries)).toEqual(names.map((n) => `many/${n}`));
	});

	it('mixes files and folders in the order of the drop; text items are ignored', async () => {
		const on = spies();
		render(FileDrop, { folders: true, ...on });
		await dropItems(
			{ kind: 'string' },
			fileItem(fileOf('a.txt')),
			item(folderEntry('b', [fileEntry('b.txt')])),
			item(null, fileOf('c.txt'))
		);
		await done();
		expect(pathsOf(on.onentries)).toEqual(['a.txt', 'b/b.txt', 'c.txt']);
	});

	it('takes plain files at once, and `dataTransfer.files` where the browser has no entries', async () => {
		const on = spies();
		render(FileDrop, { folders: true, ...on });
		await dropItems(fileItem(fileOf('a.txt')));
		expect(pathsOf(on.onentries)).toEqual(['a.txt']);
		await fireEvent.drop(zone(), { dataTransfer: { files: [fileOf('b.txt')] } });
		expect(pathsOf(on.onentries)).toEqual(['a.txt', 'b.txt']);
		await fireEvent.drop(zone());
		expect(on.onentries).toHaveBeenCalledTimes(2);
	});

	it('an empty folder reports nothing and leaves the state', async () => {
		const on = spies();
		render(FileDrop, { folders: true, ...on });
		await dropFolder(folderEntry('empty', []));
		await done();
		for (const spy of Object.values(on)) expect(spy).not.toHaveBeenCalled();
		expect(status()).toBe('Files selected: 0');
	});

	it('the same name in two folders is two files; the same folder again adds nothing', async () => {
		const on = spies();
		render(FileDrop, { folders: true, ...on });
		const file = (): File => new File(['x'], 'index.html', { lastModified: 1 });
		const site = () =>
			folderEntry(
				'site',
				['a', 'b'].map((d) => folderEntry(d, [fileEntry('index.html', { file: file() })]))
			);
		await dropFolder(site());
		await done();
		await dropFolder(site());
		await done();
		expect(pathsOf(on.onentries)).toEqual(['site/a/index.html', 'site/b/index.html']);
	});

	it('removing a file reports the rest with paths; files from outside have their relative path or name', async () => {
		const user = userEvent.setup();
		const on = spies();
		const props = reactive<Record<string, unknown>>({ folders: true, files: undefined, ...on });
		render(FileDrop, { props });
		await dropFolder(folderEntry('site', [fileEntry('a.txt'), fileEntry('b.txt')]));
		await done();
		await user.click(screen.getByRole('button', { name: 'Remove site/a.txt' }));
		expect(pathsOf(on.onentries)).toEqual(['site/b.txt']);
		props.files = [...(props.files as File[]), picked('docs/c.txt'), fileOf('d.txt')];
		await user.click(await screen.findByRole('button', { name: 'Remove site/b.txt' }));
		expect(pathsOf(on.onentries)).toEqual(['docs/c.txt', 'd.txt']);
	});

	it('applies accept and maxSize to each file, names a few refused ones and counts the rest', async () => {
		const on = spies();
		render(FileDrop, { label: 'Site', folders: true, accept: '.html', maxSize: 100, ...on });
		await dropFolder(
			folderEntry('site', [
				fileEntry('big.html', { file: fileOf('big.html', '', 500) }),
				fileEntry('ok.html'),
				...Array.from({ length: 40 }, (_, i) => fileEntry(`${i}.exe`))
			])
		);
		await done();
		expect(on.onreject.mock.lastCall?.[0]).toHaveLength(41);
		expect(pathsOf(on.onentries)).toEqual(['site/ok.html']);
		const text =
			'site/big.html is larger than 100 B. site/0.exe is not an accepted file type. site/1.exe is not an accepted file type. And 38 more.';
		expect(message()).toBe(text);
		expect(status()).toBe(`Files selected: 1 ${text}`);
	});

	it('dispatch mode reports and keeps nothing', async () => {
		const on = spies();
		render(FileDrop, { folders: true, mode: 'dispatch', ...on });
		for (let i = 1; i <= 2; i++) {
			await dropFolder(folderEntry('site', [fileEntry('a.txt')]));
			await done();
			expect(on.onentries).toHaveBeenCalledTimes(i);
			expect(pathsOf(on.onentries)).toEqual(['site/a.txt']);
		}
		expect(screen.queryByRole('list')).toBeNull();
	});

	it('shows markup in a name as text', async () => {
		render(FileDrop, { folders: true });
		await dropFolder(folderEntry('<img src=x>', [fileEntry('<b>a')]));
		await done();
		expect(document.querySelector('.fname')?.textContent).toBe('<img src=x>/<b>a');
		expect(document.querySelector('img, b')).toBeNull();
	});
});

describe('FileDrop: what cannot be read', () => {
	const broken = () => [
		folderEntry('site', [
			fileEntry('a.txt'),
			fileEntry('locked.txt', { error: new DOMException('locked', 'NotReadableError') }),
			folderEntry('secret', [], { error: 'no access' }),
			fileEntry('b.txt')
		])
	];

	it('is reported with its path before the rest, which is taken', async () => {
		const on = spies();
		render(FileDrop, { label: 'Site', folders: true, accept: '.txt', ...on });
		await dropFolder(...broken());
		await done();
		const errors = on.onreaderror.mock.lastCall?.[0] ?? [];
		expect(errors.map((e) => e.path)).toEqual(['site/locked.txt', 'site/secret']);
		expect(errors[1]?.error).toBeInstanceOf(Error);
		expect(errors[1]?.error.message).toBe('no access');
		expect(pathsOf(on.onentries)).toEqual(['site/a.txt', 'site/b.txt']);
		expect(on.onreaderror.mock.invocationCallOrder[0]).toBeLessThan(on.onfiles.mock.invocationCallOrder[0] ?? 0);
		expect(message()).toBe('site/locked.txt could not be read. site/secret could not be read.');
		expect(status()).toContain('site/secret could not be read.');
	});

	it('is still reported when nothing else was in the folder, with a text of the app', async () => {
		const on = spies();
		render(FileDrop, { folders: true, unreadableError: 'No access: {name}', ...on });
		await dropFolder(folderEntry('secret', [], { error: new Error('x') }));
		await done();
		expect(on.onreaderror).toHaveBeenCalledTimes(1);
		expect(on.onfiles).not.toHaveBeenCalled();
		expect(message()).toBe('No access: secret');
	});

	it('rejectMessages={false} leaves the message to the app', async () => {
		const on = spies();
		render(FileDrop, { folders: true, rejectMessages: false, ...on });
		await dropFolder(...broken());
		await done();
		expect(on.onreaderror).toHaveBeenCalledTimes(1);
		expect(message()).toBe('');
		expect(status()).toBe('Files selected: 2');
	});

	it('a handler that calls reset() ends the report', async () => {
		for (const name of ['onreaderror', 'onreject', 'onfiles'] as const) {
			const on = spies();
			const { component, unmount } = render(FileDrop, { folders: true, accept: '.txt', ...on });
			on[name].mockImplementation(() => {
				(component as unknown as { reset: () => void }).reset();
			});
			await dropFolder(folderEntry('s', [fileEntry('a.txt'), fileEntry('b.pdf'), fileEntry('c.txt', { error: new Error('x') })]));
			await done();
			expect(on[name]).toHaveBeenCalledTimes(1);
			expect(on.onentries).not.toHaveBeenCalled();
			unmount();
		}
	});
});

describe('FileDrop: a dropped item without entry and file', () => {
	it('is reported next to the others, with the name the browser gives or a text', async () => {
		const on = spies();
		render(FileDrop, { folders: true, ...on });
		await dropItems(item(null), fileItem(fileOf('a.txt')));
		expect(on.onreaderror.mock.lastCall?.[0].map((e) => e.path)).toEqual(['Unknown item']);
		expect(on.onreaderror.mock.lastCall?.[0][0]?.error).toBeInstanceOf(Error);
		expect(pathsOf(on.onentries)).toEqual(['a.txt']);
		expect(message()).toBe('Unknown item could not be read.');
		await dropItems(item(null), item(folderEntry('b', [fileEntry('b.txt')])));
		await done();
		expect(on.onreaderror).toHaveBeenCalledTimes(2);
		expect(pathsOf(on.onentries)).toEqual(['a.txt', 'b/b.txt']);
	});

	it('is reported alone too, with unnamedLabel', async () => {
		const on = spies();
		render(FileDrop, { folders: true, unnamedLabel: 'Something', ...on });
		await dropItems(item(null));
		expect(on.onreaderror.mock.lastCall?.[0].map((e) => e.path)).toEqual(['Something']);
		expect(on.onfiles).not.toHaveBeenCalled();
	});

	it('takes the name from `files` when the lists match, and the files when no item gives anything', () => {
		const list = (...files: File[]) => files as unknown as FileList;
		const items = (...all: object[]) => all as unknown as DataTransferItemList;
		const [a, b] = [fileOf('a.txt'), fileOf('b.txt')];
		const paths = (files: FileList, ...all: object[]) =>
			droppedItems({ files, items: items(...all) }, 'unnamed').map((i) => [i.path, !!i.error]);
		expect(paths(list(a, b), fileItem(a), item(null))).toEqual([
			['a.txt', false],
			['b.txt', true]
		]);
		expect(paths(list(a), fileItem(a), item(null))).toEqual([
			['a.txt', false],
			['unnamed', true]
		]);
		expect(paths(list(a, b), item(null), item(null))).toEqual([
			['a.txt', false],
			['b.txt', false]
		]);
	});
});

describe('FileDrop: control and direction characters in names', () => {
	const RLO = '\u202e';
	it('replaces exactly these', () => {
		const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
		const codes = [...range(0, 0x1f), ...range(0x7f, 0x9f), 0x61c, 0x200e, 0x200f, ...range(0x202a, 0x202e), ...range(0x2066, 0x2069)];
		const changed = range(0, 0xffff).filter((c) => shownName(String.fromCharCode(c)) !== String.fromCharCode(c));
		expect(changed).toEqual(codes);
		expect(shownName(`a${RLO}b\n`)).toBe('a\ufffdb\ufffd');
	});

	it.each([true, false])('in the list, the button names and the messages, folders=%s; the callbacks get the real name', async (folders) => {
		const on = spies();
		render(FileDrop, { folders, multiple: true, accept: '.txt', maxSize: 100, ...on });
		const files = [fileOf(`a${RLO}.txt`), fileOf(`b${RLO}.exe`), fileOf(`c${RLO}.txt`, '', 500)];
		await fireEvent.drop(zone(), { dataTransfer: { files } });
		expect(document.querySelector('.fname')?.textContent).toBe('a\ufffd.txt');
		expect(screen.getByRole('button', { name: 'Remove a\ufffd.txt' })).toBeTruthy();
		expect(message()).toContain('b\ufffd.exe is not');
		expect(message()).toContain('c\ufffd.txt is larger');
		expect(document.body.textContent).not.toContain(RLO);
		expect(on.onfiles.mock.lastCall?.[0][0]?.name).toBe(`a${RLO}.txt`);
		if (folders) expect(pathsOf(on.onentries)).toEqual([`a${RLO}.txt`]);
	});

	it('in the message about an unreadable folder', async () => {
		const on = spies();
		render(FileDrop, { folders: true, ...on });
		await dropFolder(folderEntry(`x${RLO}`, [], { error: new Error('x') }));
		await done();
		expect(message()).toBe('x\ufffd could not be read.');
		expect(on.onreaderror.mock.lastCall?.[0][0]?.path).toBe(`x${RLO}`);
	});
});

describe('FileDrop: while a folder is read', () => {
	/** Starts a walk that waits for the test. */
	async function start(props: Record<string, unknown> = {}) {
		const later: Read[] = [];
		const on = spies();
		const all = reactive<Record<string, unknown>>({ label: 'Site', folders: true, disabled: false, ...on, ...props });
		const view = render(FileDrop, { props: all });
		await dropFolder(folderEntry('site', [fileEntry('a.txt', { later })], { later }));
		expect(reading()).toBe(true);
		const finish = async () => {
			while (later.length) {
				later.shift()?.();
				await flush();
			}
		};
		const nothing = async () => {
			await finish();
			for (const spy of Object.values(on)) expect(spy).not.toHaveBeenCalled();
		};
		return { on, props: all, later, finish, nothing, ...view };
	}

	it('says so in the zone and in the live region, which is not inside the busy part', async () => {
		const { finish } = await start();
		expect(document.querySelector('.prompt')?.textContent).toBe('Reading folder…');
		expect(status()).toBe('Reading folder…');
		expect(screen.getByRole('status').closest('[aria-busy]')).toBeNull();
		await finish();
		expect(reading()).toBe(false);
		expect(document.querySelector('.prompt')?.textContent).toBe('Drop files or folders here or click to choose files');
	});

	it('takes no second drop and no pick, and the buttons keep the focus', async () => {
		const { on, finish } = await start({ buttonLabel: 'Choose files' });
		expect(screen.getByRole('group').getAttribute('aria-busy')).toBe('true');
		const clicks = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => undefined);
		const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Choose files' });
		for (const b of [button, folderButton()]) {
			expect(b.disabled).toBe(false);
			expect(b.getAttribute('aria-disabled')).toBe('true');
			await userEvent.click(b);
			expect(document.activeElement).toBe(b);
		}
		expect(clicks).not.toHaveBeenCalled();
		const transfer = { dataTransfer: { files: [], dropEffect: 'copy' } };
		await fireEvent.dragEnter(zone());
		await fireEvent.dragOver(zone(), transfer);
		expect(transfer.dataTransfer.dropEffect).toBe('none');
		expect(zone().classList.contains('dragging')).toBe(false);
		expect(await dropItems(fileItem(fileOf('b.txt')))).toBe(false); // the browser must not open the file
		await fireEvent.change(mainInput(), { target: { files: [fileOf('c.txt')] } });
		await fireEvent.change(folderInput() as HTMLInputElement, { target: { files: [picked('d/d.txt')] } });
		expect(on.onfiles).not.toHaveBeenCalled();
		await finish();
		expect(pathsOf(on.onentries)).toEqual(['site/a.txt']);
	});

	it.each([undefined, 'Choose files'])(
		'the cancel button ends it, keeps the files chosen before and the focus (buttonLabel %s)',
		async (buttonLabel) => {
			const old = fileOf('old.txt');
			const { nothing, props } = await start({ buttonLabel, files: [old] });
			const cancel = screen.getByRole<HTMLButtonElement>('button', { name: 'Cancel', description: /^(Site|)$/ });
			expect(cancel.closest('button.zone')).toBeNull();
			cancel.focus();
			await userEvent.keyboard('{Enter}');
			await vi.waitFor(() => expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull());
			expect(reading()).toBe(false);
			expect(document.activeElement).toBe(document.querySelector('[data-pick]'));
			expect(status()).toBe('Reading cancelled. Nothing was added.');
			await nothing();
			expect(props.files).toEqual([old]);
			expect(status()).toBe('Reading cancelled. Nothing was added.');
		}
	);

	it('the cancel button is there without a folder dialog, and not without a walk', async () => {
		Reflect.deleteProperty(HTMLInputElement.prototype, 'webkitdirectory');
		const { finish } = await start({ cancelLabel: 'Stop' });
		screen.getByRole('button', { name: 'Stop' }).focus();
		await finish();
		expect(screen.queryByRole('button', { name: 'Stop' })).toBeNull();
		// The walk ended by itself while the button had the focus.
		expect(document.activeElement).toBe(document.querySelector('[data-pick]'));
	});

	it('the end of a walk leaves the focus alone when it is elsewhere', async () => {
		const { finish } = await start();
		folderButton().focus();
		await finish();
		expect(document.activeElement).toBe(folderButton());
	});

	it('reset() cancels', async () => {
		const { component, nothing } = await start();
		(component as unknown as { reset: () => void }).reset();
		await vi.waitFor(() => expect(reading()).toBe(false));
		expect(status()).toBe('');
		await nothing();
	});

	it.each([
		['disabled', { disabled: true }],
		['folders turned off', { folders: false }]
	])('%s cancels', async (_, change) => {
		const { props, nothing } = await start();
		Object.assign(props, change);
		await done();
		await nothing();
		expect(status()).toBe('');
	});

	it('unmounting cancels', async () => {
		const { unmount, nothing } = await start();
		unmount();
		await nothing();
	});

	it('a fieldset that is disabled cancels, and nothing can be dropped then', async () => {
		const fieldset = document.body.appendChild(document.createElement('fieldset'));
		const { container, nothing } = await start();
		fieldset.append(container);
		fieldset.disabled = true;
		await done();
		await nothing();
		await dropItems(fileItem(fileOf('b.txt')));
		await nothing();
		fieldset.remove();
	});

	it('a fieldset that is disabled in the task of the last read cancels too', async () => {
		const fieldset = document.body.appendChild(document.createElement('fieldset'));
		const { container, later, nothing } = await start();
		fieldset.append(container);
		// The folder: one batch, then the empty one.
		later.shift()?.();
		later.shift()?.();
		fieldset.disabled = true;
		// Its file, before the browser reports the change.
		later.shift()?.();
		await flush();
		await nothing();
		expect(reading()).toBe(false);
		fieldset.remove();
	});

	it('a change of another control does not cancel', async () => {
		const other = document.body.appendChild(document.createElement('button'));
		const { on, finish } = await start();
		other.disabled = true;
		await flush();
		await finish();
		expect(on.onfiles).toHaveBeenCalledTimes(1);
		other.remove();
	});
});

describe('FileDrop: a form submitted while a folder is read', () => {
	async function inForm(props: Record<string, unknown> = {}) {
		const later: Read[] = [];
		const form = document.body.appendChild(document.createElement('form'));
		const onsubmit = vi.fn((e: Event) => {
			e.preventDefault();
		});
		form.addEventListener('submit', onsubmit);
		const on = spies();
		render(FileDrop, { target: form, props: { label: 'Site', name: 'site', folders: true, ...on, ...props } });
		await dropFolder(folderEntry('site', [fileEntry('a.txt')], { later }));
		const finish = async () => {
			while (later.length) {
				later.shift()?.();
				await flush();
			}
		};
		return { form, onsubmit, on, finish };
	}
	afterEach(() => {
		document.querySelector('form')?.remove();
	});

	it('is invalid until the folder is read', async () => {
		const { form, onsubmit, finish } = await inForm();
		expect(mainInput().validationMessage).toBe('The folder is still being read. Please wait a moment.');
		form.requestSubmit();
		expect(onsubmit).not.toHaveBeenCalled();
		await finish();
		expect(mainInput().validationMessage).toBe('');
		form.requestSubmit();
		expect(onsubmit).toHaveBeenCalledTimes(1);
	});

	it('is stopped with a visible message where the form is not validated', async () => {
		const { form, onsubmit, finish } = await inForm({ rejectMessages: false });
		form.noValidate = true;
		form.requestSubmit();
		expect(onsubmit).not.toHaveBeenCalled();
		await vi.waitFor(() => expect(message()).toBe('The folder is still being read. Please wait a moment.'));
		expect(status()).toBe('The folder is still being read. Please wait a moment.');
		await finish();
		expect(message()).toBe('');
		form.requestSubmit();
		expect(onsubmit).toHaveBeenCalledTimes(1);
	});

	it.each(['onreaderror', 'onreject'] as const)('stays blocked in %s, and is free with the complete list in onfiles', async (name) => {
		const added: File[] = [];
		class FakeDataTransfer {
			readonly items = { add: (file: File): void => void added.push(file) };
			readonly files = Object.assign(document.createElement('input'), { type: 'file' }).files;
		}
		vi.stubGlobal('DataTransfer', FakeDataTransfer);
		for (const noValidate of [false, true]) {
			const form = document.body.appendChild(document.createElement('form'));
			form.noValidate = noValidate;
			const onsubmit = vi.fn((e: Event) => {
				e.preventDefault();
			});
			form.addEventListener('submit', onsubmit);
			const on = spies();
			const { unmount } = render(FileDrop, { target: form, props: { folders: true, accept: '.txt', required: false, ...on } });
			const early = vi.fn(() => {
				form.requestSubmit();
				expect(onsubmit).not.toHaveBeenCalled();
				expect(mainInput().validity.customError).toBe(true);
			});
			on[name].mockImplementation(early);
			on.onfiles.mockImplementation(([file]) => {
				expect(added).toContain(file);
				form.requestSubmit();
			});
			// Once with a walk, once without.
			const bad = name === 'onreject' ? fileItem(fileOf('b.exe')) : item(null);
			for (const items of [
				[bad, item(folderEntry('s', [fileEntry('a.txt')]))],
				[bad, fileItem(fileOf('c.txt'))]
			]) {
				onsubmit.mockClear();
				early.mockClear();
				await dropItems(...items);
				await done();
				expect(early).toHaveBeenCalledTimes(1);
				expect(onsubmit).toHaveBeenCalledTimes(1);
			}
			await flush();
			// Not the message of the submit that was held back.
			expect(message()).not.toContain('still being read');
			expect(message()).not.toBe('');
			unmount();
			form.remove();
		}
	});

	it('copies the files into the native input once per change, and again when the browser emptied it', async () => {
		let copies = 0;
		class FakeDataTransfer {
			readonly files: File[] = [];
			readonly items = {
				add: (file: File): void => {
					copies++;
					this.files.push(file);
				}
			};
		}
		render(FileDrop, { folders: true });
		let held: File[] = [];
		Object.defineProperty(mainInput(), 'files', { get: () => held, set: (files: File[]) => (held = files) });
		const file = fileOf('a.txt');
		vi.stubGlobal('DataTransfer', FakeDataTransfer);
		await dropItems(fileItem(file));
		await flush();
		expect([copies, held]).toEqual([1, [file]]);
		held = []; // form.reset()
		await dropItems(fileItem(file));
		await flush();
		expect([copies, held]).toEqual([2, [file]]);
	});

	it('is free again when nothing was accepted, a handler resets or disables, or throws; then the files still arrive', async () => {
		const report = vi.fn();
		vi.stubGlobal('reportError', report);
		const free = (): void => {
			expect(mainInput().validationMessage).toBe('');
			expect(reading()).toBe(false);
		};
		const on = spies();
		const props = reactive<Record<string, unknown>>({ folders: true, accept: '.txt', disabled: false, ...on });
		const { component } = render(FileDrop, { props });
		const site = () => folderEntry('s', [fileEntry('a.txt'), fileEntry('b.exe')]);
		await dropFolder(folderEntry('s', [fileEntry('b.exe')]));
		await done();
		free();
		on.onreject.mockImplementationOnce(() => {
			(component as unknown as { reset: () => void }).reset();
		});
		await dropFolder(site());
		await done();
		free();
		on.onreject.mockImplementationOnce(() => {
			props.disabled = true;
		});
		await dropFolder(site());
		await done();
		free();
		expect(status()).toBe('');
		expect(on.onfiles).not.toHaveBeenCalled();
		props.disabled = false;
		await flush();
		const error = new Error('handler');
		on.onreject.mockImplementationOnce(() => {
			throw error;
		});
		await dropFolder(site());
		await done();
		free();
		expect(report).toHaveBeenCalledWith(error);
		expect(pathsOf(on.onentries)).toEqual(['s/a.txt']);
	});

	it('dispatch mode has no list to wait for', async () => {
		const { form, onsubmit } = await inForm({ mode: 'dispatch' });
		form.requestSubmit();
		expect(onsubmit).toHaveBeenCalledTimes(1);
	});

	it('inside a custom element the host is told at once, and the inner input is left alone', async () => {
		const later: Read[] = [];
		const problems: unknown[] = [];
		const host: TypedTextHost = { changed: () => problems.push(host.field?.problem) };
		const Provider: Component<Record<string, never>> = (anchor) => {
			provideTypedTextHost(host);
			return (FileDrop as unknown as Component<Record<string, unknown>>)(anchor, { folders: true });
		};
		render(Provider);
		flushSync();
		await dropFolder(folderEntry('site', [fileEntry('a.txt')], { later }));
		expect(problems).toEqual([{ flag: 'badInput', message: 'The folder is still being read. Please wait a moment.' }]);
		expect(mainInput().validationMessage).toBe('');
		expect(host.field?.commit()).toBe(false);
		host.field?.discard();
		expect(problems.at(-1)).toBeUndefined();
	});

	it('inside a custom element the native input holds no files: the element submits them itself', async () => {
		const transfer = vi.fn();
		vi.stubGlobal('DataTransfer', transfer);
		const Provider: Component<Record<string, never>> = (anchor) => {
			provideTypedTextHost({ changed: () => undefined });
			return (FileDrop as unknown as Component<Record<string, unknown>>)(anchor, { multiple: true });
		};
		render(Provider);
		const input = mainInput();
		const value = vi.spyOn(input, 'value', 'set');
		await fireEvent.change(input, { target: { files: [fileOf('a.txt')] } });
		expect(document.querySelectorAll('li')).toHaveLength(1);
		expect(transfer).not.toHaveBeenCalled();
		// Emptied, so the same file can be picked again.
		expect(value).toHaveBeenCalledWith('');
	});

	it('a form reset cancels', async () => {
		const { form, on, finish } = await inForm();
		form.reset();
		await done();
		await finish();
		expect(on.onfiles).not.toHaveBeenCalled();
		expect(mainInput().validationMessage).toBe('');
	});
});

describe('FileDrop: the folder dialog', () => {
	it('has a button of its own outside of the zone button, described by the label', async () => {
		const user = userEvent.setup();
		render(FileDrop, { label: 'Site', folders: true });
		expect(folderButton().closest('.zone')).toBeNull();
		expect(screen.getByRole('button', { name: 'Choose folder', description: 'Site' })).toBe(folderButton());
		const input = folderInput() as HTMLInputElement;
		expect([input.tabIndex, input.name, input.getAttribute('aria-hidden')]).toEqual([-1, '', 'true']);
		const click = vi.spyOn(input, 'click').mockImplementation(() => undefined);
		await user.click(folderButton());
		await user.keyboard('{Enter}');
		expect(click).toHaveBeenCalledTimes(2);
	});

	it('stands next to the button of the split layout; folderLabel names it', () => {
		render(FileDrop, { folders: true, buttonLabel: 'Files', folderLabel: 'Folder' });
		expect(screen.getByRole('group').contains(screen.getByRole('button', { name: 'Folder' }))).toBe(true);
		expect(screen.getByRole('group', { name: 'Drop files or folders here' })).toBeTruthy();
	});

	it('reports webkitRelativePath, and the same folder can be picked again', async () => {
		const on = spies();
		render(FileDrop, { folders: true, mode: 'dispatch', ...on });
		const input = folderInput() as HTMLInputElement;
		for (let i = 1; i <= 2; i++) {
			await fireEvent.change(input, { target: { files: [picked('site/a.txt'), picked('site/css/b.css')] } });
			expect(on.onentries).toHaveBeenCalledTimes(i);
		}
		expect(pathsOf(on.onentries)).toEqual(['site/a.txt', 'site/css/b.css']);
	});

	it('is not offered where the browser has none; dropping still works', async () => {
		Reflect.deleteProperty(HTMLInputElement.prototype, 'webkitdirectory');
		const on = spies();
		render(FileDrop, { folders: true, ...on });
		expect(screen.queryByRole('button', { name: 'Choose folder' })).toBeNull();
		expect(folderInput()).toBeNull();
		await dropFolder(folderEntry('site', [fileEntry('a.txt')]));
		await done();
		expect(pathsOf(on.onentries)).toEqual(['site/a.txt']);
	});

	it('is disabled with the component', () => {
		render(FileDrop, { folders: true, disabled: true });
		expect(folderButton().disabled).toBe(true);
		expect(folderInput()?.disabled).toBe(true);
	});
});

describe('readFolders', () => {
	const items = (...entries: FileSystemEntry[]) =>
		droppedItems({ files: [] as unknown as FileList, items: entries.map((e) => item(e)) as unknown as DataTransferItemList }, 'unnamed');
	const walk = (...entries: FileSystemEntry[]) =>
		new Promise<{ paths: string[]; errors: FileDropReadError[] }>((resolve) => {
			readFolders(items(...entries), (found, errors) => {
				resolve({ paths: found.map((e) => e.path), errors });
			});
		});

	it('keeps the order whichever read ends first, and bounds the reads that run at once', async () => {
		const names = Array.from({ length: 60 }, (_, i) => `${i}.txt`);
		const later: Read[] = [];
		const result = walk(
			folderEntry(
				'a',
				names.map((n) => fileEntry(n, { later }))
			),
			folderEntry('b', [fileEntry('z.txt')])
		);
		let most = 0;
		await flush();
		while (later.length) {
			most = Math.max(most, later.length);
			later.pop()?.(); // the newest read ends first
			await flush();
		}
		expect((await result).paths).toEqual([...names.map((n) => `a/${n}`), 'b/z.txt']);
		expect(most).toBe(PARALLEL_READS);
	});

	it('keeps what a folder gave before it failed', async () => {
		const names = Array.from({ length: 150 }, (_, i) => `${i}`);
		const { paths, errors } = await walk(
			folderEntry(
				'a',
				names.map((n) => fileEntry(n)),
				{ error: new Error('gone'), errorAfter: 100 }
			)
		);
		expect(paths).toHaveLength(100);
		expect(errors.map((e) => e.path)).toEqual(['a']);
	});

	it('an entry that throws or answers twice does not stop the others', async () => {
		const throws = {
			name: 't',
			isDirectory: true,
			createReader: () => {
				throw new Error('no reader');
			}
		} as unknown as FileSystemEntry;
		const twice = {
			name: 'w',
			isDirectory: false,
			file: (ok: (f: File) => void, fail: (e: Error) => void) => {
				ok(fileOf('w'));
				fail(new Error('late'));
			}
		} as unknown as FileSystemEntry;
		const { paths, errors } = await walk(folderEntry('a', [throws, twice, fileEntry('b')]));
		expect(paths).toEqual(['a/w', 'a/b']);
		expect(errors.map((e) => [e.path, e.error.message])).toEqual([['a/t', 'no reader']]);
	});

	it('a stopped walk starts no more reads and does not answer', async () => {
		const later: Read[] = [];
		const answered = vi.fn();
		const stop = readFolders(items(folderEntry('a', [fileEntry('b')], { later }), fileEntry('c', { later })), answered);
		stop();
		for (const read of later.splice(0)) read();
		await flush();
		expect(later).toEqual([]);
		expect(answered).not.toHaveBeenCalled();
	});

	it('pathOf: the relative path, else the name', () => {
		expect(pathOf(picked('a/b.txt'))).toBe('a/b.txt');
		expect(pathOf(fileOf('b.txt'))).toBe('b.txt');
	});
});
