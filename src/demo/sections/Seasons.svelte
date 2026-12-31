<script lang="ts">
	/* Season and special-day sets (#184): setSeason turns them on for the whole page, SeasonDecor draws the
	 * particles, corner and strips, ThemeToggle offers the season button, Mascot wears the accessory. Off until
	 * a set is chosen here, so the rest of the demo looks as always. The art comes in as file URLs (`?url`). */
	import Button from '../../lib/components/Button.svelte';
	import Mascot from '../../lib/components/Mascot.svelte';
	import SeasonDecor from '../../lib/components/SeasonDecor.svelte';
	import Select from '../../lib/components/Select.svelte';
	import ThemeToggle from '../../lib/components/ThemeToggle.svelte';
	import { MASCOT_NAMES, artPath } from '../../lib/components/mascots.js';
	import { setSeason } from '../../lib/components/season.js';
	import { season } from '../../lib/components/season.svelte.js';
	import { SEASON_SETS, seasonOn, type SeasonChoice } from '../../lib/components/seasons.js';
	import { strings } from '../../lib/components/strings.svelte.js';

	const files = import.meta.glob<string>('../../../assets/code/*/*.svg', { eager: true, query: '?url', import: 'default' });
	const art = (path: string): string | undefined => files[`../../../assets/code/${path}.svg`];
	/** The badges of all four styles (#283): the season button shows the one of the active theme. */
	const badgeFiles = import.meta.glob<string>('../../../assets/*/seasonal/badge-*.svg', { eager: true, query: '?url', import: 'default' });
	const badges = (path: string): string | undefined => badgeFiles[`../../../assets/${path}.svg`];

	const today = new Date();
	const iso = (d: Date): string =>
		`${String(d.getFullYear())}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

	let choice: string = $state('off');
	let day: string = $state(iso(today));

	const options = $derived([
		{ value: 'off', label: 'Aus' },
		{ value: 'auto', label: 'Automatisch nach Datum' },
		...SEASON_SETS.map((set) => ({ value: set, label: strings().themeToggle.seasons[set] }))
	]);
	const byDate = $derived(seasonOn(day));

	$effect(() => {
		setSeason(choice as SeasonChoice, { base: art, badges, date: day, persist: 'kern-demo-season' });
	});
	// Leaving the demo page (hot reload) turns the sets off again.
	$effect(() => () => setSeason('off'));

	const page = $derived(season());
</script>

<section>
	<h2>Saison- und Sondertag-Sets</h2>
	<p class="lead">
		17 Sets vom Winter bis Weihnachten, optional: <code>setSeason('auto')</code> wählt das Set des Tages (bewegliche Tage wie Ostern und
		Karneval werden berechnet), <code>setSeason('christmas')</code> fest ein Set, <code>'off'</code> keins. Ohne den Aufruf passiert nichts.
		Die Deko liegt hinter dem Inhalt, nimmt keinen Fokus, steht bei reduzierter Bewegung still und verschwindet bei erzwungenen Farben. Der
		Saison-Knopf zeigt mit <code>badges</code> das Abzeichen des aktiven Stils.
	</p>
	<div class="controls">
		<Select label="Set" {options} bind:value={() => choice, (v) => (choice = v ?? 'off')} />
		<label class="date">
			<span>Tag</span>
			<input type="date" bind:value={day} />
		</label>
		<p class="muted">
			Nach Datum: {byDate === undefined ? 'kein Set' : strings().themeToggle.seasons[byDate.set]}{byDate?.set === 'advent'
				? `, ${String(byDate.candles)} Kerze(n)`
				: ''}
		</p>
	</div>

	<div class="bar">
		<span>Aktiv: {page.day === undefined ? 'nichts' : strings().themeToggle.seasons[page.day.set]}</span>
		<span class="toggle"><ThemeToggle target={null} /></span>
	</div>
	<div class="bar">
		<span>Nur der Saison-Knopf, <code>size="sm"</code> neben kleinen Buttons:</span>
		<Button size="sm" variant="secondary">Suchen</Button>
		<ThemeToggle themeControl={false} size="sm" />
		<Button size="sm" variant="secondary">Anmelden</Button>
	</div>
	<div class="stage">
		<SeasonDecor edge="top" />
		<div class="preview">
			<SeasonDecor contained />
			<ul class="cast">
				{#each MASCOT_NAMES as name (name)}
					<li>
						<Mascot {name} src={art(artPath(name) ?? '')} scale={name === 'stuffy' ? 6 : 4} compactScale={name === 'stuffy' ? 4 : 3} />
					</li>
				{/each}
			</ul>
		</div>
		<SeasonDecor edge="bottom" />
	</div>
</section>

<style>
	section {
		display: grid;
		gap: var(--k-space-5);
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: var(--k-space-4);
	}
	.date {
		display: grid;
		gap: var(--k-space-1);
		font-size: var(--k-text-sm);
	}
	.date input {
		min-height: var(--k-control-h);
		padding: 0 var(--k-space-3);
		border: var(--k-border-w) solid var(--k-border);
		border-radius: var(--k-radius-control);
		background: var(--k-bg-raised);
		color: var(--k-fg);
		font: inherit;
	}
	.stage {
		border: var(--k-border-w) solid var(--k-line);
		border-radius: var(--k-radius-card);
		overflow: hidden;
	}
	.preview {
		position: relative;
		isolation: isolate;
		display: grid;
		gap: var(--k-space-5);
		align-content: end;
		min-height: 280px;
		padding: var(--k-space-5);
		background: var(--k-bg-stage);
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: flex-start;
		gap: var(--k-space-3);
	}
	.cast {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: var(--k-space-5);
		margin: 0;
		padding: 0;
		list-style: none;
	}
</style>
