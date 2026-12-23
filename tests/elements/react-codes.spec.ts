import { expect, test } from './react-app.js';

// #254 and #253 with React 19: `complete` of a controlled one-time code, and a fieldset React disables. React 19 treats
// `change` of a custom element like that of a native field: the state of the handler is rendered before dispatchEvent() returns.

test.beforeEach(async ({ app }) => {
	await app.open(['codes']);
});

for (const id of ['pin', 'code']) {
	test(`${id}: complete fires once for a code React keeps, not for one it clears or replaces in onchange`, async ({ app, page }) => {
		const type = async (code: string): Promise<unknown[][]> => {
			await app.reset();
			await app.control(id).focus();
			await page.keyboard.type(code);
			await app.settle();
			return (await app.handled()).filter((h) => h.source === id).map((h) => [h.type, h.detail]);
		};
		const changes = (code: string) => [1, 2, 3, 4].map((n) => ['change', code.slice(0, n)]);

		expect(await type('1111')).toEqual(changes('1111'));
		expect(await app.prop(id, 'value')).toBe('');
		const shown = () => page.locator(`#${id} input`).evaluateAll((all) => all.map((i) => (i as HTMLInputElement).value).join(''));
		expect(await shown()).toBe('');

		expect(await type('1234')).toEqual([...changes('1234'), ['complete', '1234']]);
		expect(await app.state('codes')).toMatchObject({ [id]: '1234' });

		for (let i = 0; i < 4; i++) await page.keyboard.press('Backspace');
		await app.settle();
		expect(await type('2222')).toEqual(changes('2222'));
		expect(await app.prop(id, 'value')).toBe('3333');
		expect(await shown()).toBe('3333');
	});
}

test('a fieldset disabled by React disables the inner controls, fires nothing and leaves the own `disabled` alone', async ({
	app,
	page
}) => {
	const inner = () =>
		page.evaluate(() =>
			['pin', 'code', 'locked'].map((id) => {
				const el = document.getElementById(id) as HTMLElement & { disabled: boolean };
				return [id, el.shadowRoot?.querySelector('input')?.disabled, el.disabled];
			})
		);
	for (const busy of [true, false]) {
		await page.locator('#busy').click();
		await app.settle();
		expect(await inner()).toEqual([
			['pin', busy, false],
			['code', busy, false],
			['locked', true, true]
		]);
	}
	expect(await app.events()).toEqual([]);
});
