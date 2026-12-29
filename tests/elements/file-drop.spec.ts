/**
 * `<k-file-drop folders>` (#273) in a browser: a real folder through the folder dialog (Playwright's directory upload) and
 * through a drop (CDP drag events with a path on disk, Chromium only), form value and validity while a folder is read,
 * cancelling, keyboard, axe, 320 px. Everything the entries can do wrong is in tests/dom/filedrop-folders.test.ts.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { THEMES } from './a11y-shared.js';
import { axeViolations } from './axe.js';

interface Seen {
	id: string;
	type: string;
	detail: string[];
}
interface TestWindow {
	seen: Seen[];
	submits: string[][];
	/** Ends the read of the folder that `hang()` dropped. */
	finish: (error?: boolean) => void;
}
type FileDropElement = HTMLElement & { files: File[]; reset(): void; validity: ValidityState; validationMessage: string };

const PATHS = ['site/.DS_Store', 'site/css/main.css', 'site/index.html', ...Array.from({ length: 120 }, (_, i) => `site/pages/${i}.html`)];

/** A folder `site` on disk, with a nested folder, a hidden file and more files than one `readEntries()` gives. */
async function makeSite(dir: string): Promise<string> {
	await mkdir(join(dir, 'site/css'), { recursive: true });
	await mkdir(join(dir, 'site/pages'), { recursive: true });
	await Promise.all(PATHS.map((path) => writeFile(join(dir, path), path)));
	return join(dir, 'site');
}

const seen = (page: Page): Promise<Seen[]> => page.evaluate(() => (window as unknown as TestWindow).seen);
/** The submits so far; the button submits in a task of its own. */
const submits = (page: Page): Promise<string[][]> =>
	page.evaluate(async () => {
		await new Promise((r) => setTimeout(r, 50));
		return (window as unknown as TestWindow).submits;
	});

/** Drops a folder `slow` with one file `a.txt` whose read ends with `finish()`. */
async function hang(page: Page, id: string): Promise<void> {
	await page.evaluate((id) => {
		const w = window as unknown as TestWindow;
		const file = {
			name: 'a.txt',
			isDirectory: false,
			file: (ok: (f: File) => void, fail: (e: Error) => void) => {
				w.finish = (error) => {
					if (error) fail(new DOMException('locked', 'NotReadableError'));
					else ok(new File(['a'], 'a.txt'));
				};
			}
		};
		const batches = [[file], []];
		const readEntries = (ok: (batch: object[]) => void) => {
			ok(batches.shift() ?? []);
		};
		const folder = { name: 'slow', isDirectory: true, createReader: () => ({ readEntries }) };
		const event = new Event('drop', { bubbles: true, cancelable: true });
		const items = [{ kind: 'file', webkitGetAsEntry: () => folder, getAsFile: () => null }];
		Object.defineProperty(event, 'dataTransfer', { value: { files: [], items } });
		document.getElementById(id)?.shadowRoot?.querySelector('.drop')?.dispatchEvent(event);
	}, id);
	await expect(page.locator(`#${id} .prompt`)).toHaveText('Reading folder…');
}
const finish = (page: Page, error = false): Promise<void> =>
	page.evaluate(async (error) => {
		(window as unknown as TestWindow).finish(error);
		await new Promise((r) => setTimeout(r, 30));
	}, error);

test.beforeEach(async ({ page }) => {
	await page.goto('/tests/elements/pages/file-drop.html');
	await expect(page.locator('#site').getByRole('button', { name: 'Choose folder' })).toBeVisible();
	await page.evaluate(() => {
		const w = window as unknown as TestWindow;
		w.seen = [];
		w.submits = [];
		for (const type of ['files', 'entries', 'reject', 'read-error'])
			document.addEventListener(type, (e) => {
				const detail = (e as CustomEvent<(File | { path: string })[]>).detail;
				w.seen.push({ id: (e.target as Element).id, type, detail: detail.map((d) => (d instanceof File ? d.name : d.path)) });
			});
		const form = document.getElementById('form') as HTMLFormElement;
		form.addEventListener('submit', (e) => {
			e.preventDefault();
			w.submits.push(new FormData(form).getAll('site').map((f) => (f as File).name));
		});
	});
});

test('the folder dialog: files, then entries with paths, and the form value', async ({ page }, info) => {
	const site = await makeSite(info.outputPath());
	await page.locator('#site input[webkitdirectory]').setInputFiles(site);
	await expect(page.locator('#site li')).toHaveCount(PATHS.length);
	const [files, entries, ...more] = await seen(page);
	expect(more).toEqual([]);
	expect(files?.type).toBe('files');
	expect(entries?.type).toBe('entries');
	expect([...(entries?.detail ?? [])].sort()).toEqual([...PATHS].sort());
	expect(files?.detail).toEqual(entries?.detail.map((p) => p.split('/').at(-1)));
	await page.locator('#send button').click();
	expect((await submits(page)).map((s) => s.length)).toEqual([PATHS.length]);
	// Once more: the same files, nothing is added.
	await page.locator('#site input[webkitdirectory]').setInputFiles(site);
	await expect.poll(async () => (await seen(page)).length).toBe(4);
	await expect(page.locator('#site li')).toHaveCount(PATHS.length);
});

test('a dropped folder is read to its end, below its own name', async ({ page, browserName }, info) => {
	test.skip(browserName !== 'chromium', 'only CDP can drop something from the disk');
	const site = await makeSite(info.outputPath());
	const box = await page.locator('#site .drop').boundingBox();
	if (!box) throw new Error('no zone');
	const cdp = await page.context().newCDPSession(page);
	const drag = { x: box.x + 20, y: box.y + 20, data: { items: [], files: [site], dragOperationsMask: 1 } };
	for (const type of ['dragEnter', 'dragOver', 'drop'] as const) await cdp.send('Input.dispatchDragEvent', { type, ...drag });
	await expect(page.locator('#site li')).toHaveCount(PATHS.length);
	expect((await seen(page)).map((e) => e.type)).toEqual(['files', 'entries']);
	expect([...((await seen(page))[1]?.detail ?? [])].sort()).toEqual([...PATHS].sort());
	await expect(page.locator('#site [role=status]')).toHaveText(`Files selected: ${PATHS.length}`);
	// The folder dialog names the files the same way, so they are known already.
	await page.locator('#site input[webkitdirectory]').setInputFiles(site);
	await expect.poll(async () => (await seen(page)).length).toBe(4);
	await expect(page.locator('#site li')).toHaveCount(PATHS.length);
});

test('dispatch: accept applies to each file, the message stays short, nothing is kept', async ({ page }, info) => {
	const site = await makeSite(info.outputPath());
	await writeFile(join(site, 'a.png'), 'x');
	await page.locator('#tool input[webkitdirectory]').setInputFiles(site);
	await expect(page.locator('#tool .error')).toContainText(`And ${PATHS.length - 3} more.`);
	const events = await seen(page);
	expect(events.map((e) => e.type)).toEqual(['reject', 'files', 'entries']);
	expect(events[2]?.detail).toEqual(['site/a.png']);
	await expect(page.locator('#tool li')).toHaveCount(0);
});

test('without folders there is no folder button and no entries event', async ({ page }) => {
	await page.locator('#plain input[type=file]').setInputFiles({ name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('a') });
	await expect(page.locator('#plain input')).toHaveCount(1);
	await expect(page.locator('#plain').getByRole('button')).toHaveCount(2); // the zone and "Remove a.txt"
	expect((await seen(page)).map((e) => e.type)).toEqual(['files']);
});

test('files set from outside have their name as path; removing one reports the rest', async ({ page }) => {
	await page.evaluate(() => {
		(document.getElementById('site') as FileDropElement).files = [new File(['a'], 'a.txt'), new File(['b'], 'b.txt')];
	});
	await page.locator('#site').getByRole('button', { name: 'Remove a.txt' }).click();
	expect(await seen(page)).toEqual([
		{ id: 'site', type: 'files', detail: ['b.txt'] },
		{ id: 'site', type: 'entries', detail: ['b.txt'] }
	]);
});

test('the form waits for the folder: button, requestSubmit() and novalidate', async ({ page }) => {
	await hang(page, 'site');
	const state = () =>
		page.evaluate(() => {
			const el = document.getElementById('site') as FileDropElement;
			return [el.validity.badInput, el.validationMessage];
		});
	expect(await state()).toEqual([true, 'The folder is still being read. Please wait a moment.']);
	await page.locator('#send button').click();
	await page.evaluate(() => {
		(document.getElementById('form') as HTMLFormElement).requestSubmit();
	});
	expect(await submits(page)).toEqual([]);
	await expect(page.locator('#site .error')).toHaveCount(0);
	await page.evaluate(() => {
		const form = document.getElementById('form') as HTMLFormElement;
		form.noValidate = true;
		form.requestSubmit();
	});
	expect(await submits(page)).toEqual([]);
	await expect(page.locator('#site .error')).toContainText('The folder is still being read.');
	await finish(page);
	await expect(page.locator('#site .error')).toHaveCount(0);
	expect(await state()).toEqual([false, '']);
	await page.locator('#send button').click();
	expect(await submits(page)).toEqual([['a.txt']]);
});

test('a submit in read-error or reject never sends the old list; in files and entries it has the new one', async ({ page }) => {
	for (const noValidate of [false, true])
		for (const type of ['read-error', 'reject', 'files', 'entries']) {
			const got = await page.evaluate(
				async ([type, noValidate]) => {
					const w = window as unknown as TestWindow;
					const el = document.getElementById('site') as FileDropElement & { accept: string };
					const form = document.getElementById('form') as HTMLFormElement;
					form.noValidate = noValidate;
					el.accept = '.txt';
					el.files = [new File(['o'], 'old.txt')];
					await new Promise((r) => setTimeout(r, 20));
					w.submits = [];
					el.addEventListener(type, () => form.requestSubmit(), { once: true });
					const entry = (name: string) => ({
						name,
						isDirectory: false,
						file: (ok: (f: File) => void, fail: (e: Error) => void) => {
							if (name === 'locked') fail(new Error('locked'));
							else ok(new File(['x'], name));
						}
					});
					const batches = [[entry('locked'), entry('a.txt'), entry('b.exe')], []];
					const readEntries = (ok: (b: object[]) => void) => setTimeout(() => ok(batches.shift() ?? []));
					const folder = { name: 'd', isDirectory: true, createReader: () => ({ readEntries }) };
					const event = new Event('drop', { bubbles: true, cancelable: true });
					Object.defineProperty(event, 'dataTransfer', {
						value: { files: [], items: [{ kind: 'file', webkitGetAsEntry: () => folder, getAsFile: () => null }] }
					});
					el.shadowRoot?.querySelector('.drop')?.dispatchEvent(event);
					await new Promise((r) => setTimeout(r, 80));
					const early = w.submits;
					w.submits = [];
					form.requestSubmit();
					return { early, after: w.submits, message: el.shadowRoot?.querySelector('.error')?.textContent.trim() };
				},
				[type, noValidate] as const
			);
			const full = [['old.txt', 'a.txt']];
			expect(got, `${type} ${noValidate}`).toEqual({
				early: type === 'files' || type === 'entries' ? full : [],
				after: full,
				message: 'd/locked could not be read. d/b.exe is not an accepted file type.'
			});
		}
});

test('the native input keeps no copy of the files; the same file can be picked again', async ({ page }) => {
	await page.evaluate(() => {
		document.getElementById('site')?.setAttribute('required', '');
		DataTransferItemList.prototype.add = () => {
			throw new Error('mirrored');
		};
	});
	const errors: Error[] = [];
	page.on('pageerror', (e) => errors.push(e));
	const input = page.locator('#site input:not([webkitdirectory])');
	const state = () =>
		page.evaluate(() => {
			const form = document.getElementById('form') as HTMLFormElement;
			return [form.checkValidity(), new FormData(form).getAll('site').length];
		});
	expect(await state()).toEqual([false, 0]);
	const file = { name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('a') };
	for (let i = 0; i < 2; i++) {
		await input.setInputFiles(file);
		await expect(page.locator('#site li')).toHaveCount(1);
		expect(await input.evaluate((el: HTMLInputElement) => el.files?.length)).toBe(0);
		expect(await state()).toEqual([true, 1]);
		await page.locator('#site').getByRole('button', { name: 'Remove a.txt' }).click();
		await expect(page.locator('#site li')).toHaveCount(0);
		expect(await state()).toEqual([false, 0]);
	}
	expect(errors).toEqual([]);
});

test('Cancel ends a read that never answers: earlier files stay, no event, the focus goes to the zone', async ({ page }) => {
	await page.evaluate(() => {
		(document.getElementById('site') as FileDropElement).files = [new File(['o'], 'old.txt')];
	});
	await hang(page, 'site');
	await page.locator('#site').getByRole('button', { name: 'Choose folder' }).focus();
	await page.keyboard.press('Tab');
	const cancel = page.locator('#site').getByRole('button', { name: 'Cancel' });
	await expect(cancel).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(cancel).toHaveCount(0);
	await expect(page.locator('#site .zone')).toBeFocused();
	await expect(page.locator('#site [role=status]')).toHaveText('Reading cancelled. Nothing was added.');
	await finish(page);
	expect(await seen(page)).toEqual([]);
	await page.locator('#send button').click();
	expect(await submits(page)).toEqual([['old.txt']]);
});

test('a file that cannot be read: read-error, a message, nothing else', async ({ page }) => {
	await hang(page, 'site');
	await finish(page, true);
	expect(await seen(page)).toEqual([{ id: 'site', type: 'read-error', detail: ['slow/a.txt'] }]);
	await expect(page.locator('#site .error')).toContainText('slow/a.txt could not be read.');
	await expect(page.locator('#site [role=status]')).toContainText('slow/a.txt could not be read.');
});

const cancels: Record<string, () => void | Promise<void>> = {
	'reset()': () => {
		(document.getElementById('site') as FileDropElement).reset();
	},
	'form.reset()': () => {
		(document.getElementById('form') as HTMLFormElement).reset();
	},
	disabled: () => {
		document.getElementById('site')?.setAttribute('disabled', '');
	},
	'a disabled fieldset': () => {
		const fieldset = document.createElement('fieldset');
		fieldset.disabled = true;
		document.getElementById('form')?.append(fieldset);
		fieldset.append(document.getElementById('site') as HTMLElement);
	},
	'removing the element': async () => {
		const el = document.getElementById('site') as HTMLElement;
		el.remove();
		await new Promise((r) => setTimeout(r, 30));
		document.getElementById('form')?.append(el);
	}
};
for (const [name, cancel] of Object.entries(cancels)) {
	test(`${name} cancels the walk, nothing is reported, the form is free again`, async ({ page }) => {
		await hang(page, 'site');
		await page.evaluate(cancel);
		await expect(page.locator('#site .prompt')).toHaveText('Drop files or folders here or click to choose files');
		await finish(page);
		expect(await seen(page)).toEqual([]);
		await expect(page.locator('#site li')).toHaveCount(0);
		await page.locator('#send button').click();
		expect(await submits(page)).toEqual([[]]);
	});
}

test('keyboard: Tab goes from the zone to the folder button, which opens a folder dialog', async ({ page }) => {
	await page.locator('#site .zone').focus();
	await page.keyboard.press('Tab');
	const button = page.locator('#site').getByRole('button', { name: 'Choose folder' });
	await expect(button).toBeFocused();
	expect(await button.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe('none');
	const opened = page.locator('#site input[webkitdirectory]').evaluate(
		(el) =>
			new Promise<boolean>((resolve) => {
				el.addEventListener('click', (e) => {
					e.preventDefault(); // no real dialog
					resolve(true);
				});
			})
	);
	// The listener has to be there first.
	await page.evaluate(() => new Promise((r) => setTimeout(r, 50)));
	await page.keyboard.press('Enter');
	expect(await opened).toBe(true);
	await hang(page, 'site');
	await expect(button).toBeFocused();
});

for (const theme of THEMES) {
	test(`${theme}: axe while reading and with messages, 320 px, touch targets`, async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 640 });
		await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
		await page.evaluate(() => {
			const long = Array.from({ length: 6 }, (_, i) => new File(['a'], `${'unbreakable'.repeat(8)}${i}.txt`));
			(document.getElementById('site') as FileDropElement).files = long;
			const data = new DataTransfer();
			for (const f of long) data.items.add(f);
			document
				.getElementById('tool')
				?.shadowRoot?.querySelector('.drop')
				?.dispatchEvent(new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true }));
		});
		await expect(page.locator('#tool .error')).toContainText('And 3 more.');
		await hang(page, 'site');
		await page.waitForTimeout(300); // colour transitions
		await expect(page.locator('#site').getByRole('button', { name: 'Cancel' })).toBeVisible();
		expect(await axeViolations(page)).toEqual([]);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
		for (const id of ['site', 'tool']) {
			const cut = await page
				.locator(`#${id}`)
				.evaluate(
					(el) =>
						[...(el.shadowRoot?.querySelectorAll('.error, .actions, .actions button, li') ?? [])].filter(
							(part) => part.getBoundingClientRect().right > el.getBoundingClientRect().right + 0.5
						).length
				);
			expect(cut, id).toBe(0);
			const tap = await page.locator(`#${id}`).evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue('--k-tap-target')));
			const last = page.locator(`#${id} .actions button`).last(); // Cancel, or the folder button
			const area = await last.evaluate((el) => {
				const after = getComputedStyle(el, '::after');
				return Math.max(el.getBoundingClientRect().height, after.content === 'none' ? 0 : parseFloat(after.height) || 0);
			});
			expect(area, id).toBeGreaterThanOrEqual(tap);
		}
	});
}
