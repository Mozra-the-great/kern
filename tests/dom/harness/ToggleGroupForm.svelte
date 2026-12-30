<script lang="ts">
	// ToggleGroup in a form of the same component. Svelte handles delegated events at the mount target, so a listener on this
	// form runs before them: a test that mounts the group into a form does not notice (tests/dom/togglegroup.test.ts).
	import ToggleGroup, { type ToggleOption } from '../../../src/lib/components/ToggleGroup.svelte';

	interface Props {
		options: readonly ToggleOption[];
		value?: string[] | undefined;
		min?: number | undefined;
		required?: boolean | undefined;
		onchange?: ((value: string[]) => void) | undefined;
	}
	let { value = $bindable(), ...rest }: Props = $props();
</script>

<form>
	<ToggleGroup label="Finish" name="f" bind:value {...rest} />
	<button>Go</button>
</form>
