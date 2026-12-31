/**
 * Sticker (#182) in a real browser, against the built <k-sticker>: integer scale (also on phones), crisp
 * rendering, decorative vs labelled, nothing focusable, still (no animation, whatever the motion setting), the
 * art's own colours in every theme, and a strict CSP (same-origin files, no data: URIs, no violations).
 */
import { expect, test, type Page } from '@playwright/test';
import { STICKER_NAMES } from '../../src/lib/components/stickers.js';
import { stagePixels, VIOLET, WHITE } from './stage-pixels.js';

interface Snapshot {
	sticker: string | null;
	src: string | null;
	alt: string | null;
	hidden: string | null;
	width: number;
	height: number;
	imgWidth: string | null;
	imgHeight: string | null;
	rendering: string;
	animations: number;
	loaded: boolean;
	focusable: number;
	text: string;
}

async function open(page: Page): Promise<void> {
	await page.goto('/tests/mascot/pages/sticker.html');
	await page.waitForFunction(() => (window as unknown as { ready?: boolean }).ready === true);
}

async function snap(page: Page, id: string): Promise<Snapshot> {
	return page.evaluate((elementId) => {
		const host = document.getElementById(elementId);
		const box = host?.shadowRoot?.querySelector<HTMLElement>('.k-sticker');
		if (!host || !box) throw new Error(`no sticker #${elementId}`);
		const img = box.querySelector('img');
		const rect = box.getBoundingClientRect();
		return {
			sticker: box.dataset['sticker'] ?? null,
			src: img?.getAttribute('src') ?? null,
			alt: img?.getAttribute('alt') ?? null,
			hidden: img?.getAttribute('aria-hidden') ?? null,
			width: rect.width,
			height: rect.height,
			imgWidth: img?.getAttribute('width') ?? null,
			imgHeight: img?.getAttribute('height') ?? null,
			rendering: img ? getComputedStyle(img).imageRendering : '',
			animations: img?.getAnimations().length ?? 0,
			loaded: !!img && img.complete && img.naturalWidth > 0,
			focusable: box.querySelectorAll('a, button, input, [tabindex]').length,
			text: (box.textContent ?? '').trim()
		};
	}, id);
}

async function add(page: Page, attrs: Record<string, string>): Promise<string> {
	return page.evaluate((attributes) => {
		const el = document.createElement('k-sticker');
		const id = `s${String(document.querySelectorAll('k-sticker').length)}`;
		el.id = id;
		for (const [k, v] of Object.entries(attributes)) el.setAttribute(k, v);
		document.body.prepend(el);
		return id;
	}, attrs);
}

test('draws the svg file decoratively at an integer scale, crisp and still', async ({ page }) => {
	await open(page);
	await expect.poll(async () => (await snap(page, 'main')).loaded).toBe(true);
	const s = await snap(page, 'main');
	expect(s).toMatchObject({
		sticker: 'qr',
		src: '/assets/code/tool-stickers/sticker-qr.svg',
		alt: '',
		hidden: 'true',
		text: '',
		focusable: 0,
		animations: 0
	});
	// A sticker is 16 x 16 art pixels; scale 6 → 96 x 96, reserved by attributes and CSS.
	expect([s.imgWidth, s.imgHeight, s.width, s.height]).toEqual(['96', '96', 96, 96]);
	expect(s.rendering).toMatch(/pixelated|crisp-edges/);
});

test('a label makes it a named image', async ({ page }) => {
	await open(page);
	const s = await snap(page, 'named');
	expect([s.alt, s.hidden]).toEqual(['Merge PDFs', null]);
	await expect(page.getByRole('img', { name: 'Merge PDFs' })).toBeVisible();
	// The decorative one is not in the accessibility tree.
	await expect(page.getByRole('img')).toHaveCount(1);
});

test('cuts fractional and invalid scales to whole pixels, default scale 3', async ({ page }) => {
	await open(page);
	const fractional = await snap(page, await add(page, { name: 'qr', base: '/assets/code', scale: '5.8' }));
	expect([fractional.imgWidth, fractional.width]).toEqual(['80', 80]);
	const invalid = await snap(page, await add(page, { name: 'qr', base: '/assets/code', scale: '-2' }));
	expect([invalid.imgWidth, invalid.width]).toEqual(['16', 16]);
	const fallback = await snap(page, await add(page, { name: 'qr', base: '/assets/code' }));
	expect(fallback.width).toBe(48);
});

test('uses the compact scale on phones', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 812 });
	await open(page);
	const s = await snap(page, 'main');
	// compact-scale 3 → 48 x 48; the attributes keep the desktop size, CSS draws the box.
	expect([s.width, s.height]).toEqual([48, 48]);
	expect(s.imgWidth).toBe('96');
});

test('draws nothing for an unknown name and nothing without a source', async ({ page }) => {
	await open(page);
	const unknown = await snap(page, await add(page, { name: 'mascots/axo', base: '/assets/code' }));
	expect([unknown.src, unknown.sticker, unknown.width]).toEqual([null, null, 0]);
	const bare = await snap(page, await add(page, { name: 'qr' }));
	expect([bare.src, bare.sticker]).toEqual([null, 'qr']);
});

test('keeps the art in its own colours in every theme: no filter, blend or opacity from a token', async ({ page }) => {
	await open(page);
	await expect.poll(async () => (await snap(page, 'main')).loaded).toBe(true);
	const look = (): Promise<string[]> =>
		page.evaluate(() => {
			const img = document.getElementById('main')?.shadowRoot?.querySelector('img');
			const box = document.getElementById('main')?.shadowRoot?.querySelector('.k-sticker');
			if (!img || !box) throw new Error('no sticker');
			const style = getComputedStyle(img);
			return [style.filter, style.mixBlendMode, style.opacity, style.imageRendering, String(box.getBoundingClientRect().width)];
		});
	const first = await look();
	expect(first.slice(0, 3)).toEqual(['none', 'normal', '1']);
	for (const theme of ['code-light', 'flower', 'pop-dark', 'line-light']) {
		await page.evaluate((t) => (document.documentElement.dataset['theme'] = t), theme);
		expect(await look()).toEqual(first);
	}
});

test.describe('on the stage (#194)', () => {
	/** The stage box of a sticker: its size, ground and the filter on the art. */
	const look = (page: Page, id: string): Promise<{ width: number; height: number; background: string; filter: string; radius: string }> =>
		page.evaluate((elementId) => {
			const box = document.getElementById(elementId)?.shadowRoot?.querySelector<HTMLElement>('.k-sticker');
			const img = box?.querySelector('img');
			if (!box || !img) throw new Error(`no sticker #${elementId}`);
			const rect = box.getBoundingClientRect();
			const style = getComputedStyle(box);
			return {
				width: rect.width,
				height: rect.height,
				background: style.backgroundColor,
				filter: getComputedStyle(img).filter,
				radius: style.borderTopLeftRadius
			};
		}, id);
	const loaded = (page: Page, id: string): Promise<void> => expect.poll(async () => (await snap(page, id)).loaded).toBe(true);

	test('Code: the violet panel and a 2px white outline around the art, which keeps its integer size', async ({ page }) => {
		await open(page);
		const id = await add(page, { name: 'qr', base: '/assets/code', scale: '6', stage: '' });
		await loaded(page, id);
		const s = await snap(page, id);
		// A sticker at scale 6 is 96 px; the stage adds 12 px of room plus the 2 px outline on each side.
		expect([s.imgWidth, s.imgHeight]).toEqual(['96', '96']);
		const l = await look(page, id);
		expect([l.width, l.height]).toEqual([96 + 2 * 14, 96 + 2 * 14]);
		expect(l.background).toBe('rgb(139, 92, 246)');
		expect(l.radius).toBe('0px');
		// A 2px outline in two steps per direction (width-1 and 1): eight white shadows of 1px.
		expect(l.filter.match(/drop-shadow/g)).toHaveLength(8);
		for (const offset of ['1px 0px', '-1px 0px', '0px 1px', '0px -1px']) expect(l.filter).toContain(`rgb(255, 255, 255) ${offset} 0px`);
		// Still a decorative picture: nothing to focus, nothing to read, no animation.
		expect([s.focusable, s.text, s.animations, s.hidden]).toEqual([0, '', 0, 'true']);
	});

	test('Code: crisp at integer scales, and no art pixel of any of the 42 stickers touches the stage', async ({ page }) => {
		await open(page);
		const cases: [string, string][] = [
			...STICKER_NAMES.map((name): [string, string] => [name, '4']),
			['qr', '6'],
			['diff', '3'],
			['json', '1']
		];
		for (const [name, scale] of cases) {
			const id = await add(page, { name, base: '/assets/code', scale, stage: '' });
			await loaded(page, id);
			const box = page.locator(`#${id}`).locator('.k-sticker');
			const pixels = await stagePixels(page, box, VIOLET, WHITE);
			expect(pixels.outline, `${name} at ${scale}`).toBeGreaterThan(0);
			expect(pixels.art, `${name} at ${scale}`).toBeGreaterThan(0);
			expect(pixels.touching, `${name} at ${scale}: art pixels on the stage ${pixels.samples.join(' | ')}`).toBe(0);
		}
	});

	test('the pixel check sees the art on the stage when the outline is off', async ({ page }) => {
		await open(page);
		await page.evaluate(() => document.documentElement.style.setProperty('--k-stage-outline-w', '0px'));
		const id = await add(page, { name: 'qr', base: '/assets/code', scale: '6', stage: '' });
		await loaded(page, id);
		const pixels = await stagePixels(page, page.locator(`#${id}`).locator('.k-sticker'), VIOLET, WHITE);
		expect(pixels.touching).toBeGreaterThan(0);
	});

	test('any whole-pixel outline width from 1 to 4 closes around the art, even at scale 1', async ({ page }) => {
		await open(page);
		const id = await add(page, { name: 'json', base: '/assets/code', scale: '1', stage: '' });
		await loaded(page, id);
		for (const width of [1, 3, 4]) {
			await page.evaluate((w) => document.documentElement.style.setProperty('--k-stage-outline-w', `${String(w)}px`), width);
			const pixels = await stagePixels(page, page.locator(`#${id}`).locator('.k-sticker'), VIOLET, WHITE);
			expect(pixels.touching, `${String(width)}px: ${pixels.samples.join(' | ')}`).toBe(0);
			// 16 art pixels at scale 1: the box grows by the width on each side.
			expect((await look(page, id)).width).toBe(16 + 2 * (12 + width));
		}
	});

	test('without stage nothing changes: no panel, no filter, the art box only', async ({ page }) => {
		await open(page);
		await loaded(page, 'main');
		const l = await page.evaluate(() => {
			const box = document.getElementById('main')?.shadowRoot?.querySelector('.k-sticker');
			const img = box?.querySelector('img');
			if (!box || !img) throw new Error('no sticker');
			return [getComputedStyle(box).backgroundColor, getComputedStyle(img).filter, box.getBoundingClientRect().width];
		});
		expect(l).toEqual(['rgba(0, 0, 0, 0)', 'none', 96]);
	});

	test('the other themes: their stage colour and no outline (their designs have none)', async ({ page }) => {
		await open(page);
		const id = await add(page, { name: 'qr', base: '/assets/code', scale: '4', stage: '' });
		await loaded(page, id);
		const expected: Record<string, string> = {
			flower: 'rgb(246, 240, 224)',
			'flower-wald': 'rgb(246, 240, 224)',
			pop: 'rgb(16, 169, 22)',
			'pop-dark': 'rgb(16, 169, 22)'
		};
		for (const [theme, background] of Object.entries(expected)) {
			await page.evaluate((t) => (document.documentElement.dataset['theme'] = t), theme);
			const l = await look(page, id);
			expect(l.background, theme).toBe(background);
			// A 0px outline: the shadows lie under the art and paint nothing; the box is art plus the 12 px room.
			expect(l.filter, theme).not.toMatch(/[1-9]\d*px/);
			expect(l.width, theme).toBe(64 + 2 * 12);
		}
		// Line has no stage of its own: the sunken ground.
		await page.evaluate(() => (document.documentElement.dataset['theme'] = 'line-light'));
		const line = await look(page, id);
		const sunken = await page.evaluate(() => {
			const probe = document.createElement('div');
			probe.style.backgroundColor = 'var(--k-bg-sunken)';
			document.body.append(probe);
			const value = getComputedStyle(probe).backgroundColor;
			probe.remove();
			return value;
		});
		expect(line.background).toBe(sunken);
	});

	test('print: no panel and no outline', async ({ page }) => {
		await open(page);
		const id = await add(page, { name: 'qr', base: '/assets/code', scale: '4', stage: '' });
		await loaded(page, id);
		await page.emulateMedia({ media: 'print' });
		const l = await look(page, id);
		expect([l.background, l.filter]).toEqual(['rgba(0, 0, 0, 0)', 'none']);
	});

	test('forced colours: the panel is Canvas and the outline the system text colour', async ({ page }) => {
		await page.emulateMedia({ forcedColors: 'active', colorScheme: 'dark' });
		await open(page);
		const id = await add(page, { name: 'qr', base: '/assets/code', scale: '4', stage: '' });
		await loaded(page, id);
		const [canvas, text] = await page.evaluate(() => {
			const probe = document.createElement('div');
			document.body.append(probe);
			probe.style.color = 'Canvas';
			const c = getComputedStyle(probe).color;
			probe.style.color = 'CanvasText';
			const t = getComputedStyle(probe).color;
			probe.remove();
			return [c, t];
		});
		const l = await look(page, id);
		expect(l.background).toBe(canvas);
		expect(l.filter).toContain(`${text} 1px 0px 0px`);
	});
});

test('works under a strict CSP: same-origin files, no data: URIs, no violations', async ({ page }) => {
	await open(page);
	await page.waitForFunction(() =>
		[...document.querySelectorAll('k-sticker')].every((m) => {
			const img = m.shadowRoot?.querySelector('img');
			return !!img && img.complete && img.naturalWidth > 0;
		})
	);
	const result = await page.evaluate(() => {
		const w = window as unknown as { violations: string[]; errors: string[] };
		const srcs = [...document.querySelectorAll('k-sticker')].map((m) => m.shadowRoot?.querySelector('img')?.src ?? '');
		return { violations: w.violations, errors: w.errors, srcs, sameOrigin: srcs.every((s) => new URL(s).origin === location.origin) };
	});
	expect(result.violations).toEqual([]);
	expect(result.errors).toEqual([]);
	expect(result.sameOrigin).toBe(true);
	expect(result.srcs.some((s) => s.startsWith('data:'))).toBe(false);
});
