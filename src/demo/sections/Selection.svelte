<script lang="ts">
	import SelectionFrame from '../../lib/components/SelectionFrame.svelte';
	import SegmentedControl from '../../lib/components/SegmentedControl.svelte';
	import NumberInput from '../../lib/components/NumberInput.svelte';
	import { centredRatioRect, clampRect, setSide, type SelectionRatio, type SelectionRect } from '../../lib/components/selection.js';

	/** Size of the demo picture in its own pixels. */
	const W = 1600;
	const H = 1000;

	const RATIOS: Record<string, SelectionRatio | undefined> = {
		free: undefined,
		'1:1': { width: 1, height: 1 },
		'4:3': { width: 4, height: 3 },
		'16:9': { width: 16, height: 9 }
	};
	let preset = $state('free');
	const ratio = $derived(RATIOS[preset]);
	let crop = $state<SelectionRect | undefined>({ x: 240, y: 160, width: 960, height: 620 });
	let finished = $state<SelectionRect | undefined>();

	function choose(value: string): void {
		const next = RATIOS[value];
		if (next) crop = centredRatioRect(W, H, next);
	}

	// The second frame is only a picture; the four fields are the way to set it (and the keyboard route).
	let fields = $state<SelectionRect>({ x: 1000, y: 120, width: 480, height: 360 });
	function setField(which: 'x' | 'y' | 'width' | 'height', value: number | null): void {
		if (value === null) return;
		fields = which === 'width' || which === 'height' ? setSide(fields, which, value, W, H) : clampRect({ ...fields, [which]: value }, W, H);
	}

	/** Paints a picture with light and dark parts, so the two lines of the frame can be seen on both. */
	function paint(canvas: HTMLCanvasElement): void {
		const g = canvas.getContext('2d');
		if (!g) return;
		const sky = g.createLinearGradient(0, 0, 0, H);
		sky.addColorStop(0, '#fdf3dc');
		sky.addColorStop(0.55, '#e9a66b');
		sky.addColorStop(1, '#3b2b4f');
		g.fillStyle = sky;
		g.fillRect(0, 0, W, H);
		g.fillStyle = '#fff8e7';
		g.beginPath();
		g.arc(1150, 330, 140, 0, Math.PI * 2);
		g.fill();
		g.fillStyle = '#1d1b2c';
		g.beginPath();
		g.moveTo(0, H);
		g.lineTo(0, 700);
		g.lineTo(380, 470);
		g.lineTo(720, 760);
		g.lineTo(1050, 560);
		g.lineTo(W, 820);
		g.lineTo(W, H);
		g.closePath();
		g.fill();
	}

	const say = (r: SelectionRect | undefined): string => (r ? `${r.width} × ${r.height} px bei ${r.x}, ${r.y}` : '–');
</script>

<section>
	<h2>SelectionFrame</h2>
	<p class="muted">
		Ein Rahmen über einem Bild, etwa zum Zuschneiden: innen ziehen verschiebt ihn, an einer Ecke ziehen ändert die Größe (über die feste
		Ecke hinaus klappt er um). Per Tab fokussiert verschieben die Pfeiltasten um 1 px, Umschalt + Pfeil um 10 px, Alt + Pfeil ändert Breite
		oder Höhe; das Ergebnis wird angesagt.
	</p>
	<SegmentedControl
		label="Seitenverhältnis"
		options={[
			{ value: 'free', label: 'Frei' },
			{ value: '1:1', label: '1:1' },
			{ value: '4:3', label: '4:3' },
			{ value: '16:9', label: '16:9' }
		]}
		bind:value={preset}
		onchange={choose}
	/>
	<div class="picture">
		<SelectionFrame bind:rect={crop} frameWidth={W} frameHeight={H} {ratio} label="Zuschnitt" ondone={(r) => (finished = r)}>
			<canvas width={W} height={H} use:paint></canvas>
		</SelectionFrame>
	</div>
	<p class="muted m0">Zuschnitt: {say(crop)} · zuletzt losgelassen: {say(finished)}</p>

	<h3>Mit eigenen Feldern (<code>decorative</code>)</h3>
	<p class="muted">
		Hier ist der Rahmen nur ein Bild für die Augen: kein Tab-Stopp, keine Ansage, für Screenreader verborgen. Die Zahlenfelder sind der Weg
		ohne Ziehen (WCAG 2.5.7); die Maus zieht den Rahmen trotzdem.
	</p>
	<div class="picture">
		<SelectionFrame bind:rect={() => fields, (r) => (fields = r ?? fields)} frameWidth={W} frameHeight={H} decorative>
			<canvas width={W} height={H} use:paint></canvas>
		</SelectionFrame>
	</div>
	<div class="fields">
		<NumberInput label="X" value={fields.x} min={0} max={W - 1} onchange={(v) => setField('x', v)} />
		<NumberInput label="Y" value={fields.y} min={0} max={H - 1} onchange={(v) => setField('y', v)} />
		<NumberInput label="Breite" value={fields.width} min={1} max={W} onchange={(v) => setField('width', v)} />
		<NumberInput label="Höhe" value={fields.height} min={1} max={H} onchange={(v) => setField('height', v)} />
	</div>
</section>

<style>
	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--k-space-5);
		padding: var(--k-space-8) 0;
		border-bottom: var(--k-border-w) solid var(--k-line);
	}
	h2,
	h3 {
		margin: 0;
		font-family: var(--k-label-font);
		font-size: var(--k-label-size);
		font-weight: var(--k-weight-label);
		text-transform: var(--k-label-transform);
		letter-spacing: var(--k-label-tracking);
		color: var(--k-fg-muted);
	}
	.muted {
		color: var(--k-fg-muted);
		margin: 0;
	}
	.m0 {
		margin: 0;
	}
	code {
		font-family: var(--k-font-mono);
		font-size: 0.9em;
	}
	.picture {
		max-width: 640px;
		border-radius: var(--k-radius-card);
		overflow: hidden;
	}
	canvas {
		width: 100%;
		height: auto;
	}
	.fields {
		display: grid;
		/* two columns leave room for four digits between the two buttons, one column on a phone */
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--k-space-3);
		max-width: 640px;
	}
	@media (max-width: 480px) {
		.fields {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
