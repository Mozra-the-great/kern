<script lang="ts">
	/* The signs in one colour (#288): all of them in the style of the theme, by what they are for, the sizes, and where they stand. */
	import Button from '../../lib/components/Button.svelte';
	import Icon from '../../lib/components/Icon.svelte';
	import IconButton from '../../lib/components/IconButton.svelte';
	import Input from '../../lib/components/Input.svelte';
	import { ICON_GROUPS, type IconArt, type IconGroup, type IconName } from '../../lib/icons/index.js';
	import * as signs from '../../lib/icons/signs/index.js';

	const titles: Record<IconGroup, string> = {
		navigation: 'Sich zurechtfinden',
		actions: 'Etwas tun',
		states: 'Zustände',
		people: 'Menschen und Nachrichten',
		time: 'Zeit',
		media: 'Ton, Bild, Geräte',
		business: 'Zahlen und Orte',
		appearance: 'Aussehen',
		accessibility: 'Barrierefreiheit'
	};
	const groups = Object.entries(ICON_GROUPS) as [IconGroup, readonly IconName[]][];
	const art: Readonly<Record<string, IconArt>> = signs;
	const constantOf = (name: IconName): string => `icon${name.replace(/(?:^|-)(.)/g, (_, letter: string) => letter.toUpperCase())}`;
	const sizes = ['xs', 'sm', 'md', 'lg'] as const;

	let wanted = $state('');
	const found = $derived(
		groups
			.map(([group, names]) => [group, names.filter((name) => name.includes(wanted.trim().toLowerCase()))] as const)
			.filter(([, names]) => names.length > 0)
	);
	/** A sign of one's own: one drawing, the same in every theme. */
	const own: IconArt = { line: [['M4 18l5-12l6 12l5-12', 2]] };
</script>

<section>
	<h2>Zeichen</h2>
	<p class="lead">
		<code>&lt;Icon&gt;</code> zeigt eines der Zeichen für Knöpfe, Menüs und Felder in der Farbe des Textes daneben. Jedes ist in allen vier
		Stilen gezeichnet, das Theme zeigt seines. Ohne <code>label</code> ist ein Zeichen Dekoration.
	</p>
	<div class="row">
		<Button><Icon icon={signs.iconDownload} />Herunterladen</Button>
		<Button variant="secondary"><Icon icon={signs.iconShare} />Teilen</Button>
		<Button variant="danger"><Icon icon={signs.iconTrash} />Löschen</Button>
		<IconButton label="Mitteilungen"><Icon icon={signs.iconBell} /></IconButton>
		<IconButton label="Einstellungen"><Icon icon={signs.iconSettings} /></IconButton>
	</div>
	<div class="row">
		{#each sizes as size (size)}
			<span class="sized"><Icon icon={signs.iconHome} {size} /><code>{size}</code></span>
		{/each}
		<span class="sized"><Icon icon={signs.iconHome} size={40} /><code>40</code></span>
		<span class="sized"><Icon icon={own} size="lg" label="Ein eigenes Zeichen" /><span class="muted">ein eigenes</span></span>
	</div>
	<Input label="Zeichen suchen" type="search" placeholder="arrow, mail, star …" bind:value={wanted} />
	{#each found as [group, names] (group)}
		<h3>{titles[group]}</h3>
		<ul class="signs">
			{#each names as name (name)}
				<li>
					<Icon icon={art[constantOf(name)] ?? {}} size="lg" />
					<span class="name">{name}</span>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="muted">Kein Zeichen heißt so.</p>
	{/each}
</section>

<style>
	section {
		display: grid;
		gap: var(--k-space-5);
		padding: var(--k-space-8) 0;
		border-bottom: var(--k-border-w) solid var(--k-line);
	}
	h2 {
		margin: 0;
		font-family: var(--k-label-font);
		font-size: var(--k-label-size);
		font-weight: var(--k-weight-label);
		text-transform: var(--k-label-transform);
		letter-spacing: var(--k-label-tracking);
		color: var(--k-fg-muted);
	}
	h3 {
		margin: var(--k-space-3) 0 0;
		font-size: var(--k-text-md);
	}
	.lead,
	.muted {
		margin: 0;
		color: var(--k-fg-muted);
	}
	.lead {
		max-width: 70ch;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--k-space-4);
		align-items: center;
	}
	.sized {
		display: inline-flex;
		gap: var(--k-space-2);
		align-items: center;
	}
	.signs {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
		gap: var(--k-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.signs li {
		display: grid;
		justify-items: center;
		gap: var(--k-space-2);
		min-width: 0;
		padding: var(--k-space-4) var(--k-space-2);
		border: var(--k-border-w) solid var(--k-line);
		border-radius: var(--k-radius-sm);
	}
	.name {
		max-width: 100%;
		font-size: var(--k-text-xs);
		color: var(--k-fg-muted);
		text-align: center;
		overflow-wrap: anywhere;
	}
</style>
