import { expect, test, type Page } from '@playwright/test';

// #33: per-element entry points register only their tags; registration is idempotent;
// a k-* tag owned by another library is left alone with a warning.

const defined = (tags: string[]) => tags.filter((t) => !!customElements.get(t));

test('an element entry registers only its tag', async ({ page }) => {
	await page.goto('/tests/elements/pages/entries.html');
	await page.addScriptTag({
		type: 'module',
		content: "import '/dist-elements/elements/button.js'; import '/dist-elements/elements/accordion.js'; window.loaded = true;"
	});
	await page.waitForFunction(() => (window as unknown as { loaded?: boolean }).loaded);
	expect(await page.evaluate(defined, ['k-button', 'k-accordion', 'k-accordion-item', 'k-input', 'k-modal'])).toEqual([
		'k-button',
		'k-accordion',
		'k-accordion-item'
	]);
	await expect(page.locator('#b button')).toBeVisible();
	await expect(page.locator('#b')).toHaveText('One');
	expect(await page.evaluate(() => window.kern)).toBeUndefined();
});

test('loading entries and the all-in-one bundle together is idempotent', async ({ page }) => {
	await page.goto('/tests/elements/pages/entries.html');
	await page.addScriptTag({
		type: 'module',
		content:
			"import '/dist-elements/elements/button.js'; import '/dist-elements/kern-elements.js'; import '/dist-elements/elements/input.js'; import { toast } from '/dist-elements/elements/toaster.js'; window.toastFn = typeof toast; window.loaded = true;"
	});
	await page.waitForFunction(() => (window as unknown as { loaded?: boolean }).loaded);
	expect(await page.evaluate(() => (window as unknown as { errors: string[] }).errors)).toEqual([]);
	expect(await page.evaluate(() => (window as unknown as { warnings: string[] }).warnings)).toEqual([]);
	expect(await page.evaluate(defined, ['k-button', 'k-input', 'k-modal', 'k-toaster'])).toHaveLength(4);
	expect(await page.evaluate(() => [typeof window.kern?.toast, (window as unknown as { toastFn: string }).toastFn])).toEqual([
		'function',
		'function'
	]);
});

test('a k-* tag defined by another library is not overwritten', async ({ page }) => {
	await page.goto('/tests/elements/pages/entries.html');
	await page.evaluate(() => customElements.define('k-badge', class extends HTMLElement {}));
	await page.addScriptTag({ type: 'module', content: "import '/dist-elements/kern-elements.js'; window.loaded = true;" });
	await page.waitForFunction(() => (window as unknown as { loaded?: boolean }).loaded);
	expect(await page.evaluate(() => (window as unknown as { errors: string[] }).errors)).toEqual([]);
	expect(await page.evaluate(() => (window as unknown as { warnings: string[] }).warnings)).toEqual([
		expect.stringContaining('<k-badge> is already defined by another library')
	]);
	expect(await page.evaluate(() => !!customElements.get('k-button'))).toBe(true);
});

// #257: `elements/theme-toggle` does not bring the season code; `elements/season` does, and the all-in-one bundle has its own.
test.describe('the season button of the theme-toggle entry', () => {
	const open = async (page: Page, imports: string): Promise<string[]> => {
		const files: string[] = [];
		page.on('request', (r) => files.push(new URL(r.url()).pathname));
		await page.goto('/tests/elements/pages/entries.html');
		await page.evaluate(() => {
			document.documentElement.dataset['theme'] = 'code';
			document.body.append(document.createElement('k-theme-toggle'));
		});
		await page.addScriptTag({ type: 'module', content: `${imports} window.loaded = true;` });
		await page.waitForFunction(() => (window as unknown as { loaded?: boolean }).loaded);
		await expect(page.locator('k-theme-toggle button[aria-pressed]')).toBeVisible();
		return files;
	};
	const kitFile = /\/season-kit-(?!slot)/;
	const setPride = (page: Page): Promise<unknown> => page.evaluate(() => window.kern?.season?.set('pride'));
	const button = (page: Page) => page.getByRole('button', { name: 'Pride (season)' });

	test('loads nothing of a season on its own', async ({ page }) => {
		const files = await open(page, "import '/dist-elements/elements/theme-toggle.js';");
		expect(files.some((f) => f.includes('/chunks/'))).toBe(true);
		expect(files.filter((f) => kitFile.test(f) || /\/seasons-/.test(f))).toEqual([]);
	});

	test('shows it at once with the season entry, whichever comes first', async ({ page }) => {
		for (const order of [
			['theme-toggle', 'season'],
			['season', 'theme-toggle']
		]) {
			await open(page, order.map((n) => `import '/dist-elements/elements/${n}.js';`).join(' '));
			// In the update that follows the call, a microtask: no script is loaded in between.
			const shown = await page.evaluate(async () => {
				window.kern?.season?.set('pride');
				await Promise.resolve();
				await Promise.resolve();
				return document.querySelector('k-theme-toggle')?.shadowRoot?.querySelector('.k-theme-season') != null;
			});
			expect(shown, order.join(', ')).toBe(true);
		}
	});

	test('follows a season set by the other build (all-in-one bundle) and loads its own code for it', async ({ page }) => {
		const files = await open(page, "import '/dist-elements/elements/theme-toggle.js'; import '/dist-elements/kern-elements.js';");
		expect(files.filter((f) => kitFile.test(f))).toEqual([]);
		await setPride(page);
		await expect(button(page)).toBeVisible();
		expect(files.some((f) => kitFile.test(f))).toBe(true);
		await button(page).click();
		await expect(page.getByRole('switch', { name: 'Show decorations' })).toBeVisible();
		expect(await page.evaluate(() => (window as unknown as { errors: string[] }).errors)).toEqual([]);
	});

	test('stays a plain toggle when that code does not load', async ({ page }) => {
		const errors: string[] = [];
		page.on('pageerror', (e) => errors.push(e.message));
		await page.route(kitFile, (route) => route.abort());
		const files = await open(page, "import '/dist-elements/elements/theme-toggle.js'; import '/dist-elements/kern-elements.js';");
		await setPride(page);
		await expect.poll(() => files.some((f) => kitFile.test(f))).toBe(true);
		await expect(button(page)).toHaveCount(0);
		await page.locator('k-theme-toggle button[aria-pressed]').click();
		await expect(page.locator('html')).toHaveAttribute('data-theme', 'code-light');
		expect(errors).toEqual([]);
	});
});
