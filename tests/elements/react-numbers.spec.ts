import { expect, test } from './react-app.js';

// #260: <k-number-input> controlled by React 19 on every key: the value React writes back is no change from outside, another
// one is.

test.beforeEach(async ({ app }) => {
	await app.open(['numbers']);
});

test('the value React writes back while typing leaves the text and the caret alone', async ({ app }) => {
	const field = app.control('amount');
	await field.fill('');
	for (const [key, text, value] of [
		['1', '1', 1],
		['.', '1.', 1],
		['5', '1.5', 1.5],
		['0', '1.50', 1.5]
	] as const) {
		await field.press(key);
		await app.settle();
		await expect(field).toHaveValue(text);
		expect(await app.state('amount-state')).toBe(value);
	}
	await field.press('Home');
	await field.pressSequentially('24');
	await app.settle();
	await expect(field).toHaveValue('241.50');
	expect(await app.handled()).toEqual([]);
	await field.press('Tab');
	await app.settle();
	expect((await app.handled()).map((e) => e.detail)).toEqual([241.5]);
	await expect(field).toHaveValue('241.5');
});

test('another value from React wins over the typed text; leaving the field does not overwrite it', async ({ app, page }) => {
	const field = app.control('amount');
	for (const text of ['12', '12x']) {
		await field.fill('');
		await field.pressSequentially(text);
		await page.locator('#three').click();
		await expect(field).toHaveValue('3');
		await expect(field).toBeFocused();
		await field.press('Tab');
		await app.settle();
		expect(await app.prop('amount', 'value')).toBe(3);
		expect(await app.state('amount-state')).toBe(3);
	}
	expect(await app.handled()).toEqual([]);
});

test('readonly set by React during an edit shows the value, without an event', async ({ app, page }) => {
	const field = app.control('amount');
	await field.fill('');
	await field.pressSequentially('12abc');
	await page.locator('#lock').click();
	await expect(field).toHaveValue('12');
	await field.press('Tab');
	await app.settle();
	expect(await app.state('amount-state')).toBe(12);
	expect(await app.handled()).toEqual([]);
});
