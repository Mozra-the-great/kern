<svelte:options
	customElement={{
		props: {
			items: { type: 'Array' },
			actionsInMenu: { type: 'Boolean', attribute: 'actions-in-menu' },
			label: { type: 'String' },
			menuLabel: { type: 'String', attribute: 'menu-label' }
		}
	}}
/>

<script lang="ts">
	/**
	 * @prop items {readonly NavbarItem[]}
	 * @prop actionsInMenu Below the 720 px breakpoint, the `actions` slot moves into the menu panel, under the links; the menu button then shows even without `items`.
	 * @method close {(): void} Closes the menu panel of narrow widths (e.g. from the click handler of an action in it); does nothing while it is closed. Fires no event.
	 */
	import Navbar from '../lib/components/Navbar.svelte';
	import { hasSlot } from './form.js';
	/* items: JSON list of { label, href, current? }, optional: without items (missing or []) only the brand and actions
	 * render, no menu button and no nav (unless actions-in-menu puts the actions in the menu). Slots: brand, actions. */
	let { items = [], actionsInMenu = false, label, menuLabel } = $props();
	const host = $host();
	const brand = hasSlot(host, 'brand');
	const actions = hasSlot(host, 'actions');
	let navbar: ReturnType<typeof Navbar> | undefined = $state();
	Object.defineProperty(host, 'close', {
		value: () => navbar?.close(),
		configurable: true,
		writable: true
	});
</script>

{#snippet brandS()}{#if brand}<slot name="brand" />{/if}{/snippet}
{#snippet actionsS()}{#if actions}<slot name="actions" />{/if}{/snippet}
<Navbar
	bind:this={navbar}
	{items}
	{actionsInMenu}
	{label}
	{menuLabel}
	brand={brand ? brandS : undefined}
	actions={actions ? actionsS : undefined}
/>
