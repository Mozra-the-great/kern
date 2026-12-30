/**
 * FileDrop as a Svelte component in a native form (#276). `index.html` has it outside of a form, so its native input is
 * joined to one through the `form` attribute. The custom element has its own spec (tests/elements/file-drop.spec.ts).
 */
import { expect, test } from '@playwright/test';

test('the native form agrees with the list of a FileDrop', async ({ page }) => {
	await page.goto('index.html');
	const drop = page.locator('.drop', { has: page.getByRole('button', { name: 'Fotos', exact: true }) });
	await drop.locator('input[type=file]').evaluate((input) => {
		const form = document.createElement('form');
		form.id = 'photos';
		document.body.append(form);
		input.setAttribute('form', form.id);
		input.setAttribute('name', 'photo');
	});
	const sent = (): Promise<string[]> =>
		page.evaluate(() =>
			new FormData(document.querySelector<HTMLFormElement>('#photos') ?? undefined)
				.getAll('photo')
				.map((value) => (value instanceof File ? value.name : value))
				.filter((name) => name !== '')
		);

	// Read in the same task as the drop, like a handler of `onfiles` does: Svelte has not flushed yet.
	const atOnce = await drop.evaluate((zone) => {
		const data = new DataTransfer();
		data.items.add(new File(['a'], 'a.png', { type: 'image/png' }));
		data.items.add(new File(['b'], 'b.png', { type: 'image/png' }));
		zone.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: data }));
		return new FormData(document.querySelector<HTMLFormElement>('#photos') ?? undefined).getAll('photo').length;
	});
	expect(atOnce).toBe(2);
	const list = page.getByRole('list', { name: 'Gewählte Fotos' });
	await expect(list.getByRole('listitem')).toHaveCount(2);
	expect(await sent()).toEqual(['a.png', 'b.png']);

	await page.evaluate(() => document.querySelector<HTMLFormElement>('#photos')?.reset());
	await expect(list).toHaveCount(0);
	expect(await sent()).toEqual([]);
});
