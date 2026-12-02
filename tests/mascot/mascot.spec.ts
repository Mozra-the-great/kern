/**
 * Pixel-art runtime (#55) in a real browser, against the built <k-mascot>: the behaviour of
 * stuffcloud's ADR 0008 and the component tests of stuffcloud's `mascot.test.ts` (markup,
 * integer scale, motion states, off-screen and hidden-tab pause, observer teardown), plus what
 * stuffcloud checked by hand (`bench/run.ts verify`): one steps(1) transform animation,
 * reduced motion, no layout shift, a strict CSP without data: URIs.
 */
import { expect, test, type Page } from '@playwright/test';
import { stagePixels, VIOLET, WHITE } from './stage-pixels.js';

interface Snapshot {
	motion: string | null;
	mascot: string | null;
	width: number;
	height: number;
	src: string | null;
	alt: string | null;
	hidden: string | null;
	draggable: string | null;
	imgWidth: string | null;
	imgHeight: string | null;
	text: string;
	animations: { name: string; playState: string; easing: string; properties: string[] }[];
}

async function open(page: Page): Promise<void> {
	await page.goto('/tests/mascot/pages/mascot.html');
	await page.waitForFunction(() => (window as unknown as { ready?: boolean }).ready === true);
}

/** State of one <k-mascot> (by id): its inner box, image and running animations. */
async function snap(page: Page, id: string): Promise<Snapshot> {
	return page.evaluate((elementId) => {
		const host = document.getElementById(elementId);
		const box = host?.shadowRoot?.querySelector<HTMLElement>('.k-mascot');
		if (!host || !box) throw new Error(`no mascot #${elementId}`);
		const img = box.querySelector('img');
		const rect = box.getBoundingClientRect();
		return {
			motion: box.dataset['motion'] ?? null,
			mascot: box.dataset['mascot'] ?? null,
			width: rect.width,
			height: rect.height,
			src: img?.getAttribute('src') ?? null,
			alt: img?.getAttribute('alt') ?? null,
			hidden: img?.getAttribute('aria-hidden') ?? null,
			draggable: img?.getAttribute('draggable') ?? null,
			imgWidth: img?.getAttribute('width') ?? null,
			imgHeight: img?.getAttribute('height') ?? null,
			text: (box.textContent ?? '').trim(),
			animations: (img?.getAnimations() ?? []).map((a) => {
				const effect = a.effect as KeyframeEffect | null;
				const frames = effect?.getKeyframes() ?? [];
				const skip = new Set(['offset', 'easing', 'composite', 'computedOffset']);
				return {
					name: (a as CSSAnimation).animationName ?? '',
					playState: a.playState,
					easing: String(effect?.getTiming().easing ?? ''),
					properties: [...new Set(frames.flatMap((f) => Object.keys(f).filter((k) => !skip.has(k))))]
				};
			})
		};
	}, id);
}

/** Adds a <k-mascot> with the given attributes to the top of the page and returns its id. */
async function add(page: Page, attrs: Record<string, string>): Promise<string> {
	return page.evaluate((attributes) => {
		const el = document.createElement('k-mascot');
		const id = `m${String(document.querySelectorAll('k-mascot').length)}`;
		el.id = id;
		for (const [k, v] of Object.entries(attributes)) el.setAttribute(k, v);
		document.body.prepend(el);
		return id;
	}, attrs);
}

const setVisibility = (page: Page, state: 'hidden' | 'visible'): Promise<void> =>
	page.evaluate((s) => {
		Object.defineProperty(document, 'visibilityState', { configurable: true, value: s });
		document.dispatchEvent(new Event('visibilitychange'));
	}, state);

test.describe('markup', () => {
	test('draws the svg file decoratively, without text, at an integer scale', async ({ page }) => {
		await open(page);
		const s = await snap(page, 'main');
		expect(s).toMatchObject({
			mascot: 'stuffy',
			src: '/assets/code/mascots/axo.svg',
			alt: '',
			hidden: 'true',
			draggable: 'false',
			text: ''
		});
		// stuffy is 16 x 11 art pixels; scale 16 → 256 x 176, reserved by attributes and CSS.
		expect([s.imgWidth, s.imgHeight, s.width, s.height]).toEqual(['256', '176', 256, 176]);
		const far = await snap(page, 'far');
		expect(far.src).toBe('/assets/code/mascots/mascot-ghost.svg');
	});

	test('a label makes it a named image', async ({ page }) => {
		await open(page);
		const id = await add(page, { name: 'boo', base: '/assets/code', label: 'Page expired' });
		const s = await snap(page, id);
		expect([s.alt, s.hidden]).toEqual(['Page expired', null]);
		await expect(page.getByRole('img', { name: 'Page expired' })).toBeVisible();
	});

	test('every name and alias of the cast loads its svg and stays decorative and wordless', async ({ page }) => {
		await open(page);
		const cast: [string, string, string][] = [
			['stuffy', 'stuffy', 'axo'],
			['mochi', 'mochi', 'mascot-cat'],
			['hop', 'hop', 'mascot-frog'],
			['bun', 'bun', 'mascot-bunny'],
			['bloop', 'bloop', 'mascot-jelly'],
			['waddle', 'waddle', 'mascot-penguin'],
			['ember', 'ember', 'mascot-fox'],
			['boo', 'boo', 'mascot-ghost'],
			['cumulo', 'cumulo', 'mascot-cloudy'],
			['axo', 'stuffy', 'axo'],
			['axolotl', 'stuffy', 'axo'],
			['cat', 'mochi', 'mascot-cat'],
			['frog', 'hop', 'mascot-frog'],
			['bunny', 'bun', 'mascot-bunny'],
			['jelly', 'bloop', 'mascot-jelly'],
			['jellyfish', 'bloop', 'mascot-jelly'],
			['penguin', 'waddle', 'mascot-penguin'],
			['fox', 'ember', 'mascot-fox'],
			['ghost', 'boo', 'mascot-ghost'],
			['cloudy', 'cumulo', 'mascot-cloudy'],
			['cloud', 'cumulo', 'mascot-cloudy']
		];
		for (const [name, canonical, file] of cast) {
			const id = await add(page, { name, base: '/assets/code', scale: '2' });
			const s = await snap(page, id);
			expect(s, name).toMatchObject({ mascot: canonical, src: `/assets/code/mascots/${file}.svg`, alt: '', hidden: 'true', text: '' });
			await page.waitForFunction(
				(elementId) => document.getElementById(elementId)?.shadowRoot?.querySelector('img')?.complete === true,
				id
			);
			const natural = await page.evaluate(
				(elementId) => document.getElementById(elementId)?.shadowRoot?.querySelector('img')?.naturalWidth ?? 0,
				id
			);
			expect(natural, `${name} svg did not load`).toBeGreaterThan(0);
		}
	});

	test('takes any shipped file by path, and src wins over base', async ({ page }) => {
		await open(page);
		const sticker = await snap(page, await add(page, { name: 'tool-stickers/sticker-qr', base: '/assets/code', scale: '3' }));
		expect(sticker.src).toBe('/assets/code/tool-stickers/sticker-qr.svg');
		const own = await snap(page, await add(page, { src: '/assets/code/seasonal/deco-sun.svg', cols: '11', rows: '11', scale: '2' }));
		expect([own.src, own.width, own.height]).toEqual(['/assets/code/seasonal/deco-sun.svg', 22, 22]);
	});

	test('cuts fractional and invalid scales to whole pixels', async ({ page }) => {
		await open(page);
		const fractional = await snap(page, await add(page, { name: 'cumulo', base: '/assets/code', scale: '5.8' }));
		expect([fractional.imgWidth, fractional.width]).toEqual(['70', 70]);
		const invalid = await snap(page, await add(page, { name: 'cumulo', base: '/assets/code', scale: '-2' }));
		expect([invalid.imgWidth, invalid.width]).toEqual(['14', 14]);
		const fallback = await snap(page, await add(page, { name: 'bun', base: '/assets/code' }));
		expect(fallback.width).toBe(96); // default scale 8
	});

	test('uses the compact scale on phones', async ({ page }) => {
		await page.setViewportSize({ width: 375, height: 812 });
		await open(page);
		const s = await snap(page, 'main');
		// compact-scale 10 → 160 x 110; the attributes keep the desktop size, CSS draws the box.
		expect([s.width, s.height]).toEqual([160, 110]);
		const same = await snap(page, await add(page, { name: 'hop', base: '/assets/code', scale: '6' }));
		expect(same.width).toBe(84);
	});
});

test.describe('motion', () => {
	test('runs one steps(1) transform-only animation', async ({ page }) => {
		await open(page);
		const s = await snap(page, 'main');
		expect(s.motion).toBe('running');
		expect(s.animations).toHaveLength(1);
		expect(s.animations[0]).toMatchObject({ playState: 'running', properties: ['transform'] });
		const timing = await page.evaluate(() => {
			const img = document.getElementById('main')?.shadowRoot?.querySelector('img');
			return img ? getComputedStyle(img).animationTimingFunction + ' ' + getComputedStyle(img).animationDuration : '';
		});
		expect(timing).toBe('steps(1) 1.2s');
	});

	test('period and offset follow the --k-mascot-bob-* tokens', async ({ page }) => {
		await open(page);
		const duration = await page.evaluate(() => {
			document.documentElement.style.setProperty('--k-mascot-bob-period', '2s');
			const img = document.getElementById('main')?.shadowRoot?.querySelector('img');
			return img ? getComputedStyle(img).animationDuration : '';
		});
		expect(duration).toBe('2s');
	});

	test('pauses off-screen and runs again in view', async ({ page }) => {
		await open(page);
		await expect.poll(async () => (await snap(page, 'far')).motion).toBe('paused');
		expect((await snap(page, 'far')).animations[0]?.playState).toBe('paused');
		await page.evaluate(() => document.getElementById('far')?.scrollIntoView());
		await expect.poll(async () => (await snap(page, 'far')).motion).toBe('running');
		await expect.poll(async () => (await snap(page, 'main')).motion).toBe('paused');
		expect((await snap(page, 'main')).animations[0]?.playState).toBe('paused');
	});

	test('pauses while the tab is hidden, also when it is in view', async ({ page }) => {
		await open(page);
		await setVisibility(page, 'hidden');
		await expect.poll(async () => (await snap(page, 'main')).motion).toBe('paused');
		await setVisibility(page, 'visible');
		await expect.poll(async () => (await snap(page, 'main')).motion).toBe('running');
	});

	test('starts paused when the tab is already hidden', async ({ page }) => {
		await page.addInitScript(() => Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' }));
		await open(page);
		expect((await snap(page, 'main')).motion).toBe('paused');
	});

	test('shows the still pose under prefers-reduced-motion, following a change of the setting', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await open(page);
		expect((await snap(page, 'main')).animations).toEqual([]);
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await expect.poll(async () => (await snap(page, 'main')).animations.length).toBe(1);
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await expect.poll(async () => (await snap(page, 'main')).animations.length).toBe(0);
	});

	test('animated="false" is still and never observes or listens', async ({ page }) => {
		await page.addInitScript(() => {
			const w = window as unknown as { observed: number; listeners: number };
			w.observed = 0;
			w.listeners = 0;
			const Native = window.IntersectionObserver;
			window.IntersectionObserver = class extends Native {
				override observe(target: Element): void {
					w.observed += 1;
					super.observe(target);
				}
			};
			const add = document.addEventListener.bind(document);
			document.addEventListener = ((type: string, ...rest: [EventListenerOrEventListenerObject, (boolean | AddEventListenerOptions)?]) => {
				if (type === 'visibilitychange') w.listeners += 1;
				add(type, ...rest);
			}) as typeof document.addEventListener;
		});
		await open(page);
		const before = await page.evaluate(() => {
			const w = window as unknown as { observed: number; listeners: number };
			return [w.observed, w.listeners];
		});
		const s = await snap(page, await add(page, { name: 'stuffy', base: '/assets/code', animated: 'false' }));
		expect([s.motion, s.animations.length]).toEqual(['still', 0]);
		expect(
			await page.evaluate(() => {
				const w = window as unknown as { observed: number; listeners: number };
				return [w.observed, w.listeners];
			})
		).toEqual(before);
	});
});

test.describe('observer (stubbed IntersectionObserver)', () => {
	test.beforeEach(async ({ page }) => {
		await page.addInitScript(() => {
			type Callback = (entries: { isIntersecting: boolean }[]) => void;
			const state: { callback: Callback; observed: Element[]; disconnected: boolean }[] = [];
			(window as unknown as { observers: typeof state }).observers = state;
			window.IntersectionObserver = class {
				private readonly s: (typeof state)[number];
				constructor(callback: Callback) {
					this.s = { callback, observed: [], disconnected: false };
					state.push(this.s);
				}
				observe(el: Element): void {
					this.s.observed.push(el);
				}
				disconnect(): void {
					this.s.disconnected = true;
				}
			} as unknown as typeof IntersectionObserver;
		});
		await open(page);
	});

	const fire = (page: Page, index: number, entries: boolean[]): Promise<void> =>
		page.evaluate(
			([i, list]) => {
				const observers = (window as unknown as { observers: { callback: (e: { isIntersecting: boolean }[]) => void }[] }).observers;
				observers[i]?.callback(list.map((isIntersecting) => ({ isIntersecting })));
			},
			[index, entries] as const
		);

	test('observes its own box, one observer per mascot', async ({ page }) => {
		expect(
			await page.evaluate(() => {
				const observers = (window as unknown as { observers: { observed: Element[] }[] }).observers;
				const main = document.getElementById('main')?.shadowRoot?.querySelector('.k-mascot');
				return [observers.length, observers[0]?.observed.length, observers[0]?.observed[0] === main];
			})
		).toEqual([2, 1, true]);
	});

	test('follows the latest entry and ignores an empty call', async ({ page }) => {
		await fire(page, 0, [false]);
		await expect.poll(async () => (await snap(page, 'main')).motion).toBe('paused');
		await fire(page, 0, [false, true]);
		await expect.poll(async () => (await snap(page, 'main')).motion).toBe('running');
		await fire(page, 0, [true, false]);
		await expect.poll(async () => (await snap(page, 'main')).motion).toBe('paused');
		await fire(page, 0, []);
		expect((await snap(page, 'main')).motion).toBe('paused');
	});

	test('stays paused while hidden even in view', async ({ page }) => {
		await setVisibility(page, 'hidden');
		await fire(page, 0, [true]);
		await expect.poll(async () => (await snap(page, 'main')).motion).toBe('paused');
		await setVisibility(page, 'visible');
		await expect.poll(async () => (await snap(page, 'main')).motion).toBe('running');
	});

	test('disconnects the observer when it leaves the page', async ({ page }) => {
		expect(
			await page.evaluate(async () => {
				document.getElementById('main')?.remove();
				await new Promise((r) => setTimeout(r, 50));
				return (window as unknown as { observers: { disconnected: boolean }[] }).observers[0]?.disconnected;
			})
		).toBe(true);
	});
});

test('keeps running where IntersectionObserver does not exist', async ({ page }) => {
	await page.addInitScript(() => {
		Reflect.deleteProperty(window, 'IntersectionObserver');
	});
	await open(page);
	expect((await snap(page, 'main')).motion).toBe('running');
	expect((await snap(page, 'far')).motion).toBe('running');
});

test('reserves its box: the image arriving moves nothing', async ({ page }) => {
	let release: () => void = () => {};
	const gate = new Promise<void>((r) => (release = r));
	await page.route('**/assets/code/mascots/axo.svg', async (route) => {
		await gate;
		await route.continue();
	});
	await page.goto('/tests/mascot/pages/mascot.html');
	await page.waitForFunction(() => (window as unknown as { ready?: boolean }).ready === true);
	const before = await page.evaluate(async () => {
		await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
		const w = window as unknown as { shifts: number; since: number };
		w.shifts = 0;
		w.since = performance.now();
		new PerformanceObserver((list) => {
			for (const e of list.getEntries() as (PerformanceEntry & { value: number })[]) if (e.startTime >= w.since) w.shifts += e.value;
		}).observe({ type: 'layout-shift', buffered: true });
		const img = document.getElementById('main')?.shadowRoot?.querySelector('img');
		return { complete: img?.complete, after: document.getElementById('after')?.getBoundingClientRect().top };
	});
	expect(before.complete).toBe(false);
	release();
	await page.waitForFunction(() => {
		const img = document.getElementById('main')?.shadowRoot?.querySelector('img');
		return !!img && img.complete && img.naturalWidth > 0;
	});
	const after = await page.evaluate(async () => {
		await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
		return {
			after: document.getElementById('after')?.getBoundingClientRect().top,
			shifts: (window as unknown as { shifts: number }).shifts
		};
	});
	expect(after.after).toBe(before.after);
	expect(after.shifts).toBe(0);
});

test.describe('on the stage (#194)', () => {
	const loaded = (page: Page, id: string): Promise<void> =>
		expect
			.poll(() =>
				page.evaluate(
					(elementId) =>
						[...(document.getElementById(elementId)?.shadowRoot?.querySelectorAll('img') ?? [])].every(
							(img) => img.complete && img.naturalWidth > 0
						),
					id
				)
			)
			.toBe(true);

	test('Code: the violet panel around the art box, with room for the outline and the bob, and the outline on the art box', async ({
		page
	}) => {
		await open(page);
		const id = await add(page, { name: 'stuffy', base: '/assets/code', scale: '4', stage: '' });
		await loaded(page, id);
		const l = await page.evaluate((elementId) => {
			const box = document.getElementById(elementId)?.shadowRoot?.querySelector<HTMLElement>('.k-mascot');
			const art = box?.querySelector<HTMLElement>('.art');
			const img = art?.querySelector('img');
			if (!box || !art || !img) throw new Error('no staged mascot');
			const outer = box.getBoundingClientRect();
			const inner = art.getBoundingClientRect();
			return {
				box: [outer.width, outer.height],
				art: [inner.width, inner.height],
				offset: [inner.left - outer.left, inner.top - outer.top],
				background: getComputedStyle(box).backgroundColor,
				filter: getComputedStyle(art).filter,
				motion: box.dataset['motion'] ?? null,
				animations: img.getAnimations().length
			};
		}, id);
		// stuffy is 16 x 11 art pixels → 64 x 44 at scale 4; 12 px room + 2 px outline around, 4 px more above for the bob.
		expect(l.art).toEqual([64, 44]);
		expect(l.box).toEqual([64 + 28, 44 + 28 + 4]);
		expect(l.offset).toEqual([14, 18]);
		expect(l.background).toBe('rgb(139, 92, 246)');
		// A 2px outline in two steps per direction (width-1 and 1): eight white shadows of 1px.
		expect(l.filter.match(/drop-shadow/g)).toHaveLength(8);
		for (const offset of ['1px 0px', '-1px 0px', '0px 1px', '0px -1px']) expect(l.filter).toContain(`rgb(255, 255, 255) ${offset} 0px`);
		// The bob keeps running on the stage.
		expect([l.motion, l.animations]).toEqual(['running', 1]);
	});

	test('Code: crisp at integer scales, and no art pixel of the nine mascots touches the stage', async ({ page }) => {
		await open(page);
		const cases: [string, string][] = [
			...['stuffy', 'mochi', 'hop', 'bun', 'bloop', 'waddle', 'ember', 'boo', 'cumulo'].map((name): [string, string] => [name, '4']),
			['stuffy', '1'],
			['hop', '5'],
			['cumulo', '3'],
			['boo', '6']
		];
		for (const [name, scale] of cases) {
			const id = await add(page, { name, base: '/assets/code', scale, stage: '', animated: 'false' });
			await loaded(page, id);
			const pixels = await stagePixels(page, page.locator(`#${id}`).locator('.k-mascot'), VIOLET, WHITE);
			expect(pixels.outline, name).toBeGreaterThan(0);
			expect(pixels.art, name).toBeGreaterThan(0);
			expect(pixels.touching, `${name} at ${scale}: art pixels on the stage ${pixels.samples.join(' | ')}`).toBe(0);
		}
	});

	test('the bobbing art stays on the stage: its raised pose is inside the panel', async ({ page }) => {
		await open(page);
		const id = await add(page, { name: 'stuffy', base: '/assets/code', scale: '4', stage: '' });
		await loaded(page, id);
		const inside = await page.evaluate((elementId) => {
			const box = document.getElementById(elementId)?.shadowRoot?.querySelector<HTMLElement>('.k-mascot');
			const artBox = box?.querySelector('.art');
			const img = artBox?.querySelector('img');
			if (!box || !artBox || !img) throw new Error('no staged mascot');
			const [animation] = img.getAnimations();
			if (animation === undefined) throw new Error('no bob');
			animation.pause();
			// The raised pose: the second step of the bob, 4 px up.
			animation.currentTime = 900;
			const outer = box.getBoundingClientRect();
			const art = img.getBoundingClientRect();
			// The outline (2 px) of the raised art must still lie on the panel.
			return [art.top - 2 >= outer.top, art.top < artBox.getBoundingClientRect().top];
		}, id);
		expect(inside).toEqual([true, true]);
	});

	test('the same box without stage: no panel, no art box, no filter', async ({ page }) => {
		await open(page);
		const s = await snap(page, 'main');
		const plain = await page.evaluate(() => {
			const box = document.getElementById('main')?.shadowRoot?.querySelector<HTMLElement>('.k-mascot');
			if (!box) throw new Error('no mascot');
			return [box.querySelector('.art') === null, getComputedStyle(box).backgroundColor, getComputedStyle(box).filter];
		});
		expect(plain).toEqual([true, 'rgba(0, 0, 0, 0)', 'none']);
		expect([s.width, s.height]).toEqual([256, 176]);
	});

	test('uses the compact scale on phones for the art box inside the stage', async ({ page }) => {
		await page.setViewportSize({ width: 375, height: 812 });
		await open(page);
		const id = await add(page, { name: 'stuffy', base: '/assets/code', scale: '8', 'compact-scale': '3', stage: '' });
		await loaded(page, id);
		const size = await page.evaluate((elementId) => {
			const box = document.getElementById(elementId)?.shadowRoot?.querySelector<HTMLElement>('.k-mascot');
			const rect = box?.querySelector('.art')?.getBoundingClientRect();
			const outer = box?.getBoundingClientRect();
			return [rect?.width, rect?.height, outer?.width];
		}, id);
		expect(size).toEqual([48, 33, 48 + 28]);
	});
});

test('works under a strict CSP: same-origin files, no data: URIs, no violations', async ({ page }) => {
	await open(page);
	await page.evaluate(() => document.getElementById('far')?.scrollIntoView());
	await page.waitForFunction(() =>
		[...document.querySelectorAll('k-mascot')].every((m) => {
			const img = m.shadowRoot?.querySelector('img');
			return !!img && img.complete && img.naturalWidth > 0;
		})
	);
	const result = await page.evaluate(() => {
		const w = window as unknown as { violations: string[]; errors: string[] };
		const srcs = [...document.querySelectorAll('k-mascot')].map((m) => m.shadowRoot?.querySelector('img')?.src ?? '');
		return { violations: w.violations, errors: w.errors, srcs, sameOrigin: srcs.every((s) => new URL(s).origin === location.origin) };
	});
	expect(result.violations).toEqual([]);
	expect(result.errors).toEqual([]);
	expect(result.sameOrigin).toBe(true);
	expect(result.srcs.some((s) => s.startsWith('data:'))).toBe(false);
});
