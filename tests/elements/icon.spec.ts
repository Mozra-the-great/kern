/**
 * <k-icon> (#288): one of kern's signs by its name. Each sign is a file of its own that loads when the page shows it, the theme decides which
 * of the four drawings is seen, and nothing breaks without the files or for a name that is none. The markup itself (sizes, text
 * alternative, a style that is missing) is tested in tests/dom/icon.test.ts.
 */
import { expect, test, type Page } from '@playwright/test';

declare global {
	interface Window {
		errors: string[];
		warnings: string[];
	}
}

const ENTRY = '/dist-elements/elements/icon.js';
const ALL_IN_ONE = '/dist-elements/kern-elements.js';
const STYLES = ['code', 'pop', 'line', 'flower'];
/** The file of a sign: dist-elements/chunks/<name>-<hash>.js. */
const fileOf = (name: string): RegExp => new RegExp(`/chunks/${name}-[\\w-]{8}\\.js$`);

/** Opens the page, loads `script` and returns the list of requested paths, which keeps growing. */
async function open(page: Page, script: string): Promise<string[]> {
	const files: string[] = [];
	page.on('request', (request) => files.push(new URL(request.url()).pathname));
	await page.goto('/tests/elements/pages/icon.html');
	await page.addScriptTag({ type: 'module', content: `import '${script}';` });
	await expect(page.locator('#close path').first()).toBeAttached();
	return files;
}

/** The styles whose drawing is seen in the element with this id. */
const seen = (page: Page, id: string): Promise<(string | undefined)[]> =>
	page
		.locator(`#${id} path`)
		.evaluateAll((paths) => [
			...new Set(
				(paths as SVGPathElement[]).filter((path) => getComputedStyle(path).display !== 'none').map((path) => path.dataset['style'])
			)
		]);

const settled = (page: Page): Promise<unknown> => page.waitForLoadState('networkidle');

test('loads the signs the page shows and no other, each file once', async ({ page }) => {
	const files = await open(page, ENTRY);
	await expect(page.locator('#bell path').first()).toBeAttached();
	await settled(page);
	expect(files.filter((file) => fileOf('bell').test(file))).toHaveLength(1);
	expect(files.filter((file) => fileOf('bell-off').test(file) || fileOf('search').test(file))).toEqual([]);
	await page.evaluate(() => document.getElementById('bell')?.setAttribute('name', 'bell-off'));
	await expect.poll(() => files.filter((file) => fileOf('bell-off').test(file)).length).toBe(1);
	expect(await page.evaluate(() => [window.errors, window.warnings])).toEqual([[], []]);
});

test('the all-in-one file has the signs of its own components inside and loads the others', async ({ page }) => {
	const files = await open(page, ALL_IN_ONE);
	await expect(page.locator('#bell path').first()).toBeAttached();
	await settled(page);
	const chunks = files.filter((file) => file.includes('/chunks/'));
	expect(chunks.every((file) => fileOf('bell').test(file) || fileOf('arrow-left').test(file))).toBe(true);
	expect(chunks.filter((file) => fileOf('bell').test(file))).toHaveLength(1);
});

test('the theme shows its own drawing, also in a part of the page and after a change', async ({ page }) => {
	await open(page, ENTRY);
	await expect(page.locator('#nested path').first()).toBeAttached();
	for (const theme of ['code', 'code-light', 'pop', 'pop-dark', 'line', 'line-dark', 'flower', 'flower-dark']) {
		await page.evaluate((t) => (document.documentElement.dataset['theme'] = t), theme);
		expect(await seen(page, 'bell'), theme).toEqual([theme.split('-')[0]]);
		expect(await seen(page, 'nested'), `flower in ${theme}`).toEqual(['flower']);
	}
	await page.evaluate(() => delete document.documentElement.dataset['theme']);
	expect(await seen(page, 'bell'), 'without a theme').toEqual(['line']);
	expect(
		await page.locator('#bell path').evaluateAll((paths) => [...new Set(paths.map((path) => (path as SVGPathElement).dataset['style']))])
	).toEqual(STYLES);
});

test('has the size of the theme or the one that was asked for, the colour of the text, and is an image with a label', async ({ page }) => {
	await open(page, ENTRY);
	const sizes = async (): Promise<number[]> =>
		Promise.all(['bell', 'again', 'close', 'none'].map(async (id) => (await page.locator(`#${id}`).boundingBox())?.width ?? 0));
	expect(await sizes()).toEqual([20, 26, 32, 20]);
	await page.evaluate(() => (document.documentElement.dataset['theme'] = 'pop'));
	expect(await sizes()).toEqual([20, 24, 32, 20]);
	await expect(page.getByRole('img', { name: 'Notifications' })).toBeVisible();
	await expect(page.getByRole('img')).toHaveCount(1);
	await page.evaluate(() => (document.body.style.color = 'rgb(1, 2, 3)'));
	expect(await page.locator('#bell svg').evaluate((svg) => getComputedStyle(svg).fill)).toBe('rgb(1, 2, 3)');
});

test('is mirrored where text runs from right to left, if it points somewhere', async ({ page }) => {
	await open(page, ENTRY);
	await expect(page.locator('#back path').first()).toBeAttached();
	const scale = (id: string): Promise<string> => page.locator(`#${id} svg`).evaluate((svg) => getComputedStyle(svg).scale);
	expect(await scale('back')).toBe('-1 1');
	await page.evaluate(() => (document.documentElement.dir = 'rtl'));
	expect(await scale('bell')).toBe('none');
	await page.evaluate(() => document.getElementById('bell')?.setAttribute('name', 'arrow-right'));
	await expect.poll(() => scale('bell')).toBe('-1 1');
});

test('a name that is none leaves the box empty', async ({ page }) => {
	await open(page, ENTRY);
	await expect(page.locator('#none svg')).toBeAttached();
	await expect(page.locator('#none path')).toHaveCount(0);
	for (const name of ['', 'constructor', '../bell']) {
		await page.evaluate((n) => document.getElementById('bell')?.setAttribute('name', n), name);
		await expect(page.locator('#bell path'), JSON.stringify(name)).toHaveCount(0);
	}
	await page.evaluate(() => document.getElementById('bell')?.removeAttribute('name'));
	await expect(page.locator('#bell path')).toHaveCount(0);
	expect(await page.evaluate(() => [window.errors, window.warnings])).toEqual([[], []]);
});

test('shows the sign asked for last, whichever file arrives last', async ({ page }) => {
	let release = (): void => undefined;
	const held = new Promise<void>((resolve) => (release = resolve));
	await page.route(fileOf('home'), async (route) => {
		await held;
		await route.continue();
	});
	await open(page, ENTRY);
	const drawing = (id: string): Promise<(string | null)[]> =>
		page.locator(`#${id} path`).evaluateAll((paths) => paths.map((path) => path.getAttribute('d')));
	await expect(page.locator('#bell path').first()).toBeAttached();
	const slow = page.waitForRequest(fileOf('home'));
	await page.evaluate(() => document.getElementById('bell')?.setAttribute('name', 'home'));
	await slow;
	await page.evaluate(() => document.getElementById('bell')?.setAttribute('name', 'close'));
	await expect.poll(() => drawing('bell')).toEqual(await drawing('close'));
	const arrived = page.waitForResponse(fileOf('home'));
	release();
	await arrived;
	await settled(page);
	expect(await drawing('bell')).toEqual(await drawing('close'));
});

test('without the files it says so in the console and the page goes on', async ({ page }) => {
	await page.route(fileOf('bell'), (route) => route.fulfill({ status: 404 }));
	await open(page, ENTRY);
	await expect.poll(() => page.evaluate(() => window.warnings.length)).toBeGreaterThan(0);
	expect(await page.evaluate(() => window.warnings[0])).toContain('the sign "bell" did not load');
	await expect(page.locator('#bell path')).toHaveCount(0);
	expect((await page.locator('#bell').boundingBox())?.width).toBe(20);
	expect(await page.evaluate(() => window.errors)).toEqual([]);
});
