/**
 * Pixel check of the stage outline (#194) in a real browser: a screenshot of the stage box, decoded in the page
 * (createImageBitmap from the PNG bytes, no URL, so no CSP is involved), sorted into stage, outline and art pixels.
 * Used by sticker.spec.ts, mascot.spec.ts and tests/elements/season.spec.ts.
 */
import type { Locator, Page } from '@playwright/test';

export type Rgb = readonly [r: number, g: number, b: number];

export interface StagePixels {
	/** Pixels in exactly the stage colour. */
	stage: number;
	/** Pixels in exactly the outline colour. */
	outline: number;
	/** Everything else: the art (and any blend of stage and outline, which a crisp outline never makes). */
	art: number;
	/** Art pixels with a stage pixel as one of their eight neighbours: the art touches the stage there. */
	touching: number;
	/** The first few touching pixels as `x,y rgba(...)`, to see what went wrong. */
	samples: string[];
}

/** Sorts the pixels of `box` (a screenshot, animations off) into stage, outline and art. */
export async function stagePixels(page: Page, box: Locator, stage: Rgb, outline: Rgb): Promise<StagePixels> {
	const png = await box.screenshot({ animations: 'disabled' });
	return page.evaluate(
		async ({ bytes, s, o }) => {
			const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)], { type: 'image/png' }), {
				colorSpaceConversion: 'none',
				premultiplyAlpha: 'none'
			});
			const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
			const ctx = canvas.getContext('2d');
			if (ctx === null) throw new Error('no 2d context');
			ctx.drawImage(bitmap, 0, 0);
			const { data, width, height } = ctx.getImageData(0, 0, bitmap.width, bitmap.height);
			const kind = new Uint8Array(width * height);
			const counts = { stage: 0, outline: 0, art: 0, touching: 0, samples: [] as string[] };
			for (let i = 0; i < width * height; i += 1) {
				const [r, g, b] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];
				if (r === s[0] && g === s[1] && b === s[2]) {
					kind[i] = 0;
					counts.stage += 1;
				} else if (r === o[0] && g === o[1] && b === o[2]) {
					kind[i] = 1;
					counts.outline += 1;
				} else {
					kind[i] = 2;
					counts.art += 1;
				}
			}
			for (let y = 0; y < height; y += 1) {
				for (let x = 0; x < width; x += 1) {
					if (kind[y * width + x] !== 2) continue;
					let touches = false;
					for (let dy = -1; dy <= 1 && !touches; dy += 1) {
						for (let dx = -1; dx <= 1; dx += 1) {
							const nx = x + dx;
							const ny = y + dy;
							if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
							if (kind[ny * width + nx] === 0) {
								touches = true;
								break;
							}
						}
					}
					if (touches) {
						counts.touching += 1;
						const i = (y * width + x) * 4;
						if (counts.samples.length < 5) counts.samples.push(`${String(x)},${String(y)} rgba(${[...data.slice(i, i + 4)].join(', ')})`);
					}
				}
			}
			return counts;
		},
		{ bytes: [...png], s: stage, o: outline }
	);
}

/** Code's stage `#8b5cf6` and outline `#ffffff`. */
export const VIOLET: Rgb = [0x8b, 0x5c, 0xf6];
export const WHITE: Rgb = [0xff, 0xff, 0xff];
