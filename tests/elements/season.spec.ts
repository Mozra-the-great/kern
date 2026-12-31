/**
 * Season and special-day sets (#184) in a real browser, against the built elements (season.html): the decoration lies
 * behind the content and never takes a click or focus, the strips sit in the flow between header and main, nothing
 * moves under reduced motion and the decoration goes under forced colours, the theme button's season card works with
 * the keyboard and its switch hides every decoration (and is remembered with a `persist` key), the page reflows at
 * 320 px, and window.kern.season / window.kern.themeTexts drive it. axe on the page in every theme, closed and with
 * the card open, is in a11y.spec.ts; reduced motion and reflow of the page in every theme in a11y-motion and a11y-reflow.
 */
import { expect, test, type Page } from '@playwright/test';
import { stagePixels, VIOLET, WHITE } from '../mascot/stage-pixels.js';
import { load, THEMES } from './a11y-shared.js';

interface SeasonWindow {
	errors: string[];
	decorationEvents: boolean[];
	kern: {
		season: {
			set(choice: string, options?: Record<string, unknown>): unknown;
			get(): { decorations: boolean };
			on(value: string): unknown;
		};
		themeTexts: { set(...inputs: unknown[]): void; de: unknown };
		strings: { set(...inputs: unknown[]): void; de: unknown };
	};
}

async function open(page: Page, query = ''): Promise<void> {
	await load(page, `/tests/elements/pages/season.html${query}`, async () => {
		// the season button shows while a set is active, whether the visitor hid the decoration or not
		await page.waitForFunction(() => document.querySelector('#toggle')?.shadowRoot?.querySelector('.k-theme-season'));
	});
}

/** The state of the decoration, read through the shadow roots. */
async function decor(page: Page) {
	return page.evaluate(() => {
		const backdrop = document.querySelector('#backdrop')?.shadowRoot?.querySelector<HTMLElement>('.k-season-decor');
		const top = document.querySelector('#top')?.shadowRoot?.querySelector<HTMLElement>('.k-season-decor');
		const bottom = document.querySelector('#bottom')?.shadowRoot?.querySelector<HTMLElement>('.k-season-decor');
		const layers = [...(backdrop?.querySelectorAll<HTMLElement>('.layer') ?? [])];
		const hat = (id: string) => document.querySelector(`#${id}`)?.shadowRoot?.querySelector<HTMLImageElement>('img.accessory') ?? null;
		const shown = (el: Element | null | undefined) => !!el && getComputedStyle(el).display !== 'none';
		return {
			backdrop: shown(backdrop),
			top: shown(top),
			bottom: bottom !== null && bottom !== undefined,
			set: backdrop?.dataset['season'] ?? null,
			layers: layers.length,
			// Svelte prefixes the keyframes of a component with its scope class: compare the end of the name.
			animations: layers.map((l) => getComputedStyle(l).animationName.replace(/^svelte-\w+-/, '')),
			corner: backdrop?.querySelector('img.corner')?.getAttribute('src') ?? null,
			hats: { stuffy: hat('stuffy') !== null, mochi: shown(hat('mochi')), plain: hat('plain') !== null },
			stuffy: document.querySelector('#stuffy')?.shadowRoot?.querySelector('img')?.getAttribute('src') ?? null
		};
	});
}

/** The badges in the season button: the style of each picture, whether it shows, and its size on the page. */
async function badges(page: Page) {
	return page.evaluate(() =>
		[...(document.querySelector('#toggle')?.shadowRoot?.querySelectorAll<HTMLImageElement>('img.season-icon') ?? [])].map((img) => ({
			style: img.dataset['style'],
			shown: getComputedStyle(img).display !== 'none',
			loaded: img.complete && img.naturalWidth > 0,
			width: img.getBoundingClientRect().width,
			rendering: getComputedStyle(img).imageRendering
		}))
	);
}

test.describe('the season button with the badges of all styles (#283)', () => {
	for (const theme of THEMES) {
		test(`shows and loads only the badge of its style in ${theme}`, async ({ page }) => {
			const requested: string[] = [];
			page.on('request', (request) => {
				const path = new URL(request.url()).pathname;
				if (path.includes('/badge-')) requested.push(path);
			});
			await open(page, `?theme=${theme}&badges=/assets`);
			const style = theme.split('-')[0];
			await expect.poll(async () => (await badges(page)).filter((b) => b.shown && b.loaded).map((b) => b.style)).toEqual([style]);
			const all = await badges(page);
			expect(all.map((b) => b.style)).toEqual(['code', 'pop', 'line', 'flower']);
			expect(all.filter((b) => b.shown)).toEqual([
				{ style, shown: true, loaded: true, width: style === 'code' ? 32 : 24, rendering: style === 'code' ? 'pixelated' : 'auto' }
			]);
			expect(requested).toEqual([`/assets/${String(style)}/seasonal/badge-advent-3.svg`]);
		});
	}

	test('follows a theme change without a new render', async ({ page }) => {
		await open(page, '?theme=code&badges=/assets&set=easter');
		const shown = async (): Promise<(string | undefined)[]> => (await badges(page)).filter((b) => b.shown && b.loaded).map((b) => b.style);
		await expect.poll(shown).toEqual(['code']);
		await page.evaluate(() => (document.documentElement.dataset['theme'] = 'pop-dark'));
		await expect.poll(shown).toEqual(['pop']);
		await page.evaluate(() => (document.documentElement.dataset['theme'] = 'flower'));
		await expect.poll(shown).toEqual(['flower']);
	});

	test('shows the badge of the theme it stands in: a box with another theme, and a theme of your own', async ({ page }) => {
		await open(page, '?theme=code&badges=/assets&set=easter');
		const shown = async (): Promise<(string | undefined)[]> => (await badges(page)).filter((b) => b.shown && b.loaded).map((b) => b.style);
		await expect.poll(shown).toEqual(['code']);
		await page.evaluate(() => {
			const box = document.createElement('div');
			box.dataset['theme'] = 'line-dark';
			const toggle = document.querySelector('#toggle');
			toggle?.before(box);
			if (toggle) box.append(toggle);
		});
		await expect.poll(shown).toEqual(['line']);
		await page.evaluate(() => document.querySelector('#toggle')?.parentElement?.setAttribute('data-theme', 'my-brand'));
		await expect.poll(shown).toEqual(['code']);
	});

	test('keeps the pixel art in every theme without a badges source', async ({ page }) => {
		await open(page, '?theme=line');
		expect(await badges(page)).toMatchObject([{ style: 'any', shown: true, width: 32, rendering: 'pixelated' }]);
	});
});

test.describe('season sets', () => {
	test('draw the active set: particles and corner behind, the strip under the header, the mascots dressed', async ({ page }) => {
		await open(page);
		const d = await decor(page);
		expect(d).toMatchObject({ backdrop: true, top: true, bottom: false, set: 'advent', layers: 2 });
		expect(d.corner).toBe('/assets/code/seasonal/deco-advent-3.svg');
		// Stuffy is a picture of his own in the costume of the set, the others wear its hat
		expect(d.hats).toEqual({ stuffy: false, mochi: true, plain: false });
		expect(d.stuffy).toBe('/assets/code/outfits/stuffy-advent.svg');
		// every piece of art loaded from the own origin
		const broken = await page.evaluate(() =>
			[...document.querySelectorAll('k-season-decor, k-mascot, k-theme-toggle')]
				.flatMap((el) => [...(el.shadowRoot?.querySelectorAll('img') ?? [])])
				.filter((img) => !img.complete || img.naturalWidth === 0)
				.map((img) => img.src)
		);
		expect(broken).toEqual([]);
		expect(await page.evaluate(() => (window as unknown as SeasonWindow).errors)).toEqual([]);
	});

	test('the decoration is behind the content: no click, no focus, no accessible content', async ({ page }) => {
		await open(page);
		const facts = await page.evaluate(() => {
			const backdrop = document.querySelector('#backdrop')?.shadowRoot?.querySelector<HTMLElement>('.k-season-decor');
			const text = document.querySelector('#text');
			const link = document.querySelector('#text a');
			if (!backdrop || !text || !link) throw new Error('page incomplete');
			const style = getComputedStyle(backdrop);
			// The topmost element at the middle of the link and of the corner sprite is page content (the corner lies behind the
			// header and the strip), never the decoration: it takes no pointer input anywhere.
			const r = link.getBoundingClientRect();
			const atLink = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
			const corner = backdrop.querySelector('img.corner')?.getBoundingClientRect();
			const atCorner = corner ? document.elementFromPoint(corner.left + corner.width / 2, corner.top + corner.height / 2) : null;
			const decorParts = [...document.querySelectorAll('k-season-decor')].map((el) => el.shadowRoot?.querySelector('.k-season-decor'));
			return {
				position: style.position,
				zIndex: style.zIndex,
				pointerEvents: style.pointerEvents,
				ariaHidden: decorParts.filter(Boolean).every((el) => el?.getAttribute('aria-hidden') === 'true'),
				focusable: decorParts.reduce((n, el) => n + (el?.querySelectorAll('a, button, input, [tabindex]').length ?? 0), 0),
				atLink: atLink === link,
				atCornerIsDecor: atCorner === null || atCorner.tagName === 'K-SEASON-DECOR'
			};
		});
		expect(facts).toEqual({
			position: 'fixed',
			zIndex: '-1',
			pointerEvents: 'none',
			ariaHidden: true,
			focusable: 0,
			atLink: true,
			atCornerIsDecor: false
		});
		// Clicking where the decoration is reaches the page.
		await page.locator('#text a').click();
		await expect(page).toHaveURL(/#main$/);
	});

	test('the strip is in the flow: it never covers the header or the main content', async ({ page }) => {
		await open(page);
		const boxes = await page.evaluate(() => {
			const rect = (sel: string) => document.querySelector(sel)?.getBoundingClientRect();
			const strip = document.querySelector('#top')?.shadowRoot?.querySelector('.k-season-decor')?.getBoundingClientRect();
			const wreath = document.querySelector('#backdrop')?.shadowRoot?.querySelector('img.corner')?.getBoundingClientRect();
			return { header: rect('#page-header'), strip, main: rect('#main'), wreath };
		});
		expect(boxes.strip?.height).toBe(45); // the garland: 9 art pixels at scale 5
		expect(boxes.strip?.top).toBeCloseTo(boxes.header?.bottom ?? -1, 0);
		expect(boxes.main?.top).toBeCloseTo(boxes.strip?.bottom ?? -1, 0);
		expect(boxes.wreath?.top).toBeGreaterThanOrEqual(boxes.strip?.bottom ?? Infinity); // the flames do not touch the lights
	});

	test('a bottom strip set draws above the footer and nothing under the header', async ({ page }) => {
		await open(page, '?set=halloween&date=2026-10-31');
		const d = await decor(page);
		expect(d).toMatchObject({ set: 'halloween', top: false, bottom: true });
		expect(d.corner).toBe('/assets/code/seasonal/deco-spider.svg');
		const boxes = await page.evaluate(() => ({
			strip: document.querySelector('#bottom')?.shadowRoot?.querySelector('.k-season-decor')?.getBoundingClientRect(),
			footer: document.querySelector('#page-footer')?.getBoundingClientRect(),
			spider: document.querySelector('#backdrop')?.shadowRoot?.querySelector('img.corner')?.getBoundingClientRect()
		}));
		expect(boxes.footer?.top).toBeCloseTo(boxes.strip?.bottom ?? -1, 0);
		expect(boxes.spider?.top).toBe(0); // its thread comes from the upper edge of the window, not from somewhere below it
	});

	test('moves only without reduced motion, and stands still with it', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await open(page);
		expect((await decor(page)).animations).toEqual(['k-season-fall', 'k-season-fall']);
		await page.emulateMedia({ reducedMotion: 'reduce' });
		expect((await decor(page)).animations).toEqual(['none', 'none']);
		const hatMoves = await page.evaluate(
			() => document.querySelector('#mochi')?.shadowRoot?.querySelector('img.accessory')?.getAnimations().length ?? -1
		);
		expect(hatMoves).toBe(0);
	});

	test('the accessory bobs in step with its mascot', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await open(page);
		const timing = await page.evaluate(() => {
			const imgs = [...(document.querySelector('#mochi')?.shadowRoot?.querySelectorAll('img') ?? [])];
			return imgs.map((img) => {
				const a = img.getAnimations()[0];
				return a ? Math.round(Number(a.currentTime ?? 0) / 50) : null;
			});
		});
		expect(timing).toHaveLength(2);
		expect(timing[0]).not.toBeNull();
		expect(timing[0]).toBe(timing[1]);
	});

	test('on the stage (#194) the outline goes around mascot and accessory together, and both stay on the panel', async ({ page }) => {
		await open(page);
		const staged = await page.evaluate(() => {
			const box = document.querySelector('#staged')?.shadowRoot?.querySelector<HTMLElement>('.k-mascot');
			const art = box?.querySelector<HTMLElement>('.art');
			const hat = art?.querySelector<HTMLImageElement>(':scope > img.accessory');
			if (!box || !art || !hat) throw new Error('no staged mascot with its accessory');
			const outer = box.getBoundingClientRect();
			const top = hat.getBoundingClientRect().top;
			return {
				accessory: box.dataset['accessory'] ?? null,
				loaded: hat.complete && hat.naturalWidth > 0,
				filter: getComputedStyle(art).filter,
				hatFilter: getComputedStyle(hat).filter,
				// the hat and its 2 px outline lie on the panel, below its 12 px room
				hatOnPanel: top - 2 >= outer.top + 12
			};
		});
		expect(staged).toMatchObject({ accessory: 'seasonal/deco-santa', loaded: true, hatFilter: 'none', hatOnPanel: true });
		expect(staged.filter).toContain('rgb(255, 255, 255) 1px 0px 0px');
		const pixels = await stagePixels(page, page.locator('#staged').locator('.k-mascot'), VIOLET, WHITE);
		expect(pixels.outline).toBeGreaterThan(0);
		expect(pixels.touching, 'art pixels on the stage').toBe(0);
	});

	test('Stuffy in costume (#283): the box and the panel grow with the picture, the outline goes around it', async ({ page }) => {
		await open(page);
		const sizes = await page.evaluate(() => {
			const box = (id: string) => document.querySelector(id)?.shadowRoot?.querySelector<HTMLElement>('.k-mascot');
			const [free, staged] = [box('#stuffy'), box('#staged-stuffy')];
			const [picture, onStage] = [free?.querySelector('img'), staged?.querySelector<HTMLImageElement>('.art > img')];
			if (!free || !staged || !picture || !onStage) throw new Error('no mascot in costume');
			const rect = (el: Element) => el.getBoundingClientRect();
			return {
				outfits: [free.dataset['outfit'], staged.dataset['outfit']],
				loaded: [picture, onStage].every((img) => img.complete && img.naturalWidth > 0),
				// art pixels: the box is as large as the picture, at a whole scale
				picture: [rect(picture).width / 6, rect(picture).height / 6],
				box: [rect(free).width / 6, rect(free).height / 6],
				grid: [Number(free.style.getPropertyValue('--cols')), Number(free.style.getPropertyValue('--rows'))],
				room: [rect(onStage).left - rect(staged).left, rect(staged).right - rect(onStage).right, rect(onStage).top - rect(staged).top]
			};
		});
		expect(sizes.outfits).toEqual(['outfits/stuffy-advent', 'outfits/stuffy-advent']);
		expect(sizes.loaded).toBe(true);
		expect(sizes.picture).toEqual(sizes.grid);
		expect(sizes.box).toEqual(sizes.grid);
		for (const room of sizes.room) expect(room, 'the outline and the room of the panel').toBeGreaterThanOrEqual(12 + 2);
		const pixels = await stagePixels(page, page.locator('#staged-stuffy').locator('.k-mascot'), VIOLET, WHITE);
		expect(pixels.outline).toBeGreaterThan(0);
		expect(pixels.touching, 'art pixels on the stage').toBe(0);
	});

	test('forced colours: the decoration and the accessories go, the season button stays with a visible edge', async ({ page }) => {
		await page.emulateMedia({ forcedColors: 'active' });
		await open(page);
		const d = await decor(page);
		expect(d.backdrop).toBe(false);
		expect(d.top).toBe(false);
		expect(d.hats.mochi).toBe(false);
		// a costume is the picture of the mascot itself: it stays, like all art
		expect(d.stuffy).toBe('/assets/code/outfits/stuffy-advent.svg');
		const trigger = await page.evaluate(() => {
			const t = document.querySelector('#toggle')?.shadowRoot?.querySelector<HTMLElement>('.k-theme-season .trigger');
			return t ? { display: getComputedStyle(t).display, border: getComputedStyle(t).borderTopStyle } : null;
		});
		expect(trigger?.display).not.toBe('none');
		expect(trigger?.border).toBe('solid');
	});

	test('the season card: keyboard, focus, Escape, and the switch hides every decoration', async ({ page }) => {
		await open(page);
		const trigger = page.locator('#toggle .k-theme-season .trigger');
		await expect(trigger).toHaveAccessibleName('Advent (season)');
		await expect(trigger).toHaveAttribute('aria-expanded', 'false');
		// a full control, at least the theme's tap target (44 px in every theme)
		const size = await trigger.boundingBox();
		expect(size?.height).toBeGreaterThanOrEqual(44);
		expect(size?.width).toBeGreaterThanOrEqual(44);
		await trigger.focus();
		await page.keyboard.press('Enter');
		const dialog = page.getByRole('dialog', { name: 'Advent (season)' });
		await expect(dialog).toBeVisible();
		await expect(dialog.getByRole('listitem')).toHaveText([
			'Advent counts down to Christmas: one more candle is lit each Sunday.',
			'Today: 3 of 4 candles.'
		]);
		const toggle = dialog.getByRole('switch', { name: 'Show decorations' });
		await expect(toggle).toBeFocused();
		await expect(toggle).toBeChecked();
		await page.keyboard.press('Space');
		await expect(toggle).not.toBeChecked();
		const d = await decor(page);
		expect(d.backdrop).toBe(false);
		expect(d.top).toBe(false);
		expect(d.hats.mochi).toBe(false);
		expect(d.stuffy).toBe('/assets/code/mascots/axo.svg');
		expect(await page.evaluate(() => (window as unknown as SeasonWindow).decorationEvents)).toEqual([false]);
		// The button stays, so the visitor can bring the decoration back.
		await page.keyboard.press('Escape');
		await expect(dialog).toBeHidden();
		await expect(trigger).toBeFocused();
		await page.keyboard.press('Enter');
		await page.keyboard.press('Space');
		expect((await decor(page)).backdrop).toBe(true);
		expect(await page.evaluate(() => (window as unknown as SeasonWindow).decorationEvents)).toEqual([false, true]);
	});

	test('the switch is remembered with a persist key', async ({ page }) => {
		await open(page, '?persist=season-test');
		await page.evaluate(() => localStorage.removeItem('season-test'));
		await page.locator('#toggle .k-theme-season .trigger').click();
		await page.getByRole('switch', { name: 'Show decorations' }).click();
		expect(await page.evaluate(() => localStorage.getItem('season-test'))).toBe('off');
		await open(page, '?persist=season-test');
		expect((await decor(page)).top).toBe(false);
		expect(await page.evaluate(() => (window as unknown as SeasonWindow).kern.season.get().decorations)).toBe(false);
		await page.evaluate(() => localStorage.removeItem('season-test'));
	});

	test('texts and names follow kern.themeTexts and kern.strings, and off removes everything', async ({ page }) => {
		await open(page);
		await page.evaluate(() => {
			const k = (window as unknown as SeasonWindow).kern;
			k.strings.set(k.strings.de);
			k.themeTexts.set(k.themeTexts.de);
		});
		const trigger = page.locator('#toggle .k-theme-season .trigger');
		await expect(trigger).toHaveAccessibleName('Advent (Saison)');
		await trigger.click();
		await expect(page.getByRole('switch', { name: 'Dekoration zeigen' })).toBeVisible();
		await expect(page.getByRole('dialog').getByRole('listitem').nth(1)).toHaveText('Heute: 3 von 4 Kerzen.');
		await page.evaluate(() => (window as unknown as SeasonWindow).kern.season.set('pride', { base: '/assets/code' }));
		await expect(trigger).toHaveAccessibleName('Pride (Saison)');
		await page.evaluate(() => (window as unknown as SeasonWindow).kern.season.set('off'));
		await expect(page.locator('#toggle .k-theme-season')).toHaveCount(0);
		const d = await decor(page);
		expect([d.backdrop, d.top, d.hats.stuffy]).toEqual([false, false, false]);
		expect(await page.evaluate(() => (window as unknown as SeasonWindow).kern.season.on('2026-12-06'))).toEqual({
			set: 'stNicholas',
			candles: 0
		});
	});

	test('reflows at 320 px: no horizontal scroll, the card fits', async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 640 });
		await open(page);
		await page.locator('#toggle .k-theme-season .trigger').click();
		const dialog = page.getByRole('dialog');
		await expect(dialog).toBeVisible();
		const box = await dialog.boundingBox();
		expect(box?.x).toBeGreaterThanOrEqual(0);
		expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(320);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
	});
});
