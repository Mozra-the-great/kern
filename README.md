# kern

**Kern**-Komponenten für Svelte 5: ein Satz zugänglicher Bausteine, viele Marken.
Ein Theme setzt über `--k-*`-CSS-Variablen nicht nur Farben, sondern auch Form
(Radien, Randbreite), Tiefe (Schatten), Schrift und Bewegung. Dieselben
Komponenten sehen deshalb in Code eckig mit Pixel-Schatten aus und in
Flower-Designs weich mit Pillen.

**Vorschau:** [alle Komponenten](https://mozra-the-great.github.io/kern/) ·
[als Custom Elements](https://mozra-the-great.github.io/kern/elements.html), mit Theme-Umschalter.
Die Seite wird bei jedem Push auf `main` neu gebaut.

Es gibt zwei Builds:

- **Svelte 5** (`dist/`): Komponenten mit Runes, Snippets und `bind:`.
- **Custom Elements** (`dist-elements/`): `<k-button>`, `<k-modal>` usw., für jede Seite ohne
  Svelte, als eine Datei mit allen Tags oder pro Element einzeln. Formularfelder nehmen über
  `ElementInternals` an `<form>` teil (Werte, Reset, Validierung). Mit TypeScript-Typen,
  React-19-JSX-Typen und `custom-elements.json`.

Keine Laufzeit-Abhängigkeiten außer Svelte selbst. Kein Tailwind.

**Dokumentation für Apps, die kern nutzen:**

- [Leitfaden](docs/consumer-guide.md): Installation und Pinning mit Prüfsummen, Aktualisieren, Theme-Einstiege,
  `data-theme`, Schriften, Akzentfarbe, Kontrastmodus, Bundler und CSP, Umstieg von stuffcloud
- [API-Referenz](docs/api/reference.md): Props, Callbacks, Snippets, Attribute, Ereignisse und Slots jeder Komponente
  und jedes Elements, aus den Quellen erzeugt ([Lesehilfe](docs/api/README.md))
- [React 19](docs/react.md): die Custom Elements in React, Properties und Attribute, Ereignisse, Formulare, was die
  Test-App belegt
- [Barrierefreiheit](docs/accessibility.md): Ziel WCAG 2.2 AA, Prüfungen, bekannte Grenzen
- [Themes und Tokens](docs/themes.md), [Tests](docs/testing.md)
- Zeichenregeln für neue Bilder: [Figuren, Kostüme und Pflanzen](docs/artwork.md), [Icons, Badges und Zeichen](docs/small-pictures.md)

## Themes

| `data-theme` | Quelle |
| --- | --- |
| `code` (= `code-dark`), `code-light`, `code-paper`, `code-contrast` | Code-Designsystem (gehört kern, orientiert an stuffclouds Design) |
| `flower` (= `flower-creme`), `flower-wald` | Flower-Designs |
| `pop` (= `pop-light`), `pop-dark` | Pop-Designsystem (Look von stuffcloud) |
| `line` (= `line-dark`), `line-light` | Line-Designsystem (Kagi-basierte Richtung) |

**Umbenannt (#85):** das Theme `stuffcloud` heißt jetzt `code` (kerns Themes sind allgemeine Standard-Designs; die
stuffcloud-App nutzt Code weiter). Die alten Namen bleiben **bis 1.0 als veraltete Aliase** erhalten und liefern genau
dieselben Tokens: `data-theme="stuffcloud"` (= `code`), `stuffcloud-dark`, `stuffcloud-light`, `stuffcloud-paper`,
`stuffcloud-contrast`, jeweils samt `@media`-Regeln wie der 56-px-Höhe unter 760 px;
`@mozra-the-great/kern/themes/stuffcloud.css` zeigt auf dieselbe Datei wie `themes/code.css` (`dist/themes/stuffcloud.css` bleibt als Einzeiler-`@import` für Pfade ohne Bundler). Neu schreiben:

| bisher | neu |
| --- | --- |
| `data-theme="stuffcloud"`, `stuffcloud-dark`, `-light`, `-paper`, `-contrast` | `code`, `code-dark`, `code-light`, `code-paper`, `code-contrast` |
| `@mozra-the-great/kern/themes/stuffcloud.css` | `@mozra-the-great/kern/themes/code.css` |
| `@mozra-the-great/kern/assets/stuffcloud/…` | `@mozra-the-great/kern/assets/code/…` |
| `STUFFCLOUD_ART`, `StuffcloudArt`, `isStuffcloudArt` | `CODE_ART`, `CodeArt`, `isCodeArt` |

Ein im Browser gespeichertes `stuffcloud`-Theme (ThemeToggle, `createThemeScript`) bleibt gültig und wechselt
weiter innerhalb der alten Schreibweise (`stuffcloud` ↔ `stuffcloud-light`).

Schriften werden nicht mitgeliefert. Code braucht Inter, JetBrains Mono und
Silkscreen, Flower braucht Figtree, Pop Figtree 400–900 und JetBrains Mono, Line Outfit 400–700, Inter und JetBrains Mono (siehe `index.html`).

Zu jeder Marke gehören Grafiken unter `@mozra-the-great/kern/assets/<marke>/…`, siehe [`assets/README.md`](assets/README.md):
Code Pixel-Art (Logo, Maskottchen, Stuffys Kostüme, Tool-Sticker, Zeichen, Abzeichen und Saison-Deko, 162 Dateien),
Pop Vektor-Maskottchen, Outfits, Accessoires, Tool-Icons und Abzeichen (117), Line Strich-Maskottchen, Outfits, Tool-Icons,
Abzeichen, Saison-Deko und Illustrationen (118), Flower Blüten, Blätter, Bäume, Pflanzen zu Festen und Jahreszeiten, Zierstücke
für ganze Seiten, zwei Banner ohne Text, Tool-Icons und Abzeichen (190). Die Komponenten
laden keine davon; du bindest sie per `<img alt="">` ein. Die Code-Pixel-Art zeigt auch `Mascot`
(siehe [Mascot](#mascot-pixel-art)). Der Ordner der Pixel-Art heißt `assets/code/` (bis zur Umbenennung #85:
`assets/stuffcloud/`); `@mozra-the-great/kern/assets/stuffcloud/…` löst bis 1.0 weiter auf dieselben Dateien auf
(Alias in `exports`, kein zweiter Satz Dateien im Paket; gilt für Imports, nicht für Dateipfade in `node_modules`).

Gegen das Aufblitzen des falschen Themes beim Laden liefert `createThemeScript('kern-theme', { followSystem: true })`
ein kleines Inline-Script für `<head>` (Schlüssel = `persist` des ThemeToggle; unter strenger CSP mit Nonce).
`<k-theme-toggle target="#id">` wirkt auf ein Element statt auf `<html>`. `<k-resizable>`-Paneele sind Kinder mit
`data-panel` (bis zu 8); unter 520 px Containerbreite stapeln sie sich. `<k-relative-time>` nennt die Stilvariante
`format-style`, weil `style` das HTML-Attribut ist.

**Nur eine Marke ausliefern.** `themes.css` enthält alle Marken (für die Demo und Seiten, die zur
Laufzeit wechseln). Eine App mit einer Marke importiert stattdessen deren Einstieg; er bringt die
Basis-Tokens mit und sonst nichts:

```js
import '@mozra-the-great/kern/themes/code.css'; // oder flower.css, pop.css, line.css
```

Für Custom Elements ohne Bundler dasselbe als `<link rel="stylesheet" href="…/dist/themes/code.css">`
(die Datei lädt `base.css` und `brands/code.css` per `@import`). `npm test` baut jeden Einstieg mit
Vite und prüft, dass kein Selektor und keine Farbe einer anderen Marke darin landet. Komponenten
werden einzeln importiert (`import { Button } from '@mozra-the-great/kern'`): ein Svelte-Bundler
kompiliert nur die benutzten. Die Pixel-Art unter `assets/code/` bleibt im Paket als einzelne
Dateien: keine Komponente importiert sie, sie landet also nur in einem Bundle, wenn du sie selbst
importierst (Entscheidung in #39, mit der Theme-Quelle in #37 bestätigt: die Pixel-Art ist kein Token, ihr Vertrag bleibt `assets/code/manifest.json`).

**Touch-Ziele.** Jedes bedienbare Teil ist mindestens `--k-tap-target` groß, sichtbar oder über eine
unsichtbare Trefferfläche: 44 px (`--k-tap-min`) bei grobem Zeiger (`pointer: coarse`), bei der Maus 0,
außer das Theme verlangt es (Code und Pop: 44 px für jeden Zeiger, Icon-Buttons
`--k-tap-icon` 48 px; Code-Buttons und -Felder 52 px, unter 760 px 56 px). Alle Höhen sind
Außenmaße, der Rand zählt mit.

**Tokens für Marken.** Neben Farbe, Form, Schrift und Größe gibt es abgeleitete Tokens, die ohne
eigenen Wert auf einen anderen zeigen: `--k-accent-mark` (Akzent als Markierung ohne Text: Fortschritt,
aktiver Tab, gewählter Rand; braucht 3:1), `--k-line-strong` (Rand von Karten, Dialogen, Toasts,
Menüs), `--k-line-dashed` (Ablagefläche), `--k-surface-info|ok|warn|danger|selected` (Grund ganzer
Statusflächen), `--k-bg-code`/`--k-fg-code`, `--k-bg-stage` (die Fläche, auf der ein Maskottchen oder Sticker steht: Code violett, Pop grün, Flower creme, sonst `--k-bg-sunken`; [Stage](docs/themes.md#stage-the-panel-behind-a-mascot-188)), `--k-stage-outline`/`--k-stage-outline-w`/`--k-stage-pad` (Umriss und Luft der Art mit `stage` auf `Mascot`/`Sticker`: Code 2 px weiß, sonst aus), `--k-fg-hint`, `--k-fg-soft`, `--k-fg-disabled`,
`--k-shadow-sm` und die Zwischenabstände `--k-space-2-5|3-5|6-5` (10/14/28 px). Welche
Stuffcloud-Variable welchem Token entspricht, steht in [`docs/themes.md`](docs/themes.md).

**Breiten für Seiten.** `--k-width-form` (420 px, eine Spalte Felder), `--k-width-content` (760 px, Einstellungen,
Werkzeuge, Formular mit Text daneben) und `--k-width-page` (1240 px, Seitenrahmen) gelten in jedem Theme und sind für die
App gedacht: als `max-width` gesetzt, nie als `width`. Keine Komponente liest sie. Für Texte gilt weiter die Zeilenlänge
`--k-prose-measure` ([Layout widths](docs/themes.md#layout-widths-250)).

**Quelle des Code-Themes (#37, #181).** kern besitzt das Theme `code` und ist die Designquelle dafür. Es
orientiert sich an stuffclouds `docs/design` (`stuff.css`, Mockups, Design-PDF), aber das ist seit #181 nur noch eine
**eingefrorene Referenz**: eine Quelle für Ideen, keine Vorgabe. kern darf das Theme verbessern (Barrierefreiheit,
Konsistenz, Verträge zwischen den Themes), ohne es in stuffclouds Designordner nachzuziehen. Die eine
maschinenlesbare Quelle ist `src/lib/themes/code.tokens.json` (im Paket als
`@mozra-the-great/kern/themes/code.tokens.json`): jeder Token mit Wert und der Stelle der Referenz, an der er sich
orientiert (`from`). `brands/code.css` wird daraus erzeugt (`npm run tokens:code`). Der eingecheckte Schnappschuss der
Referenzwerte (`scripts/ci/code-theme-snapshot.json`) ist eingefroren; `npm run tokens:check` läuft in CI und schlägt
fehl, wenn CSS, Quelle und Schnappschuss **versehentlich** auseinanderlaufen. Eine bewusste Änderung trägt man in
`code.tokens.json` ein (`"from": "kern:#NNN"` für einen Wert ohne Gegenstück, `"diverges": "kern:#NNN"` mit dem
Referenzwert in `design` für eine Abweichung, jeweils mit `note`); den Schnappschuss ändert man dafür nie. Die
Varianten `code-light`, `-paper` und `-contrast` gehören **nicht** zu stuffclouds Design (das ist nur dunkel); kern
behält sie für andere Nutzer, mit den Werten des Designsystem-Artefakts.
`npm run neutrality:check` stellt sicher, dass Themes, Marken-Grafiken und Theme-Texte keine betreiberspezifischen Werte
enthalten (Domains, Namen, E-Mail, Hostnamen; eigene Liste über das Actions-Secret `KERN_FORBIDDEN_TERMS`).
Ablauf für Änderungen und alle Details: [`docs/themes.md`](docs/themes.md#code-theme-source-37).

**Komponenten-Look je Theme (#38).** Button, Input, Select, Field, Checkbox, Card, Tabs, Modal, Progress,
Toaster und FileDrop lesen eigene Tokens (`--k-button-font`, `--k-field-font`, `--k-tab-divider-w`,
`--k-modal-title-size`, ...). Ihre Standardwerte sind genau das bisherige Aussehen; Flower, Pop und Line
sehen unverändert aus. Code setzt sie so, dass die Komponenten sich an stuffclouds eigenen orientieren:
Buttons in Inter 600 15 px ohne Versalien, Felder in JetBrains Mono 15 px auf transparentem Grund,
Tabs als Zellenleiste, der Dialog wie im Referenz-Design (32-px-Titel, unter 760 px gestapelte Aktionen). Die
Tabelle der Tokens und die Liste der bewussten Entscheidungen und der offenen stuffcloud-Bedürfnisse steht in
[`docs/themes.md`](docs/themes.md#remaining-differences-to-stuffclouds-components-111-181). Screenshot-Tests (`tests/elements/visual.spec.ts`)
prüfen Code hell und dunkel bei 1280, 375 und 320 px, auch unter den alten `stuffcloud`-Namen.

**Neues Theme.** Eine CSS-Datei `src/lib/themes/brands/<name>.css`, die die Variablen aus
`src/lib/themes/base.css` für `[data-theme^='<name>']` (Form, Schrift, Größe) und
`[data-theme='<name>-<variante>']` (Farben, nicht in `@media`) überschreibt, ein Einstieg
`src/lib/themes/<name>.css` (`@import './base.css'; @import './brands/<name>.css';`), ein `@import` in
`themes/index.css` und ein Eintrag in `exports`. **Jedes Theme muss `npm test` bestehen:** der
Kontrasttest liest die Theme-Dateien selbst und prüft für jede `data-theme`-Variante Textpaare (4,5:1)
und Ränder, Fokus und Markierungen (3:1).

## Eigene Akzentfarbe

Eine App, die eine eigene Farbe braucht (etwa vom Server oder aus den Einstellungen), setzt **nur diese Farbe auf
ein Standard-Theme**. kern baut kein Theme pro Marke und bildet kein App-Design nach: es gibt kein `nagellacke`- oder
`nailvault`-Theme (nagellacke und nailvault.de nutzen `flower`, die Instanz-Presets setzen darauf den Akzent). Aus einer Farbe leitet
`@mozra-the-great/kern` zehn Tokens ab (`--k-accent`, `--k-on-accent`, `--k-accent-soft`, `--k-accent-mark`,
`--k-accent-text`, `--k-primary`, `--k-on-primary`, `--k-primary-hover`, `--k-on-primary-hover`, `--k-focus`) und
verschiebt nur die Helligkeit, wo die Farbe ihren Kontrast verfehlen würde (Text 4,5:1, Marker und Fokus 3:1, auf
den Flächen des Themes, hell und dunkel). Ungültige Eingabe ändert nichts und wirft nie.

```ts
import { accentTokens, installAccent, removeAccent, createAccentScript } from '@mozra-the-great/kern';

const r = accentTokens('#ffc8e6', { theme: 'flower' }); // rein, ohne DOM
if (r.ok) console.log(r.tokens, r.adjustments, r.guaranteed); // was geändert wurde, und dass der Kontrast hält

installAccent(branding.accentColor, { storageKey: 'kern-accent', themeColor: 'accent' }); // seitenweit, folgt dem Theme-Wechsel
removeAccent({ storageKey: 'kern-accent' }); // zurück zum Theme
// <head>: <script>${createAccentScript('kern-accent')}</script>  → kein Aufblitzen vor dem ersten Frame
```

`accentCss(hex)` liefert dasselbe als Stylesheet (eine Regel je Theme) für den Server, `applyAccent(el, hex)` setzt die
Tokens auf einem Element. Ohne JavaScript setzt `@mozra-the-great/kern/themes/accent.css` die Füllung (`--k-accent`,
`--k-on-accent`) aus `--k-accent-color`. Ohne Bundler: `window.kern.accent` (`kern-elements.js`) oder
`import '@mozra-the-great/kern/elements/accent'`. Tokens, Garantien, Head-Snippet und `theme-color`: [`docs/themes.md`](docs/themes.md#eigene-akzentfarbe).

## Installation und Pinning

Das Paket heißt `@mozra-the-great/kern` (der frühere Name ist auf npmjs.com an eine fremde Bibliothek vergeben).
Es liegt **nicht** auf der npm-Registry, sondern als Tarball an jedem
[GitHub-Release](https://github.com/Mozra-the-great/kern/releases). Das braucht kein Token,
und npm wie pnpm schreiben den Integritäts-Hash des Tarballs in die Lock-Datei: `npm ci` und
`pnpm install --frozen-lockfile` brechen ab, wenn die Datei hinter der URL nicht mehr dieselbe ist.
Voraussetzungen: Node ≥ 22 und Svelte ≥ 5.20 (Peer-Abhängigkeit, nötig für `$props.id()`).

URL-Muster (Version einsetzen, der Dateiname enthält sie ebenfalls):

```text
https://github.com/Mozra-the-great/kern/releases/download/v0.21.0/mozra-the-great-kern-0.21.0.tgz
```

**pnpm** (stuffcloud):

```bash
pnpm add https://github.com/Mozra-the-great/kern/releases/download/v0.21.0/mozra-the-great-kern-0.21.0.tgz
```

`package.json` bekommt die URL als Version, `pnpm-lock.yaml` einen Eintrag mit
`resolution: {integrity: sha512-…, tarball: https://…/mozra-the-great-kern-0.21.0.tgz}`.
CI installiert mit `pnpm install --frozen-lockfile`. Den `integrity`-Hash schreibt pnpm ab
Version 10; pnpm 9 speichert für URL-Tarballs nur die URL und prüft nichts.

**npm-Workspace** (nagellacke), im Workspace-Paket, das kern braucht:

```bash
npm install https://github.com/Mozra-the-great/kern/releases/download/v0.21.0/mozra-the-great-kern-0.21.0.tgz -w <workspace>
```

`package.json` bekommt die URL als Version, `package-lock.json` unter
`node_modules/@mozra-the-great/kern` die Felder `version`, `resolved` (die URL) und
`integrity` (`sha512-…`). CI installiert mit `npm ci`.

**Aktualisieren:** Release-Notizen und [`CHANGELOG.md`](CHANGELOG.md) lesen (unter 1.0 ist jede
Minor-Version potenziell ein Breaking Change), dann denselben Befehl mit der neuen URL ausführen.
Der Diff aus `package.json` und Lock-Datei zeigt genau eine neue Version und einen neuen Hash.
Eine Version nie überschreiben: ein Release wird nicht nachträglich ersetzt, sondern es gibt
ein neues Patch-Release.

**Hash prüfen:** Jedes Release enthält neben dem Tarball `….tgz.sha256` und `….tgz.sha512`
sowie den npm-Integritätswert in den Release-Notizen. Alle drei gegeneinander und gegen die Lock-Datei prüfen:
[Leitfaden, Prüfsummen prüfen](docs/consumer-guide.md#prüfsummen-prüfen).

```bash
curl -fLO https://github.com/Mozra-the-great/kern/releases/download/v0.21.0/mozra-the-great-kern-0.21.0.tgz
curl -fLO https://github.com/Mozra-the-great/kern/releases/download/v0.21.0/mozra-the-great-kern-0.21.0.tgz.sha256
sha256sum -c mozra-the-great-kern-0.21.0.tgz.sha256
# Wert der Lock-Datei (ohne das Präfix "sha512-"):
openssl dgst -sha512 -binary mozra-the-great-kern-0.21.0.tgz | openssl base64 -A
```

Ein Git-Dependency (`github:Mozra-the-great/kern#v0.21.0`) funktioniert auch, weil `prepare`
`dist/` und `dist-elements/` baut. Die Lock-Datei hält dann nur den Commit, keinen Hash des
Inhalts, und die Installation braucht die Dev-Abhängigkeiten; deshalb ist der Tarball der
empfohlene Weg. Eine Veröffentlichung auf npm (mit Provenance) ist möglich, aber nicht eingerichtet.

**Versionierung:** SemVer, unter 1.0 bedeutet eine neue Minor-Version (`0.2` → `0.3`) mögliche
Breaking Changes, Patch-Versionen (`0.2.0` → `0.2.1`) enthalten Fixes und rückwärtskompatible
Ergänzungen. Die Regeln stehen oben in [`CHANGELOG.md`](CHANGELOG.md). Ein Release entsteht durch das
Tag `vX.Y.Z` auf `main`; der Workflow `release` baut den Tarball und legt das GitHub-Release an.

## Svelte

```svelte
<script>
	import '@mozra-the-great/kern/themes.css';
	import { Button, Input, Modal, Toaster, toast } from '@mozra-the-great/kern';
	let open = $state(false);
</script>

<!-- <html data-theme="flower"> -->
<Input label="Name" />
<Button onclick={() => toast.ok('Gespeichert.')}>Speichern</Button>
<Toaster />
```

Die Typen funktionieren auch in strengen Projekten: `strict`, `exactOptionalPropertyTypes`,
`noUncheckedIndexedAccess` und `svelte-check --fail-on-warnings` (CI prüft das mit einer
Fixture). Optionale Props nehmen auch `undefined`, das wie eine weggelassene Prop wirkt; auch
`bind:value={x}` mit `x: string | undefined` geht.

## Custom Elements

```html
<!-- Mit Bundler: import '@mozra-the-great/kern/themes.css' (oder nur eine Marke: themes/code.css)
     und '@mozra-the-great/kern/elements'.
     Ohne Bundler die Dateien aus node_modules ausliefern (Pfade hier relativ zur Seite). -->
<html data-theme="code">
<link rel="stylesheet" href="node_modules/@mozra-the-great/kern/dist/themes/index.css" />
<script type="module" src="node_modules/@mozra-the-great/kern/dist-elements/kern-elements.js"></script>

<form>
	<k-input name="name" label="Name" required></k-input>
	<k-select name="size" label="Größe" options='[{"value":"s","label":"Klein"}]'></k-select>
	<k-button type="submit">Absenden</k-button>
</form>
<k-toaster></k-toaster>
<script> window.kern.toast('Hallo') </script>
```

Listen (`options`, `items`, `tabs`, `columns`, `rows`, `commands`, `nodes`, `expanded`, `steps`,
`suggestions`, `swatches`, `lines`, `format`, `values`, `data`, `status-labels`, `keys`, `labels`, `themes`, `sizes`,
`panels`, bei TagInput und ToggleGroup `value`, bei Typewriter `text`) werden als
JSON-Attribut übergeben. Attribute mit Vorgabe `true` (`pausable`, `pause-on-hover`, `once`, `in-view`,
`caret`, `blink` …) schaltet `="false"` ab; bei den Daten-Elementen heißen sie umgekehrt (`no-search`,
`no-stack`, `no-legend`, `no-last-dot`, `rising-is-bad`, `no-pulse`) und bei den Formularfeldern (`no-announce`,
`no-reject-messages`). `<k-stat>` nimmt eine `<k-sparkline>` im Slot `spark`.

Ereignisse (alle `bubbles` und `composed`, Wert in `detail`). **Ereignisse feuern nur bei
Nutzereingaben:** Setzt der Code `value`, `tabs`, `options`, `open`, `index` usw., kommt kein
`change`/`select`/`toggle`/`files`, wie bei nativen Feldern. Ein kontrollierter Wrapper (React
`value={x}` plus `onchange`) läuft so nicht in eine Schleife. Ereignisse werden nie während des
Renderns ausgelöst; ein Handler darf also sofort andere kern-Elemente ändern. Ausnahme `complete`:
es meldet das Ende einer Animation.

- `change`: Felder, Tabs, Combobox, DatePicker, Slider, NumberInput (Zahl oder `null`), PinInput, CodeField,
  Rating, SegmentedControl, ColorPicker (Hex), TagInput und ToggleGroup (`string[]`), Pagination (Seite), Carousel (Folienindex)
- `complete`: PinInput und CodeField (alle Stellen gefüllt, `detail` = Code), Typewriter (ohne `loop`), Scramble,
  CountUp, Terminal
- `step`: Stepper mit `clickable`, Klick auf einen erledigten Schritt (`detail` = Index)
- `input`: Slider, während des Ziehens; SelectionFrame (`detail` = `{x, y, width, height}`), beim Ziehen und nach jeder Taste
- `select`: DropdownMenu, ContextMenu, CommandPalette, TreeView (`detail` = id), DataTable (`detail` =
  gewählte Schlüssel nach `row-key`), Heatmap (`detail` = `{date, value}`)
- `sort`: DataTable (`detail` = `{key, dir}`)
- `copy`: CopyButton, Code und CodeBlock (`detail` = kopierter Text) · `copy-error`: CopyButton, CodeBlock
- `download`: DownloadButton (`detail` = `{name, size, type}`) · `download-error`: DownloadButton (`detail` = `{code, message}`)
- `action`: Card mit `clickable` (Klick, Enter oder Leertaste auf den Karten-Button)
- `change` außerdem: ThemeToggle (Theme-Id), Resizable (Größen in %, `number[]`), SelectionFrame (Rechteck am Ende eines
  Ziehens oder nach einer Taste) · `toggle` außerdem: Collapsible
- `toggle`: Popover (`detail` = offen), TreeView (`detail` = `{id, expanded}`)
- `files`: FileDrop (`detail` = `File[]`, auch als `el.files`) · `reject`: FileDrop (abgelehnte Dateien, `File[]`)
- `entries` und `read-error`: FileDrop mit `folders` (`detail` = `{file, path}[]` bzw. `{path, error}[]`)
- `close`: Modal, Drawer, Popover, CommandPalette · `dismiss`: Alert · `remove`: Tag. Modal und Drawer
  melden `close` nur, wenn die Nutzerin schließt (Escape, ✕, Hintergrund), nie für `open = false` aus dem Code
- `cancel`: Modal und Drawer, bevor Escape, ✕ oder Hintergrund sie schließen; abbrechbar (`preventDefault()` hält sie offen)
- `navigate`: TabLinks, normaler Klick auf einen Link (`detail` = der Link); abbrechbar für Routing im Client
- `dismiss`, `undo`, `action`: Toaster, Klick auf ✕, „Rückgängig“ oder die Aktion eines Toasts (`detail` = `{id, key}`)

Toasts: `toast()` aus `@mozra-the-great/kern` und `window.kern.toast()` aus `kern-elements.js` schreiben in
denselben Speicher (`globalThis[Symbol.for('kern.toasts')]`). Ein Toast erscheint in jedem
`<Toaster />` und jedem `<k-toaster>` der Seite. Während einer Migration von React zu Svelte
(beide Builds auf einer Seite) also nur **einen** Toaster einbinden, sonst erscheint jeder Toast
doppelt: solange React-Seiten noch da sind `<k-toaster>` im gemeinsamen Layout, danach
`<Toaster />`. Aufrufen lässt sich `toast()` von beiden Seiten. `toasts` ist eine
schreibgeschützte Live-Liste; ändern nur über `toast()` und `dismissToast()`.

Toasts mit Rückgängig (Snackbar wie in nagellacke): `onundo` zeigt einen Knopf mit dem Text aus
`undoLabel` (`undo-label`), `oncommit` läuft **genau einmal**, wenn der Toast aus einem anderen
Grund schließt (Zeit abgelaufen, ✕, Aktion, ersetzt, `toast.clear()`), nach „Rückgängig“ nie.
`onclose(reason)` meldet jeden Grund: `timeout`, `dismiss`, `action`, `undo`, `replaced`, `cleared`.
Ein neuer Toast mit demselben `key` ersetzt den alten; der alte committet vorher.

```js
window.kern.toast({
	message: '„Rosé“ gelöscht',
	key: 'undo', // der nächste Löschen-Toast ersetzt diesen und committet ihn
	onundo: () => restore(id),
	oncommit: () => deleteOnServer(id)
});
```

Die Zeit läuft nicht, solange der Toast unter dem Mauszeiger liegt, den Fokus hat oder der Tab
verborgen ist, und läuft danach mit der Restzeit weiter (WCAG 2.2.1). Vorgaben: info/ok 6 s,
warn 10 s, danger bleibt bis zum Schließen; höchstens 5 offen (`max`), der älteste schließt
zuerst. Der Toaster hat von Anfang an zwei Live-Regionen (`role="status"`, danger in
`role="alert"`), damit Screenreader auch den ersten Toast ansagen. Nach „Rückgängig“ oder ✕ per
Tastatur geht der Fokus zum nächsten Toast, sonst dorthin zurück, wo er herkam. Positionen:
`bottom-right` (Vorgabe), `bottom-left`, `bottom-center`, `top-right`, `top-left`, `top-center`;
Abstand zum Rand `--k-toaster-offset`, unten unter 760 px `--k-toaster-offset-mobile`
(Code: 76 px über der Tab-Leiste). In Svelte rendert `<Toaster queue={createToastQueue()} />`
eine eigene Warteschlange, etwa für Tests; ohne `queue` die gemeinsame.

Dialoge, die beantwortet werden müssen: `dismissible={false}` (Element: `dismissible="false"`
oder die Eigenschaft `false`) blendet ✕ aus, Escape und Hintergrund tun nichts; schließen kann
nur die App über `open`. `initialFocus` (`initial-focus`, CSS-Selektor oder Element) bestimmt,
was beim Öffnen den Fokus bekommt, etwa die Hauptaktion statt ✕. `alert` setzt
`role="alertdialog"`. Solange ein Modal offen ist, scrollt die Seite dahinter nicht (auch
verschachtelt); langer Inhalt scrollt im Dialog. Fokusfalle, inerte Seite und Rückgabe des
Fokus an den Öffner kommen vom nativen `<dialog>`. `close` (Svelte: `onclose`) meldet nur ein Schließen
durch die Nutzerin (Escape, ✕, Hintergrund, in Svelte auch ein `<form method="dialog">`); schließt die
App über `open = false`, kommt kein Ereignis. Ein kontrollierter Wrapper (React `open={x}` plus
`onclose={() => setX(false)}`) bekommt so genau ein `close` pro Schließen. Der Drawer kann dasselbe:
`dismissible`, `initialFocus`, `closeOnBackdrop`, abbrechbares `cancel` und dieselbe Scroll-Sperre
(ein Drawer über einem Modal hält die Seite gesperrt, bis beide zu sind).

Progress: `tone="warn"` (Speicher voll), `valueText` (`value-text`, gesprochen statt der Zahl,
etwa „3 von 12 Dateien“), `hideLabel` (`hide-label`, Beschriftung nur für Screenreader). Werte
werden auf 0 … `max` begrenzt, `NaN` zählt als 0, ein `max` ≤ 0 als 100. Ohne `value` laufen
Streifen (Code: `steps(4)`, nur `transform`), bei „Bewegung reduzieren“ stehen sie still;
Themes stellen `--k-progress-period`, `--k-progress-loop` und `--k-progress-ease` ein. Im
Kontrastmodus (`forced-colors`) bleibt der Balken in `Highlight` sichtbar.

Navbar: Unter 720 px Breite (Container, nicht Fenster) klappen die Links in ein Menü hinter dem
Menü-Knopf; ohne `items` gibt es weder Knopf noch `<nav>`. `actionsInMenu` (`actions-in-menu`) legt
dort auch die Aktionen ins Menü, unter die Links: einmal gerendert, breit wieder rechts in der
Leiste, und der Menü-Knopf erscheint dann auch ohne Links. Eine Aktion schließt das Menü mit
`close()` aus dem Snippet-Argument (`{#snippet actions({ close })}`), beim Element mit `el.close()`;
Escape, ein Link und ein Klick daneben schließen es wie bisher. Per Tastatur geöffnet steht der
Fokus auf dem ersten Link, ohne Links auf der ersten Aktion.

Slots: Tab-Inhalte sind Kinder mit `data-tab="<id>"` (ohne Kinder ist `<k-tabs>` nur die Tab-Leiste), Folien von `<k-carousel>` sind seine
Kinder. Benannte Slots: `footer` (Modal, Drawer, Card), `media` und `badges` (Card), `actions` (Alert,
EmptyState, Navbar), `icon` (EmptyState, ein Zeichen im kleinen Rahmen), `picture` (EmptyState, ein großes Bild in seiner
eigenen Größe, statt `icon`), `brand` (Navbar), `trigger` (Popover, nur Inhalt des Buttons). Bei `<k-context-menu>` ist der Standard-Slot die Zielfläche.

Combobox, DatePicker (sendet ISO `yyyy-mm-dd`), Slider, FileDrop, NumberInput, PinInput, CodeField, Rating,
SegmentedControl und ColorPicker nehmen wie Input über `name` am Formular teil, TagInput mit einem
Eintrag pro Schlagwort und ToggleGroup mit einem pro gewähltem Wert (wiederholter `name`). Marquee, Reveal, Highlight und GridBackground zeigen ihren
Standard-Slot. Alle Effekte zeigen bei „Bewegung reduzieren“ sofort ihren Endzustand. Texte wie `prev-label`, `menu-label` oder `no-results` lassen sich
per Attribut übersetzen; die Vorgaben sind englisch.

`<k-color-picker>` bringt ein eigenes Hexfeld mit. Hat die Seite schon ein Textfeld, das mehr Schreibweisen versteht
(`rgb()`, `hsl()` …), lässt `no-field` (Svelte: `field={false}`) nur den Farbknopf und sein Feld übrig: kein eigenes Textfeld,
kein Label, Hinweis oder Fehler (die hat die Seite). Der Knopf heißt wie `picker-label` plus aktueller Wert, ist so hoch wie
`--k-control-h` (also neben einem `<k-input>` in einer Zeile) und mindestens `--k-tap-target` groß; `value` und das
`change`-Ereignis tragen `#rrggbb` (mit `alpha` auch `#rrggbbaa`), die Seite setzt `value` aus ihrem eigenen Parser.
`label`, `hint`, `error`, `placeholder` und `invalid-text` entfallen dann.

### Einzelne Elemente laden

`kern-elements.js` registriert alle Tags in einer Datei. Wer nur einige braucht, lädt sie einzeln;
jeder Einstiegspunkt registriert genau sein Element, gemeinsamer Code (Svelte-Laufzeit, Bausteine)
liegt in geteilten Chunks und wird nur einmal geladen:

```js
import '@mozra-the-great/kern/elements/button';      // <k-button>
import '@mozra-the-great/kern/elements/input';       // <k-input>
import '@mozra-the-great/kern/elements/date-picker'; // <k-date-picker>
import { toast } from '@mozra-the-great/kern/elements/toaster'; // <k-toaster> + window.kern
```

Der Name ist der Tag ohne `k-` (`k-segmented-control` → `elements/segmented-control`).
`elements/accordion` registriert auch `<k-accordion-item>`; `elements/toaster` exportiert `toast`
und `dismissToast` und setzt `window.kern`; `elements/live-announcer` exportiert `announce`;
`elements/strings` (kein Tag) exportiert `setStrings`, `setLocale`, `followLang`, `en`, `de` und weitere
(siehe [Texte und Sprache](#standardtexte-und-sprache)); `elements/season` (kein Tag) und `elements/season-decor`
setzen `window.kern.season` und `window.kern.themeTexts` und exportieren `setSeason` und Co.
(siehe [Saison- und Sondertag-Sets](#saison--und-sondertag-sets-optional)). Ohne Bundler liegen die Dateien unter
`dist-elements/elements/<name>.js`. Beide Wege lassen sich mischen (die Registrierung ist
idempotent), dann lädt die Seite aber zwei Kopien der Laufzeit; besser einen Weg wählen.

| Bundle (gemessen beim Einführen, je Datei gzip) | roh | gzip |
|---|---:|---:|
| `kern-elements.js` (alle 74 Tags) | 674 kB | 146 kB |
| 5 Elemente (button, input, select, modal, tabs) | 118 kB | 38 kB |
| 1 Element (button) | 85 kB | 26 kB |

CI misst die Größen (`npm run size`) und schlägt fehl, wenn eine um mehr als 10 % über
`scripts/ci/size-baseline.json` wächst. Dazu gehören ein gebündelter `Sticker` allein (Vite, aus `dist/`, minifiziert: 16,0 kB gzip mit Svelte 5.59.2, 12,2 kB mit 5.58) und eine lazy geladene Seite mit `Sticker` in einer App, deren Shell schon `Mascot` und `CODE_ART` hat (1,2 kB gzip, #208); beide dürfen weder Kategorie-Tabellen noch eine eigene Kopie der Raster oder Namen enthalten. Außerdem `ThemeToggle` ohne und mit `setSeason` und `Mascot` (#257, nur was die Seite sofort lädt): ohne `setSeason` darf kein Saison-Code dabei sein, mit `setSeason` darf der Saison-Knopf keinen weiteren Request brauchen. Und `Icon` mit einem Zeichen (#288): genau dieses und kein zweites.

**Tag-Präfix und Kollisionen:** Das Präfix `k-` ist für kern reserviert und fest (Svelte kompiliert
jede Element-Klasse einmal, und eine Klasse lässt sich nur unter einem Namen registrieren). Die
Registrierung ist idempotent (`customElements.get(tag)` vor `define`): mehrere Einstiegspunkte oder
zwei kern-Kopien auf einer Seite registrieren jeden Tag einmal, die erste gewinnt. Gehört ein
`k-*`-Tag schon einer anderen Bibliothek, lässt kern ihn in Ruhe und warnt einmal in der Konsole.

### Formulare: native Attribute und Validierung

Die Formular-Elemente reichen native Attribute an ihr inneres Feld weiter; Änderungen nach dem
Laden folgen, Entfernen entfernt sie auch innen:

| Element | weitergereichte Attribute (zusätzlich zu den eigenen Props) |
|---|---|
| `k-input` | `maxlength`, `minlength`, `pattern`, `readonly`, `autocapitalize`, `spellcheck`, `enterkeyhint`, `min`, `max`, `step`, `size`, `multiple`, `title`, `aria-label`, `aria-description` |
| `k-textarea` | `maxlength`, `minlength`, `readonly`, `autocomplete`, `autocapitalize`, `spellcheck`, `enterkeyhint`, `cols`, `wrap`, `title`, `aria-label`, `aria-description` (`rows` ist Prop) |
| `k-select` | `size`, `autocomplete`, `title`, `aria-label`, `aria-description` (`multiple` nicht: der Wert ist ein String; dafür `k-toggle-group`, `k-tag-input` oder Checkboxen) |
| `k-checkbox`, `k-slider` | `title`, `aria-label`, `aria-description` |
| `k-switch` | `required`, `title`, `aria-label`, `aria-description` |
| NumberInput, DatePicker | `min`, `max`, `readonly` (NumberInput) als Props; NumberInput-`step` ist die Pfeil-Schrittweite, keine Bedingung |

Für alle Formular-Elemente gilt außerdem: `autofocus` fokussiert das innere Feld, `form="id"`
verknüpft mit einem Formular außerhalb, `disabled` nimmt das Element aus Validierung und Versand
(beides nativ über `ElementInternals`). Ein `<fieldset disabled>` sperrt seine Elemente wie native Felder, auch verschachtelt
und mit Ausnahme der ersten `<legend>`; das eigene `disabled` bleibt, wie die Seite es gesetzt hat, und gilt nach dem
Freigeben weiter. Ein `<k-button href>` ist ein Link und bleibt darin wie ein nativer Link benutzbar. ID-Verweise (`aria-labelledby`, `aria-describedby`,
`list`) reichen nicht durch die Shadow-Grenze; dafür gibt es `label`, `hint` und `error`.

Die Validierung läuft wie bei nativen Feldern: `required`, `pattern`, `minlength`, `maxlength`,
`min`, `max` und `step` landen in `ElementInternals`, also wirken `form.checkValidity()`,
`form.reportValidity()`, die Prüfung beim Absenden, `:invalid`/`:user-invalid` und die Meldung des
Browsers am inneren Feld. Jedes Formular-Element hat `validity`, `validationMessage`,
`checkValidity()`, `reportValidity()` und `setCustomValidity()` wie ein natives Feld.
NumberInput und DatePicker prüfen `min`/`max`, RadioGroup (neu: `required`), Rating, Combobox,
ColorPicker, TagInput (mindestens ein Schlagwort) und FileDrop `required`, ToggleGroup `required` und `min` (Anzahl); ein halb gefüllter
PinInput oder CodeField ist ungültig, ebenso Text, der kein Datum, keine Farbe oder keine Zahl ist (nächster Abschnitt). Nach `el.value = …` sind `el.validity` und `el.checkValidity()` sofort aktuell;
`form.checkValidity()` im selben Task sieht die Änderung erst nach einem Mikrotask.
`form.reset()` setzt alle Felder auf ihren Anfangswert zurück. Wird ein Element entfernt und später wieder eingefügt, behält es
die Eingabe; der Anfangswert bleibt der vom ersten Einfügen.

In den Ereignissen der Formular-Elemente (`change`, `input`, `complete`, `files`) sind Formularwert und Gültigkeit schon
aktuell: `new FormData(form)`, `form.checkValidity()` und `form.requestSubmit()` sehen im Handler den gemeldeten Wert.

**Ungültiger Text macht das Feld ungültig** ([#252](https://github.com/Mozra-the-great/kern/issues/252)), wie das native `badInput`:
Solange in DatePicker, ColorPicker oder NumberInput etwas steht, das kein Datum (oder eins außerhalb von `min`/`max`), keine Farbe
oder keine Zahl ist, blockiert der Browser das Absenden, egal ob per Button, Enter oder `requestSubmit()`, auch bei optionalen Feldern
und schon beim Tippen. Ein leeres optionales Feld ist gültig. Das gilt für die Svelte-Komponenten in einem nativen `<form>`
(`setCustomValidity` am sichtbaren Textfeld) und für die Elemente (`validity.badInput`). Die Meldung kommt aus dem Katalog
(`invalidText`, bei der Zahl auch `minText` und `maxText`) und lässt sich per Prop ersetzen.

- **DatePicker, ColorPicker:** Beim Übernehmen (Verlassen des Feldes, Enter) wird der Wert bei ungültigem Text wie bisher leer und der
  Fehler sichtbar. Gültiger Text, der beim Absenden noch nicht übernommen ist, wird vorher übernommen: `onchange` (`change`) kommt
  vor `submit`; lehnt der Handler den Wert ab, prüft der Browser noch einmal. Eine Farbe, die die App setzt und die keine ist (`value="red"`), wird angezeigt und ist ebenfalls ungültig.
- **NumberInput:** Der Wert bleibt bei Text, der keine Zahl ist, die letzte gültige Zahl. Verlassen des Feldes und Enter zeigen sie wieder an und
  ziehen eine Zahl außerhalb von `min`/`max` auf die Grenze (Maximum 10: aus 500 wird 10). Ersetzt das den getippten Text, wird
  nicht im selben Zug abgeschickt: Enter zeigt die neue Zahl, erst das nächste Enter sendet. Beim Klick auf den Absende-Button genauso:
  Das Verlassen des Feldes setzt die neue Zahl noch vor dem Klick ein (`onchange` läuft), der Klick selbst wird mit der
  Begründung blockiert, der nächste sendet. Wer das Feld mit Tab verlässt, hat die Zahl gesehen; danach wird normal gesendet.
  Die Sperre nach dem blockierten Klick bleibt bis zur nächsten Taste oder zum nächsten Mausdruck, einem neuen Wert oder `disabled`, auch für
  ein `requestSubmit()` aus einem Timer: Ohne sie würde der Browser die Meldung sofort schließen.
  - **Trennzeichen** gelten nur dort, wo die Sprache sie setzt ([#260](https://github.com/Mozra-the-great/kern/issues/260)). Gruppiert „,“
    (Englisch) oder „.“ (Deutsch) die Tausender, ist ein einzelnes davon das Dezimalzeichen, außer es folgen genau drei Ziffern:
    `1,5` ist 1,5 und `1,000` ist 1000 in `en`, `1.5` ist 1,5 und `1.000` ist 1000 in `de`. Gruppen an unmöglichen Stellen
    (`1,00,5`, auch `0,123` in `en`) sind keine Zahl statt einer anderen. Leerzeichen gruppieren in jeder Sprache, indische
    Gruppen (`1,00,000`) in `en-IN` und ähnlichen, beide Apostrophe in `de-CH`. Ein eingefügter Text im `format` des Feldes
    (`1.234,50 €`, `12,5 %`) wird gelesen.
  - **Setzt die App während der Eingabe einen anderen Wert**, gewinnt er: Das Feld zeigt ihn sofort, der getippte Text ist weg, und das
    Verlassen des Feldes überschreibt ihn nicht (kein `onchange`). Den gerade gemeldeten Wert zurückzuschreiben ändert
    nichts, Text (`1.`, `1.50`) und Cursor bleiben. Wer den Wert bei jeder Taste rundet oder begrenzt, ersetzt also den Text.
  - **`readonly` während der Eingabe:** Das Feld zeigt seinen Wert (bei `12abc` die 12, auf `min`/`max` begrenzt), ohne `onchange`.
- **Die Sperre endet**, wenn der Text korrigiert oder geleert wird, ein anderer Wert von außen kommt, im Popup gewählt wird oder das Formular
  zurückgesetzt wird. Denselben Wert noch einmal zu setzen (`''`, wenn er schon leer ist) ändert nichts, der Text bleibt stehen; sonst
  würde ein Framework, das den gemeldeten Wert zurückschreibt, ihn löschen. Zum Leeren dient dann `form.reset()`.
- **`form.reset()`** verwirft die Eingabe: Die Svelte-Komponenten zeigen wieder den zuletzt übernommenen Wert (ihn selbst zurückzusetzen ist
  Sache der App), die Elemente den Anfangswert. FileDrop leert in beiden Fällen seine Liste und bricht das Lesen eines Ordners ab,
  weil der Browser die Dateien auch nicht mehr sendet; `files` ist danach `[]`, `onfiles` wird nicht aufgerufen.
- **Werte der App** prüfen gegen `min`/`max` nur die Elemente; die Svelte-Komponenten prüfen, was der Nutzer tippt.
- **Mit `novalidate`** prüft niemand: Datum und Farbe werden bei ungültigem Text leer gesendet, NumberInput sendet die letzte Zahl.

**Enter schickt das Formular ab**, nach denselben Regeln wie bei nativen Feldern: Enter klickt den ersten Absende-Button des
Formulars (`<button>`, `<input type="submit">` oder `<k-button type="submit">`, auch über `form="id"` verbunden). Ist der
gesperrt oder lädt er, passiert nichts. Ohne Absende-Button wird nur ein Formular mit einem einzigen Textfeld abgeschickt.
Validierung, `novalidate` und `submitter` (bei nativen Buttons) wirken wie bei einem Klick, das `change` einer offenen Eingabe
kommt vorher. `preventDefault()` auf `keydown` verhindert das Absenden, ein Enter der Zeicheneingabe (IME) löst es nicht aus.
Bewusst strenger als nativ: Die Tastenwiederholung eines gehaltenen Enter schickt nichts ab, sonst würde der Druck, der eine
Option wählt oder ein Schlagwort hinzufügt, gleich das halb ausgefüllte Formular absenden. Wer im eigenen `change`-Handler
`requestSubmit()` aufruft, sendet bei Enter doppelt, wie bei nativen Feldern.

| Element | Enter im Textfeld |
|---|---|
| `k-input`, `k-pin-input`, `k-code-field` | schickt ab |
| `k-number-input`, `k-date-picker`, `k-color-picker` | übernimmt den getippten Text und schickt ab; ist er kein Datum, keine Farbe oder keine Zahl, erscheint der Fehler (bei der Zahl der letzte Wert) und nichts wird gesendet, ebenso wenn eine Zahl auf `min`/`max` gezogen wird; im Kalender und im Farbfeld-Panel bleibt Enter Auswahl oder Klick |
| `k-combobox` | bei offener Liste oder getipptem Text: übernimmt die Option oder den Text; sonst schickt es ab |
| `k-tag-input` | mit Text oder markiertem Vorschlag: fügt das Schlagwort hinzu; im leeren Feld schickt es ab |
| `k-textarea` | neue Zeile |
| `k-toggle-group` (kein Textfeld) | auf einem Chip: schickt ab, wie auf einer nativen Checkbox; mit der Leertaste wird umgeschaltet |

`k-input`, `k-pin-input` und `k-code-field` spiegeln `value` nicht ins Attribut: Getippter Text steht nicht im Markup, wie bei nativen
Feldern. Das Attribut setzt weiterhin den Wert; lesen über die Property `el.value` oder `event.detail`, nicht über
`getAttribute('value')` oder CSS-Selektoren auf `[value]`.

### Autofill und Passwort-Manager

Geprüft mit Chrome 157 (Windows) und den Autofill-Diagnose-Schaltern
(`--show-autofill-type-predictions`, `--show-autofill-signatures`): Chrome erkennt die Felder in
`<k-input>` genauso wie native Felder. `autocomplete="username"`, `current-password`, `email` und
`one-time-code` ergeben dieselben Typen; der Passwort-Manager markiert Benutzername- und
Passwortfeld (`username_element`, `password_element`), und die Felder eines `<form>` aus
kern-Elementen bilden ein gemeinsames Formular. `autocomplete` und `name` gehen ans innere Feld,
`<k-code-field>` und `<k-pin-input>` setzen `one-time-code` selbst. Nicht geprüft: Firefox, Safari und
Passwort-Manager-Erweiterungen (die meisten durchsuchen offene Shadow Roots). Erkennt ein Manager
die Felder nicht, für Login, Registrierung und Passwort-Reset native `<input>` mit den Theme-Tokens
verwenden; die Werte gehen dann ohnehin direkt ins Formular.

### TypeScript und React 19

Die ausführliche Anleitung für React (Einrichten, Properties und Attribute, Ereignisse, Formulare, Übergang zu
Svelte, was die Test-App belegt) steht in [`docs/react.md`](docs/react.md).

Das Paket bringt Typen mit: `import '@mozra-the-great/kern/elements'` (oder ein einzelnes Element)
ergänzt `HTMLElementTagNameMap`, also ist `document.querySelector('k-input')` ein `KInputElement`
mit typisierten Props, `addEventListener('change', e => e.detail)` und `window.kern`. Datenformen wie
`TabItem`, `SelectOption` oder `MenuEntry` und pro Tag `K…Props`/`K…Events` sind exportiert.
Für JSX in React 19 einmal in der App:

```tsx
import '@mozra-the-great/kern/elements';
import type {} from '@mozra-the-great/kern/elements/react';

<k-input label="Name" value={name} required maxlength={60} onchange={(e) => setName(e.detail)} />
<k-modal open={open} title="Löschen?" onclose={() => setOpen(false)}>
	<p>…</p>
	<div slot="footer"><k-button onclick={() => setOpen(false)}>OK</k-button></div>
</k-modal>
<k-tabs tabs={tabs} value={tab} onchange={(e) => setTab(e.detail)} />
```

- **Properties vs. Attribute:** React 19 setzt eine Prop als Property, wenn das Element sie kennt
  (alle kern-Props, auch Arrays und Objekte wie `tabs` oder `options`), sonst als Attribut
  (`maxlength`, `pattern`, `aria-*`). JSON-Strings gehen auch, sind in React aber unnötig.
- **Ereignisse:** `on` plus exakter Ereignisname, klein geschrieben: `onchange` → `change`,
  `onclose`, `oncopy-error`; für die kern-Ereignisse kennen die Typen nur diese Schreibweise (`onChange` usw. sind dort weggelassen).
  Der Wert steht in `event.detail` und ist typisiert; native Ereignisse gehen klein geschrieben
  auch (`onclick`, `oninput`).
- **Slots:** Kinder mit `slot="footer"` usw.; Tab-Inhalte mit `data-tab`.
- **Kontrollierte Felder:** `value={x}` plus `onchange`. Ereignisse feuern nur bei
  Nutzereingaben, nie beim Setzen von `value`; das läuft also nicht in eine Schleife. `change`
  kommt beim Bestätigen (Blur/Enter), für jeden Tastendruck das native `oninput` nutzen und
  den Wert aus `e.currentTarget.value` lesen.
- **Formulare:** die Elemente sind echte Formularfelder (`name`, `FormData`, Reset, Validierung,
  `form`-Attribut); ein `<form onSubmit>` sieht sie wie native Felder. Absenden mit
  `<k-button type="submit">` oder Enter in einem Textfeld.

### React 19: ein getestetes Beispiel

Das Beispiel läuft als Test (`tests/fixtures/react-app`, Chromium, StrictMode, React im Entwicklungsmodus;
`tests/elements/react-*.spec.ts`). Ein Fehler in der Konsole oder ein `pageerror` lässt jeden dieser Tests
fehlschlagen.

```tsx
import { useState } from 'react';
import type { FormEvent } from 'react';
import '@mozra-the-great/kern/elements/button';
import '@mozra-the-great/kern/elements/input';
import '@mozra-the-great/kern/elements/select';
import '@mozra-the-great/kern/elements/checkbox';
import '@mozra-the-great/kern/elements/toaster'; // bringt auch window.kern.toast
import type {} from '@mozra-the-great/kern/elements/react';

const SIZES = [
	{ value: 's', label: 'Klein' },
	{ value: 'l', label: 'Groß' }
];

export function Example() {
	const [name, setName] = useState('');
	const [size, setSize] = useState('');
	const [agree, setAgree] = useState(false);

	function onSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault(); // nur aufgerufen, wenn alle Pflichtfelder gültig sind
		console.log(Object.fromEntries(new FormData(e.currentTarget)));
		window.kern?.toast.ok('Gespeichert');
	}

	return (
		<>
			<form
				onSubmit={onSubmit}
				onReset={() => {
					setName('');
					setSize('');
					setAgree(false);
				}}
			>
				<k-input name="name" label="Name" value={name} required minlength="3" onchange={(e) => setName(e.detail)} />
				<k-select name="size" label="Größe" value={size} options={SIZES} required onchange={(e) => setSize(e.detail)} />
				<k-checkbox name="agree" label="Einverstanden" checked={agree} required onchange={(e) => setAgree(e.detail)} />
				<k-button type="submit">Speichern</k-button>
				<k-button type="reset" variant="ghost">
					Zurücksetzen
				</k-button>
			</form>
			<k-toaster />
		</>
	);
}
```

Was die Tests festhalten (und worauf du dich verlassen kannst):

- **Elemente vor dem ersten Render registrieren**, also statisch importieren wie oben. Rendert React ein
  `<k-select options={…}>`, bevor das Element definiert ist, schreibt es das Array als Attribut
  (`"[object Object]"`); beim späteren Upgrade wirft das einen `SyntaxError` und die Option fehlt, bis React die Prop
  neu setzt.
- **Properties, Attribute, Ereignisse:** Arrays und Objekte (`options`, `tabs`, `rows`, `items`) kommen als Property
  an, auch wenn sie bei jedem Render neu erzeugt werden (kein Ereignis, keine Schleife). `maxlength`, `pattern`,
  `minlength` und `aria-*` bleiben Attribute und erreichen das innere Feld. `on<ereignis>` kleingeschrieben
  (`onchange`, `onclose`, `oncancel`) bekommt das richtige `detail`; `onChange` kennen die Typen für kern-Ereignisse nicht.
  Boolean-Props mit Vorgabe `true` schaltest du über die camelCase-Property ab (`closeOnBackdrop={false}`,
  `dismissible={false}`); `close-on-backdrop={false}` wäre in React nur ein entferntes Attribut.
- **Kein Ereignis außer bei Nutzereingaben:** weder beim Mounten (auch nicht im doppelten Mount von StrictMode) noch
  bei geänderten Props, noch beim Schließen aus React (`open={false}`). Ein kontrollierter Wert (React-State →
  Element → Eingabe → `onchange` → State) braucht pro Eingabe einen Commit und verliert die Cursorposition nicht,
  auch wenn `oninput` den State bei jedem Tastendruck zurückschreibt.
- **Formulare:** `name`, `disabled` und `form="id"` funktionieren als Props (React setzt sie als Property): die Felder
  stehen in `FormData`, ein `disabled` Feld wird nicht gesendet und nicht validiert, `form` verbindet ein Feld
  außerhalb des `<form>`. `required`, `pattern`, `minlength` blockieren das Absenden über ElementInternals;
  `ref.current.setCustomValidity('…')` markiert ein Feld als ungültig (Serverfehler). `<form onReset>` setzt
  den State zurück, die Elemente kehren selbst auf ihren Anfangswert zurück (`k-button type="reset"` auch bei
  Elementen mit der id `reset` oder `submit`).
- **Refs:** `ref` liefert die Elementinstanz mit `form`, `validity`, `checkValidity()`, `setCustomValidity()` und den
  Methoden des Elements (`reset()` bei `<k-file-drop>`). Ein Callback-Ref mit Cleanup funktioniert.
- **Overlays:** `open={state}` öffnet und schließt `k-modal`, `k-drawer` und `k-popover`; Escape, ✕ und Hintergrund
  melden `cancel` und `close` (`preventDefault()` in `oncancel` hält offen). Kinder, die React rendert (auch
  `slot="footer"`), bleiben lebendig. Wird das Element ausgehängt, solange es offen ist, wird auch die
  Scroll-Sperre der Seite wieder gelöst.
- **Toasts und Texte sind seitenweit:** zwei React-Roots teilen sich Toast-Speicher und Textkatalog. Ein Toast aus
  einem Root erscheint in jedem `<k-toaster>`; `window.kern.strings.set(window.kern.strings.de)` schaltet alle
  eingehängten Elemente in allen Roots ohne React-Render um.
- **Aufräumen:** Aushängen eines Roots entfernt Elemente und Listener auf `window`/`document`; erneutes Einhängen
  funktioniert und verdoppelt keine Handler. Schlüssel-Listen (`key`) dürfen umsortiert werden: die Elemente behalten
  Wert und Shadow DOM.

Lokal: `npm run build`, dann `npm run test:elements` (baut die App mit `npm run build:react-app`);
`npm run test:types` prüft die App zusätzlich mit strengem TypeScript.

### Manifest

`custom-elements.json` (Custom Elements Manifest 2.1, im Paket und als
`@mozra-the-great/kern/custom-elements.json`) beschreibt alle Tags mit Attributen, Properties,
Typen, Ereignissen samt `detail`-Typ und Slots, z. B. für Editor-Unterstützung und Doku-Werkzeuge.
`scripts/elements-manifest.mjs` erzeugt es und die Typen aus den Wrappern in `src/elements/`;
CI prüft, dass die eingecheckte Datei aktuell ist. Aus dem Manifest und den Svelte-Typen entsteht die
[API-Referenz](docs/api/reference.md) (`npm run docs:api`, in CI `npm run docs:check`).

## Zeichen: Icon

Für Knöpfe, Menüs und Felder bringt kern 116 Zeichen in einer Farbe mit: Haus, Lupe, Zahnrad, Stift, Papierkorb, Glocke und so weiter. Jedes
ist in allen vier Stilen gezeichnet. `Icon` (Custom Element `<k-icon>`) zeigt eines in der Farbe des Textes daneben, und welche der vier
Zeichnungen man sieht, entscheidet das Theme, per CSS und ohne Skript: auch auf dem Server und in einem Teil der Seite mit eigenem Theme.

```svelte
<script>
  import { Button, Icon, IconButton } from '@mozra-the-great/kern';
  import { iconBell, iconSearch } from '@mozra-the-great/kern/icons';
</script>

<Button><Icon icon={iconSearch} />Suchen</Button>
<IconButton label="Mitteilungen"><Icon icon={iconBell} /></IconButton>
<Icon icon={iconBell} size="lg" label="Neue Mitteilungen" />
```

```html
<k-button><k-icon name="search"></k-icon>Suchen</k-button>
<k-icon-button label="Mitteilungen"><k-icon name="bell"></k-icon></k-icon-button>
<k-icon name="bell" size="lg" label="Neue Mitteilungen"></k-icon>
```

Was es gibt und was jedes bedeutet, steht in [docs/icons.md](docs/icons.md), in der Demo lässt es sich durchsuchen.

- **Nur was du importierst, landet im Bundle.** Jedes Zeichen ist ein eigenes Modul (`iconArrowLeft` aus `kern/icons` oder
  `kern/icons/arrow-left`). Kommt der Name erst zur Laufzeit, etwa aus einem CMS: `isIconName(name)` prüft ihn, `ICON_LOADERS[name]()` lädt
  das Zeichen nach. `ICON_NAMES` und `ICON_GROUPS` nennen alle, zum Beispiel für eine Auswahl.
- **Größe:** `xs` neben Kleingedrucktem, `sm` in Feldern, `md` (Standard) in Knöpfen und Menüs, `lg` allein; die Maße gehören dem Theme
  (`--k-icon-xs` bis `--k-icon-lg`). Eine Zahl sind CSS-Pixel. Code ist Pixel-Art auf einem Raster von 20: Dort sind
  nur 20 und 40 Pixel scharf, und genau diese Maße nimmt das Theme.
- **`label` nur, wenn kein Text daneben steht.** Sonst ist das Zeichen Dekoration und für Screenreader nicht da. Im `IconButton` trägt der Knopf
  den Namen.
- **Rechts nach links:** Zeichen, die in Leserichtung zeigen (Pfeil zurück, Anmelden, Senden), spiegeln sich dort von selbst; `mirror`
  überstimmt das. Gib der Seite neben `dir="rtl"` auch ihr `lang`: Vite macht aus `:dir(rtl)` für ältere Browser eine Liste von Sprachen.
- **Eigene Zeichen** haben dieselbe Form, auf einem Raster von 24: `{ line: [['M4 12h16', 2]] }` ist eine Linie mit Strichstärke 2, ohne Zahl eine
  Fläche, mit `0` eine Fläche mit Löchern. Eine Zeichnung genügt, sie gilt dann in jedem Theme.
- **Eigenes Theme:** `--k-icon-code`, `-pop`, `-line` und `-flower` sind `display`-Werte; genau einer ist an (`inline`), ohne Angabe Line.

`<k-icon>` lädt jedes Zeichen beim ersten Zeigen aus einer eigenen kleinen Datei in `dist-elements/chunks/`. Wer `kern-elements.js` einzeln
ausliefert, legt diesen Ordner daneben; die Zeichen, die kerns Komponenten selbst brauchen, stecken schon darin. Fehlt eine Datei, bleibt das
Feld leer und die Konsole sagt es.

## Mascot (Pixel-Art)

Die Laufzeit für die Pixel-Art von Code (gezeichnet für stuffcloud) liegt in kern (Entscheidung in #55; Verhalten nach
stuffclouds ADR 0008). `Mascot` (Custom Element `<k-mascot>`) zeigt **jede** mitgelieferte SVG aus
`assets/code/` (oder eine eigene) als `<img>`:

- nur ganzzahlige Skalen: `scale` (Standard 8) und `compactScale` unter 760 px; Bruchteile werden
  abgeschnitten, alles unter 1 wird 1. `width`/`height` reservieren die Box, bevor das Bild lädt
  (kein Layout-Shift);
- Leerlauf-Wippen nur mit `transform` und `steps(1)`, Periode und Höhe über die Tokens
  `--k-mascot-bob-period` (1.2s) und `--k-mascot-bob-offset` (4px);
- pausiert außerhalb des Viewports (`IntersectionObserver`) und in Hintergrund-Tabs
  (`visibilitychange`); `data-motion` ist `running`, `paused` oder `still`;
- bei `prefers-reduced-motion: reduce` die stille Pose (per CSS, folgt einer Änderung ohne Reload),
  `animated={false}` ebenso;
- dekorativ (`alt=""`, `aria-hidden`), mit `label` ein benanntes Bild; kein Text, kein Canvas;
- optional auf der Bühne: `stage` (Attribut `stage`) malt `--k-bg-stage` hinter die Figur, mit Luft rundum
  (`--k-stage-pad`, oben zusätzlich die Wipp-Höhe), und zieht den Umriss des Themes um ihre Silhouette, Kostüm
  oder Saison-Accessoire eingeschlossen (siehe „Sticker“, Bühne).

**Regel: Maskottchen sprechen nie, und es gibt keinen Füllertext.** Keine Sprechblasen, keine Begrüßungen, kein
Marketingtext neben der Figur: Seiten tragen Beschriftungen, Zustand und Daten. Eine Figur ist Beiwerk, nie der
einzige Träger einer Aussage. Das gilt für Stuffy und für die ganze Besetzung; `Mascot` zeichnet deshalb nur das Bild
und kennt keinen Text-Slot. Wenn ein Bild etwas bedeutet (die Seite ist abgelaufen), sag es in `label` oder im
umgebenden Text; sonst bleibt es dekorativ. Easter Eggs nehmen nie den Fokus und verdecken keinen Inhalt.

```svelte
<script>
  import { Mascot } from '@mozra-the-great/kern';
  import axo from '@mozra-the-great/kern/assets/code/mascots/axo.svg?url';
</script>

<Mascot name="stuffy" src={axo} scale={16} compactScale={10} />
<Mascot name="tool-stickers/sticker-qr" base="/art/code" scale={4} animated={false} />
<Mascot src="/eigene/art.svg" cols={12} rows={9} label="Seite abgelaufen" />
```

`name` ist ein Maskottchen-Name oder ein Pfad unter `assets/code/` ohne `.svg`; daraus kommt
das Pixelraster (`CODE_ART`). Die URL kommt aus `src` oder aus `base` (wo du den Ordner
`assets/code/` ausspielst) plus Pfad. Für Art außerhalb des Katalogs `cols`/`rows` angeben. Ein eigenes Bild unter dem Namen eines
Maskottchens (`src` mit anderen `cols`/`rows` als die mitgelieferte Figur) bleibt auch in der Saison, wie es ist.

**CSP:** Die Bilder müssen Dateien vom eigenen Origin sein (`img-src 'self'`), keine `data:`-URIs.
Vite inlined kleine Assets per Standard als `data:` – fast alle SVGs sind unter 4 kB. Deshalb entweder
SVGs nie inlinen:

```js
// vite.config.js
export default { build: { assetsInlineLimit: (file) => (file.endsWith('.svg') ? false : undefined) } };
```

oder den Ordner `node_modules/@mozra-the-great/kern/assets/code/` beim Build nach `public/`
kopieren und `base` setzen. Ohne Bundler: `<k-mascot name="stuffy" base="/art/code"></k-mascot>`.

Die Besetzung (Stuffy und acht Easter-Egg-Tiere) und ihre Namen für den 1:1-Umstieg aus stuffcloud
(`MASCOT_SOURCES`, gleiche Felder `file`/`animal`/`cols`/`rows`, dazu `art` und `role`: `main` für Stuffy, sonst
`easter-egg`). Der alte Pfad `@mozra-the-great/kern/assets/stuffcloud/*` löst bis 1.0 weiter auf `assets/code/*` auf (Alias in `exports`); `base` ist deine
eigene URL und bleibt, wie sie ist:

| Name | Aliase | Datei | Tier | Rolle und Auftritt in stuffcloud |
| --- | --- | --- | --- | --- |
| `stuffy` | `axo`, `axolotl` | `mascots/axo.svg` | Axolotl | Hauptfigur: Startseite, Werkzeuge, Formulare |
| `mochi` | `cat` | `mascots/mascot-cat.svg` | Katze | Konami-Code: läuft am unteren Rand entlang |
| `hop` | `frog` | `mascots/mascot-frog.svg` | Frosch | ein Werkzeug ist fertig: hüpft über das Ergebnis |
| `bun` | `bunny` | `mascots/mascot-bunny.svg` | Hase | selten (jeder 20. Seitenaufruf): schaut vom Rand herein |
| `bloop` | `jelly`, `jellyfish` | `mascots/mascot-jelly.svg` | Qualle | lange Aufträge: schwebt im Fortschrittsbalken |
| `waddle` | `penguin` | `mascots/mascot-penguin.svg` | Pinguin | Dezember bis Februar: rutscht über die Startseite |
| `ember` | `fox` | `mascots/mascot-fox.svg` | Fuchs | "Nach dem Lesen verbrennen": erscheint, wenn die Seite verbraucht ist |
| `boo` | `ghost` | `mascots/mascot-ghost.svg` | Geist | abgelaufene Seiten und 404 |
| `cumulo` | `cloudy`, `cloud` | `mascots/mascot-cloudy.svg` | Wolke | Seite veröffentlicht; fünf Klicks aufs Logo: zieht vorbei |

Die letzte Spalte ist die Verwendung in stuffcloud (aus dessen Referenz), kein Verhalten von kern: `Mascot` zeichnet
und wippt, wann und wo eine Figur auftaucht, entscheidet die Seite. Aliase sind nur andere Schreibweisen
(`<Mascot name="axo" />` zeichnet Stuffy); `data-mascot` und `MASCOT_NAMES` kennen nur den Hauptnamen,
`MASCOT_ALIASES` listet die Aliase, `resolveMascotName(name)` löst Namen und Aliase auf (Pfade und
Unbekanntes ergeben `undefined`). Die Kleider der Figuren je Saison (Stuffys Kostüme in `outfits/`, die Hüte der anderen) sind
Saison-Art, keine Besetzung (siehe „Saison- und Sondertag-Sets“).

Weitere Exporte: `MASCOT_NAMES`, `MASCOT_ALIASES`, `isMascotAlias`, `resolveMascotName`, `artPath`, `artUrl(base, name)`, `normaliseScale`, `integerScale`
(größte ganze Skala für eine Zielbreite), `mascotSize`, `BOB_PERIOD_MS`, `BOB_OFFSET_PX`,
`COMPACT_MAX_WIDTH_PX`. Stuffclouds Benchmark (`bench/`) bleibt in stuffcloud; kern prüft dasselbe
Verhalten mit Playwright (`tests/mascot/`).

**Maskottchen der anderen Marken** (Pop, Line) sind Vektorgrafiken, keine Pixel-Art. `Mascot` ist für
ganzzahlige Pixelraster gebaut (`scale` = CSS-Pixel pro Art-Pixel, Wippen in `steps(1)`), deshalb gibt es
dafür keinen `brand`-Schalter. Zeig sie als normales Bild in der Größe, die du brauchst:

```svelte
<script>
  import stuffy from '@mozra-the-great/kern/assets/pop/mascots/stuffy.svg?url';
  import cumulo from '@mozra-the-great/kern/assets/line/mascots/cumulo.svg?url';
</script>

<img src={stuffy} alt="" width="160" height="160" loading="lazy" />
<img src={cumulo} alt="Cumulo, eine kleine Wolke" width="180" height="151" />
```

`width`/`height` im Seitenverhältnis des `viewBox` (steht in `assets/<marke>/manifest.json`) reservieren
die Box. Wer trotzdem `<k-mascot>` nimmt (`src` plus `cols`/`rows` = `viewBox`-Breite/-Höhe, `scale={1}`),
bekommt die Grafik in ihrer `viewBox`-Größe; andere Größen gehen damit nicht.

## Sticker (Tool-Sticker)

Die 42 Tool-Sticker aus `assets/code/tool-stickers/` zeichnet `Sticker` (Custom Element `<k-sticker>`) über ihren Namen,
den Dateinamen ohne `sticker-` und `.svg` (`qr`, `pdf-merge`, `json`). Es ist die schmale Schwester von `Mascot`: dieselbe
Art, dieselbe URL-Regel, aber ein Sticker bewegt sich nie.

- nur ganzzahlige Skalen: `scale` (Standard 3, also 48 px) und `compactScale` unter 760 px; Bruchteile werden abgeschnitten, alles
  unter 1 wird 1. `width`/`height` reservieren die Box (kein Layout-Shift), `image-rendering: pixelated`;
- feste Farben: die Grafik bringt ihre eigenen mit und folgt keinem Theme, gezeichnet für eine dunkle Fläche;
- dekorativ (`alt=""`, `aria-hidden`, nie fokussierbar), mit `label` ein benanntes Bild. `label` nur setzen, wenn der
  Sticker allein sagt, was gemeint ist; steht der Name des Tools daneben, bleibt er dekorativ;
- ein `<img>` auf eine Datei vom eigenen Origin, also reicht `img-src 'self'` (keine `data:`-URIs, siehe „Mascot“, CSP);
- optional auf der Bühne (#194): `stage` (Attribut `stage`) malt `--k-bg-stage` hinter den Sticker, mit `--k-stage-pad`
  Luft (Standard `--k-space-3`), und zieht den Umriss des Themes um seine Silhouette: `--k-stage-outline` und
  `--k-stage-outline-w` (ganze Pixel, 0 bis 4). Code zeichnet 2 px Weiß wie die Design-Referenz (4,23:1 auf dem Violett,
  so erreicht jeder der 51 Code-Sticker und -Maskottchen 3:1), Pop, Flower und Line haben in ihren Designs keinen Umriss
  und lassen ihn aus. Nur CSS (harte `drop-shadow`-Schritte, scharf in jeder ganzen Skala, kein Inline-Style); bei
  erzwungenen Farben ist die Fläche `Canvas` und der Umriss `CanvasText`, im Druck fallen beide weg
  ([docs/themes.md](docs/themes.md#stage-outline-194)).

```svelte
<script>
  import { Sticker } from '@mozra-the-great/kern';
  import qr from '@mozra-the-great/kern/assets/code/tool-stickers/sticker-qr.svg?url';
  import json from '@mozra-the-great/kern/assets/code/tool-stickers/sticker-json.svg?url';
</script>

<Sticker name="qr" src={qr} />
<Sticker name="pdf-merge" base="/art/code" scale={6} compactScale={4} label="PDFs zusammenfügen" />
<Sticker name="json" src={json} stage />
```

```html
<k-sticker name="qr" base="/art/code" scale="6"></k-sticker>
<k-sticker name="pdf-merge" base="/art/code" label="PDFs zusammenfügen"></k-sticker>
<k-sticker name="json" base="/art/code" stage></k-sticker>
```

`name` ist typisiert (`StickerName`, die Liste steht in `STICKER_NAMES`); ein unbekannter Name aus untypisiertem Code
zeichnet nichts und wirft nicht. Die URL kommt aus `src` oder aus `base` (wo du `assets/code/` ausspielst) plus Pfad;
`src` gewinnt. Weitere Exporte: `stickerUrl(base, name)`, `stickerPath(name)`, `stickerGrid(name)` (Pixelraster),
`isStickerName`.

**Kategorien:** `STICKER_CATEGORY` ordnet jedem Sticker eine Tool-Kategorie zu, `STICKERS_BY_CATEGORY` und
`stickersOfCategory(category)` liefern die Sticker einer Kategorie in Anzeigereihenfolge. Die Kategorienamen sind
neutrale Wörter (`STICKER_CATEGORIES`): `pdf`, `images`, `convert`, `time`, `network`, `text`, `dev`, `hosting`.

```ts
import { STICKER_CATEGORY, stickersOfCategory } from '@mozra-the-great/kern';

STICKER_CATEGORY.qr; // 'text'
stickersOfCategory('network'); // ['subnet', 'mac']
```

Welche Sticker in welche Kategorie gehören, steht in `assets/README.md` („Tool stickers“), dort auch Lizenz und
Namensnennung der Grafiken.

## Tool-Icons in jedem Stil

Zu jedem der 42 Tools gibt es ein Bild in allen vier Stilen: den Pixel-Sticker in Code und je ein Icon in Pop, Line und Flower. Dazu ein Bild
für jeden Bereich (`TOOL_AREAS`: die acht Sticker-Kategorien und `account`) und sechs Zeichen in `<stil>/marks/` (`build`, `tmpl`, `dice`, `folder`,
`mail`, `lock`). Nur die Dateinamen unterscheiden sich zwischen den Stilen; `toolIconPath` und `areaIconPath` kennen sie:

```ts
import { areaIconPath, toolIconPath } from '@mozra-the-great/kern';

toolIconPath('img-crop', 'code'); // 'code/tool-stickers/sticker-img-crop'
toolIconPath('img-crop', 'pop'); // 'pop/tool-icons/images-crop'
toolIconPath('json', 'flower'); // 'flower/tool-icons/convert-json'
areaIconPath('dev', 'line'); // 'line/tool-icons/dev', für 'code' ein Zeichen: 'code/marks/dev'
```

Der Pfad gilt unter `assets/`, ohne `.svg`. Den Code-Sticker zeichnet `Sticker` in ganzen Skalen; die anderen sind Vektorgrafiken für ein normales
`<img alt="">` neben dem sichtbaren Namen des Tools, scharf in jeder Größe (gezeichnet für 24 px aufwärts):

```svelte
<img src={`/art/${toolIconPath('qr', stil)}.svg`} alt="" width="40" height="40" loading="lazy" />
```

## Saison- und Sondertag-Sets (optional)

17 Sets vom Winter bis Weihnachten bringen Deko aus der Code-Pixel-Art mit: ein paar Partikel, die langsam **hinter**
dem Inhalt fallen, eine Leiste unter dem Header oder über dem Footer, ein Eck-Motiv und ein Accessoire für die
Maskottchen (Mütze, Hasenohren, Hexenhut …). Der Theme-Button bekommt solange einen Saison-Knopf mit Symbol und Namen
des Sets; er öffnet eine Karte mit zwei kurzen Fakten (die [Theme-Texte](#theme-texte)) und einem Schalter, mit dem
Besucher die Deko ausblenden. **Ohne Aufruf passiert nichts:** Bis `setSeason` läuft, zeichnet keine Komponente etwas
davon.

```svelte
<script lang="ts">
  import { setSeason, SeasonDecor, ThemeToggle, Mascot } from '@mozra-the-great/kern';

  // Einmal beim Start: das Set des Tages ('auto'), ein festes ('christmas') oder keins ('off').
  // base: wo du assets/code/ ausspielst (wie bei Mascot); persist merkt sich den Schalter der Besucher.
  setSeason('auto', { base: '/art/code', timeZone: 'Europe/Berlin', persist: 'kern-season' });
</script>

<SeasonDecor />                     <!-- Partikel und Eck-Motiv, fest hinter dem Inhalt -->
<header>… <ThemeToggle /></header>  <!-- Hell/Dunkel plus Saison-Knopf -->
<SeasonDecor edge="top" />          <!-- Leiste unter dem Header (nur bei Sets, deren Leiste oben sitzt) -->
<main>… <Mascot name="stuffy" base="/art/code" /></main>  <!-- Stuffy im Kostüm des Sets -->
<SeasonDecor edge="bottom" />       <!-- Leiste über dem Footer -->
<footer>…</footer>
```

```html
<!-- Custom Elements: kern-elements.js (oder elements/season) bringt window.kern.season -->
<k-season-decor></k-season-decor>
<header>… <k-theme-toggle></k-theme-toggle></header>
<k-season-decor edge="top"></k-season-decor>
<main>…</main>
<k-season-decor edge="bottom"></k-season-decor>
<script type="module">
  kern.season.set('auto', { base: '/art/code' });
  kern.themeTexts.set(kern.themeTexts.de); // die Fakten auf Deutsch; die Set-Namen kommen mit kern.strings.set(kern.strings.de)
</script>
```

**Was ins Bundle kommt.** Den Code der Saison (Datumsregeln, Art-Tabelle, Fakten, die Karte mit `Popover` und `Switch`)
bringt der Import von `setSeason` mit. Eine App mit `ThemeToggle`, die `setSeason` nie importiert, lädt ihn nicht; ihr Build
enthält nur einen getrennten Chunk (`season-kit`), den die Seite nicht anfordert. Mit `setSeason` steht der Saison-Knopf im selben Render, auch
im Server-Render und beim Hydrieren. Der Chunk ist für einen Fall da: Eine andere kern-Kopie auf der Seite setzt die Saison
(etwa `window.kern.season.set` neben dem Svelte-Paket). Dann lädt `ThemeToggle` ihn nach, und der Knopf erscheint einen
Request später, im Server-Render nicht; wer das vermeiden will, ruft `setSeason` aus derselben Kopie auf wie der Toggle. Lädt
der Chunk nicht, bleibt der einfache Schalter. Bei den Custom Elements gilt dasselbe: `elements/theme-toggle` kommt ohne
Saison, `elements/season` bringt sie mit.

**Mit Bundler** (jede Datei bekommt ihre eigene URL) ist `base` eine Funktion vom Pfad unter `assets/code/` zur URL:

```ts
const art = import.meta.glob<string>('/node_modules/@mozra-the-great/kern/assets/code/{seasonal,outfits}/*.svg', {
  eager: true,
  query: '?url',
  import: 'default'
});
setSeason('auto', { base: (path) => art[`/node_modules/@mozra-the-great/kern/assets/code/${path}.svg`] });
```

In `outfits/` liegen Stuffys Kostüme. Liefert die Funktion für ein Teil `undefined`, fehlt nur dieses Teil (ohne Kostüm trägt Stuffy den
Hut des Sets). Ohne `base` zeigt der Theme-Button den Namen ohne
Symbol, und Deko und Accessoires bleiben weg.

**Das Abzeichen im eigenen Stil.** Jeder Stil hat für jedes Set ein Abzeichen, im Advent mit einer Kerze mehr je Sonntag. `badges`
sagt, wo sie liegen: die URL des Ordners `assets/` (der mit `code/`, `pop/`, `line/` und `flower/`, nicht `assets/code/`) oder eine Funktion
vom Pfad darunter (`pop/seasonal/badge-easter`) zur URL. Der Saison-Knopf zeigt dann das Abzeichen des aktiven Themes und wechselt mit ihm,
ohne Skript und schon im Server-Render; geladen wird nur das sichtbare. Ohne `badges` zeigt er in jedem Theme das Pixel-Bild aus `base`, ebenso
für einen Stil, zu dem die Funktion nichts liefert.

```ts
setSeason('auto', { base: '/art/code', badges: '/art' });
```

```ts
const files = import.meta.glob<string>('/node_modules/@mozra-the-great/kern/assets/{*/seasonal,code/outfits}/*.svg', {
  eager: true,
  query: '?url',
  import: 'default'
});
const url = (path: string) => files[`/node_modules/@mozra-the-great/kern/assets/${path}.svg`];
setSeason('auto', { base: (path) => url(`code/${path}`), badges: url });
```

Ein eigenes Theme zeigt das Pixel-Bild von Code. Soll es ein anderes zeigen, schaltet es die Tokens um (`display`-Werte):
`--k-season-badge-code: none; --k-season-badge-pop: block;`. Die Größe steht in `--k-season-badge-size` (24 px, in Code 32 px);
das Pixel-Bild von Code nimmt überall mindestens 32 px, damit jeder seiner 16 Bildpunkte ganze CSS-Pixel bekommt.

**Die Sets und ihre Tage** (deutscher Kalender, wie in der Designreferenz; bewegliche Tage werden berechnet):

| Set (`SeasonSet`) | Zeitraum | Deko |
| --- | --- | --- |
| `winter` | 3. Januar bis Ende Februar, 27. bis 30. Dezember | Schneeflocken, Eiszapfen (oben), Mütze |
| `newYear` | 31. Dezember bis 2. Januar | Konfetti, Funken (unten), Feuerwerk, Partyhut |
| `valentine` | 13. und 14. Februar | Herzen, Herzgirlande (oben), Herz |
| `carnival` | Weiberfastnacht (Ostern − 52) bis Fastnachtsdienstag (Ostern − 47) | Konfetti, Wimpel (oben), Narrenkappe |
| `womensDay` | 8. März | Veilchen (unten), Venus-Zeichen, Veilchen |
| `earthDay` | 22. April | Gras (unten), Erdkugel, Keimling |
| `easter` | zwei Wochen vor Ostern bis Ostermontag | Eier (unten), Hasenohren |
| `europeDay` | 9. Mai | EU-Flagge, Sternenkranz |
| `pride` | 1. bis 30. Juni | Regenbogenlinie (oben), Regenbogen |
| `autumn` | 1. September bis 30. November | Blätter, Laubhaufen (unten), Blatt |
| `unityDay` | 3. Oktober | Schwarz-Rot-Gold-Linie (oben), Fahnenband |
| `harvest` | Woche bis zum ersten Sonntag im Oktober (Montag bis Sonntag) | Blätter, Ernte (unten), Apfel |
| `halloween` | 24. Oktober bis 2. November | Fledermäuse, Kürbisse (unten), Spinne, Hexenhut |
| `stNicholas` | 6. Dezember | Stiefel (unten), Mitra |
| `humanRightsDay` | 10. Dezember | Menschen an der Hand (unten), Taube |
| `advent` | erster Advent bis 23. Dezember | wie Weihnachten, dazu der Kranz mit 1 bis 4 Kerzen |
| `christmas` | 1. bis 26. Dezember | Schneeflocken, Lichterkette (oben), Weihnachtsmütze |

Überschneiden sich Zeiträume, gewinnen Sondertage vor Festen (Weihnachten, Advent, Ostern, Halloween, Erntedank) und
Feste vor Jahreszeiten; unter den Sondertagen der kürzere (`SEASON_PRIORITY`): Der 6. und der 10. Dezember schlagen den
Advent, der Frauentag den Karneval, wenn der bis in den März reicht. Frühling und Sommer haben bewusst kein Set.

**Datumsregeln als reine Funktionen.** Ein Tag ist ein Kalenderdatum (`{ year, month, day }`), kein Zeitpunkt; deshalb
ergeben die Regeln in jeder Zeitzone dasselbe. Ein `Date` wird in `timeZone` (IANA, Standard: die Zone des Geräts) in
ein Datum übersetzt, ein String `YYYY-MM-DD` gilt als dieses Datum (nie als UTC-Zeitpunkt):

| Funktion | Ergebnis |
| --- | --- |
| `seasonOn(tag, timeZone?)` | `{ set, candles }` des Tages oder `undefined`; `candles` = brennende Adventskerzen (1 bis 4, sonst 0) |
| `resolveSeason(wahl, tag, timeZone?)` | wie `seasonOn` für `'auto'`, ein festes Set für ein Set (fester Advent: Kerzen des Tages, außerhalb 4), `undefined` für `'off'` |
| `easterSunday(jahr)`, `carnival(jahr)`, `adventSunday(jahr, n)`, `adventCandles(tag)`, `harvestSunday(jahr)` | die beweglichen Tage |
| `seasonWindows(jahr)`, `seasonSetsOn(tag)` | alle Zeiträume eines Jahres; alle Sets eines Tages nach Vorrang |
| `calendarDate(date, timeZone?)`, `toCalendarDate(wert, timeZone?)` | Kalenderdatum aus `Date` oder `YYYY-MM-DD` |
| `SEASON_ART`, `seasonArtOf(tag)`, `accessoryBox(maskottchen, set)` | die Code-Art jedes Sets (Abzeichen, Stuffys Kostüm, Hut, Deko), Kranz mit Kerzen im Advent, Sitz des Accessoires |
| `seasonBadgePath(tag, stil)` | Pfad des Abzeichens eines Tages in einem Stil (`ART_STYLES`: `code`, `pop`, `line`, `flower`), im Advent nach Kerzen: `line/seasonal/badge-advent-2` |
| `seasonVectorArt(set)` | Pfade der Vektorgrafik des Sets: Stuffys Outfits (`pop/outfits/stuffy-<set>.svg`, `line/outfits/…`) und die Abzeichen von Pop, Line und Flower (`pop/seasonal/badge-<set>.svg` …) |

**Zustand der Seite.** `setSeason(wahl, { base, badges, date, timeZone, persist })` gibt das aktive Set zurück und gilt für die
ganze Seite, beide Builds eingeschlossen (`globalThis[Symbol.for('kern.season')]`, wie die Texte). `getSeason()` liest
den Zustand, `season()` reaktiv in Svelte, `resetSeason()` schaltet ab. Der Tag wird beim Aufruf bestimmt; wer eine
Seite über Mitternacht offen hält, ruft `setSeason` noch einmal auf. Im Server-Render gilt der Zustand für alle Anfragen:
dort `setSeason` nur mit denselben Argumenten für jede Anfrage aufrufen (oder erst im Browser). Weicht der Browser vom Server ab (Deko
ausgeblendet, Saison erst im Browser gesetzt, eine Seite von gestern aus dem Cache), stehen nach dem Hydrieren trotzdem die richtigen Bilder da. `setSeasonDecorations(false)`
ist der Schalter der Besucher (der Theme-Button ruft ihn): Partikel, Leisten, Eck-Motiv und Accessoires verschwinden, der
Saison-Knopf bleibt, damit man die Deko zurückholen kann. Mit `persist` wird der Schalter in `localStorage` gemerkt.

**Komponenten.**

- `SeasonDecor` / `<k-season-decor>`: ohne `edge` die Kulisse (`position: fixed`, `z-index: -1`, `pointer-events: none`):
  Sie liegt auf dem Seitenhintergrund und unter allem im Fluss. Das Eck-Motiv beginnt 80 px unter dem oberen Rand (Platz
  für den Header), bei einem Set mit Leiste unter dem Header um deren Höhe tiefer; was an einem Faden hängt, kommt von
  ganz oben. `contained` hält die Kulisse in einer positionierten Box (Vorschau). Mit `edge="top"`/`"bottom"` die Leiste des Sets, **im Fluss** der Seite: Sie nimmt ihre eigene Höhe ein und
  liegt nie über Text oder Bedienelementen.
- `ThemeToggle` / `<k-theme-toggle>`: zeigt neben dem Schalter den Saison-Knopf, solange ein Set aktiv ist (ein normales
  Popover: Enter oder Leertaste öffnet, Escape schließt und gibt den Fokus zurück). `seasonal={false}` (`seasonal="false"`)
  lässt ihn weg; `ondecorations` (Event `decorations`, `detail`: `true`/`false`) meldet den Schalter der Besucher.
  Der Knopf heißt für Screenreader „Christmas (season)“, mit dem deutschen Bündel „Weihnachten (Saison)“ (Text `themeToggle.seasonLabel`, `{name}` zuerst: der Name beginnt mit
  dem sichtbaren Text, WCAG 2.5.3; ein eigener Text behält `{name}` am Anfang); sichtbar bleibt nur der Name des Sets.
  **Nur der Saison-Knopf:** `themeControl={false}` (`theme-control="false"`) lässt Schalter und Menü weg, etwa wenn die Seite das Theme
  anderswo umschaltet. Dann gibt es kein `button[aria-pressed]` und kein Menü, und die Komponente liest und schreibt weder
  `data-theme` noch den `persist`-Schlüssel (`themes`, `value`, `target`, `persist`, `followSystem`, `label`, `onchange` wirken nicht).
  Der Saison-Knopf erscheint, solange ein Set aktiv ist; ohne aktives Set (oder mit `seasonal={false}`) rendert **nichts**, auch kein leeres
  Element. **Größe:** `size="sm"` macht Schalter, Menü und Saison-Knopf so hoch wie ein `Button` mit `size="sm"`
  (`--k-control-h-sm`, nie unter `--k-tap-target`); Vorgabe `md`. Schalter und Saison-Knopf liegen in einer Gruppe (`div.k-theme-group`) mit Abstand
  (`gap`), ein Umbruch (Navbar mit `actionsInMenu` auf dem Handy) rückt den Knopf nicht mehr ein.
- `Mascot` / `<k-mascot>`: Stuffy zeigt sein Kostüm des aktiven Sets (`outfits/stuffy-<set>`), ein eigenes Bild mit eigenem Raster:
  Er steht darin mittig auf der Unterkante, das Bild ist je nach Kostüm bis zu 24 × 21 statt 18 × 12 Art-Pixel groß, und die Box wächst
  mit. Plane den Platz ein oder nimm eine kleinere `scale`. Die anderen acht tragen das Accessoire des Sets auf dem Kopf, im Takt des
  Wippens; über dem Kopf wird der Platz für den Teil reserviert, der hinausragt, damit nichts darüber verdeckt wird. Kennt eine
  `base`-Funktion die Kostüme nicht (`undefined`), trägt auch Stuffy den Hut. `seasonal={false}` behält die schlichte Figur.

**Barrierefreiheit.** Die Deko ist reine Dekoration: `aria-hidden`, nie fokussierbar, keine Klicks; unter
`prefers-reduced-motion` steht alles still (auch das Wippen des Accessoires), unter `forced-colors` und im Druck
verschwindet sie (die festen Farben würden dort nur stören, Bedeutung trägt sie keine). Stuffys Kostüm ist das Bild der Figur selbst und
bleibt, wie jede Art. Der Saison-Knopf ist ein
benannter Button (Name „{name} (Saison)“, sichtbar nur der Name des Sets) mit Fokusring. Die Grafik der Deko hat feste Farben und ist für die
violette Bühne des Code-Themes gezeichnet; sie erscheint in jedem Theme gleich, nur das Abzeichen im Saison-Knopf folgt mit `badges` dem Stil.
Zum Einbau in eigene Seiten gibt es für Pop und Line Outfits, für Pop, Line und Flower Abzeichen (`seasonVectorArt`) und für Flower Pflanzen zu
den Tagen (`assets/flower/seasonal/`), siehe `assets/README.md`.

**Texte.** Die Namen der Sets (`strings().themeToggle.seasons`) und der Schalter (`decorationsLabel`) stehen im
Textkatalog (`setStrings(de)`), die zwei Fakten je Set in den [Theme-Texten](#theme-texte) (`setThemeTexts(deThemeTexts)`).
Maskottchen sprechen nie; die Fakten stehen in der Karte, nie neben einer Figur.

## Formulare und Inhalt: Abgleich mit stuffcloud und nagellacke

**Button / LinkButton (stuffcloud → kern):**

| stuffcloud                   | kern                                                                                     |
| ---------------------------- | ---------------------------------------------------------------------------------------- |
| `Button variant="primary"`   | `Button` (Vorgabe `primary`)                                                             |
| `variant="ghost"`            | `variant="secondary"` (mit Rahmen; kerns `ghost` hat keinen)                             |
| `variant="danger"`           | `variant="danger"`                                                                       |
| `size="compact"` (44 px)     | `size="sm"` (`--k-control-h-sm`, im Code-Theme 44 px, nie unter `--k-tap-target`)  |
| `size="icon"` (48 px)        | `size="icon"` (Quadrat `--k-tap-icon`, mit `aria-label`) oder `IconButton`               |
| `wide`                       | `wide` (volle Breite, Text links, letztes Kind rechts)                                   |
| `LinkButton href`            | `Button href` (dazu `target`, `rel`, `download`, `hreflang`, `referrerpolicy`)           |

Ein Link mit `disabled` oder `loading` bleibt ein `<a>`: ohne `href`, mit `role="link"` und
`aria-disabled="true"`, nicht im Tab-Fokus und nicht klickbar. Die gesperrte Optik kommt aus
`--k-disabled-opacity` (Basis 0,5, Code 0,4); im Kontrastmodus (`forced-colors`) GrayText.

**Ladezustand (#109):** Solange `loading` gesetzt ist, sagt der Button es auch an, nicht nur mit dem drehenden
Zeichen: ein unsichtbarer Statustext (`role="status"`, `aria-live="polite"`, vorgegeben „Loading“, in
`strings-de` „Lädt“) wird beim Start des Ladens vorgelesen, nicht unterbrechend und nur einmal. Der Text ist
überschreibbar mit `loadingLabel` (`<k-button loading-label="Speichert …">`) oder über die Texte (`button.loadingLabel`).
Er steht als Geschwister hinter dem Button bzw. Link (nur wenn `loading` übergeben wird, auch als `false`), nicht darin: der zugängliche Name bleibt die sichtbare Beschriftung,
`aria-busy` bleibt gesetzt, ein ruhender Button sagt nichts. Der Statusbereich ist beim ersten Rendern leer und wird erst
danach gefüllt; ein Screenreader liest ihn dadurch auch, wenn der Button schon mit `loading` startet. Das Ende des
Ladens wird nicht angesagt (den Ausgang melden `StatusMessage`, `toast` oder `announce`).

**Card:** `as` wählt das Wurzelelement: `article` (Vorgabe), `section`, `div` oder `li` (Karten
direkt in einer `<ul>`). Ohne `title` gibt es keine Überschrift. `id`, `aria-*`, `data-*` und
Ereignisse gehen an das Wurzelelement; `<k-card as="li">` bekommt selbst `role="listitem"`.

Klickbare Karte wie nagellackes `PolishCard`: `onclick` (Element: `clickable` und Ereignis
`action`) macht den Titel zu einem `<button>`, dessen Trefferfläche die ganze Karte abdeckt.
Bedienelemente in `footer`, `badges` und im Inhalt bleiben eigene Buttons darüber, nie darin
verschachtelt; per Tastatur kommt erst die Karte, dann Inhalt, dann Fußzeile. Dazu
`actionLabel` (Name, soll den Titel enthalten, z. B. „Rubinrot bearbeiten“), `actionHaspopup`
(z. B. `dialog`), `badges` (in der Ecke über `media`, ohne `media` unter dem Titel) und `muted`
(gestrichelt, Bild grau, für „leer“ oder „weg“; den Zustand zusätzlich als Text nennen).

```svelte
<ul class="grid">
	{#each polishes as p (p.id)}
		<Card as="li" title={p.name} actionLabel="{p.name} bearbeiten" actionHaspopup="dialog" muted={p.empty} onclick={() => edit(p)}>
			{#snippet badges()}{#if p.count > 1}<Badge>{p.count}×</Badge>{/if}{/snippet}
			{#snippet footer()}
				<Button size="sm" variant="secondary" onclick={() => togglePhoto(p)}>Foto</Button>
				<Button size="sm" variant="danger" aria-label="{p.name} löschen" onclick={() => remove(p)}>Löschen</Button>
			{/snippet}
		</Card>
	{/each}
</ul>
```

**FileDrop:** `mode="dispatch"` ist für Werkzeuge, die Dateien sofort verarbeiten (stuffcloud
`FileDropzone`): keine Liste, `onfiles` bekommt nur die Dateien dieser Auswahl, dieselbe Datei
lässt sich erneut wählen, kein Formularwert. `onreject(files)` (Element: `reject`) meldet
abgelehnte Dateien (Typ, Größe, ohne `multiple` alle außer der ersten), vor den angenommenen.
`rejectMessages={false}` (Element: `no-reject-messages`), wenn die Seite die Meldung selbst zeigt.
`buttonLabel` zeigt einen eigenen Button zum Auswählen; die Zone ist dann eine Gruppe aus Label
und Ablegetext. Leeren: `reset()` (Svelte über `bind:this`, Element `el.reset()`) oder
`el.files = []`, beides ohne Ereignis. `matchesAccept(file, accept)` und `splitFiles()` sind
exportiert (Grammatik von `<input accept>`). FileDrop liest nur Name, Typ und Größe einer Datei,
nie ihren Inhalt, und sendet nichts.

Mit `folders` nimmt FileDrop auch ganze Ordner an (und immer mehrere Dateien, egal was `multiple` sagt): beim Ablegen
geht es durch alle Unterordner, und ein zweiter Button (`folderLabel`) öffnet den Ordnerdialog. Er erscheint nur, wo der
Browser einen hat, und erst nach dem Hydrieren.

```svelte
<FileDrop
	label="Website"
	folders
	mode="dispatch"
	accept=".html,.css,.js,image/*"
	onentries={(entries) => upload(entries)}
	onreaderror={(errors) => log(errors)}
/>
```

- `onentries` (Element: `entries`) bekommt `{ file, path }[]`. `path` ist relativ, mit `/`, ohne `/` am Anfang und beginnt
  mit dem Namen des gewählten Ordners (`site/css/main.css`); bei einer einzelnen Datei ist er ihr Name. Die Reihenfolge ist
  die des Browsers, der Inhalt eines Ordners steht an der Stelle des Ordners. Leere Ordner ergeben nichts.
- Reihenfolge der Aufrufe: `onreaderror`, `onreject`, `onfiles`, `onentries`. `onfiles` meldet dieselben Dateien ohne
  Pfad; eine App nutzt **einen** der beiden. Im Modus `field` melden beide immer die ganze Liste. Dateien, die sich nur im
  Ordner unterscheiden, sind verschiedene Dateien; die Liste zeigt den Pfad. Dateien, die der Code über `files` setzt,
  haben als Pfad `webkitRelativePath` oder ihren Namen.
- `accept`, `maxSize` und `onreject` gelten für jede Datei im Ordner. Die Meldung nennt die ersten drei Probleme und zählt
  den Rest (`moreErrors`). **Versteckte Dateien wie `.DS_Store` sind dabei**; wer sie nicht will, filtert sie nach `path`.
- `onreaderror` (Element: `read-error`) meldet mit `{ path, error }[]`, was sich nicht lesen ließ; der Rest kommt trotzdem.
  Dazu gibt es eine sichtbare, angesagte Meldung (`unreadableError`), die `rejectMessages={false}` mit abschaltet.
  Ein abgelegtes Element, zu dem der Browser weder Eintrag noch Datei liefert, steht dort mit seinem Namen oder `unnamedLabel`.
- Während ein abgelegter Ordner gelesen wird, zeigt die Zone `readingLabel` und nimmt nichts Weiteres an. Ein Button
  (`cancelLabel`) bricht das Lesen ab, etwa wenn ein Netzlaufwerk nicht antwortet; eine Zeitgrenze gibt es nicht. Die vorher
  gewählten Dateien bleiben, `cancelledLabel` wird angesagt, kein Callback kommt. Ebenso brechen `reset()`, ein
  Zurücksetzen des Formulars, `disabled` (auch durch ein `<fieldset disabled>`) und das Entfernen ab.
  `el.files = []` leert nur die Liste und bricht nicht ab.
- Ein Formular geht in dieser Zeit nicht mit einer halben Liste ab (Modus `field`): das Feld ist ungültig (`pendingError`,
  am Element `validity.badInput`), und mit `novalidate` hält FileDrop das `submit`-Ereignis an und zeigt die Meldung selbst.
  `form.submit()` prüft nichts und löst kein Ereignis aus, das kann FileDrop nicht aufhalten; also `requestSubmit()` nehmen.
  `new FormData(form)` liefert solange die alte Liste: vorher `form.checkValidity()` prüfen. In `onreaderror` und `onreject`
  ist das Formular noch gesperrt, ab `onfiles` ist die Liste vollständig und lässt sich absenden.
- **Sehr große Ordner:** `mode="dispatch"` nehmen. Der Modus `field` zeigt eine Zeile je Datei, und die Svelte-Komponente legt
  die Dateien für das Formular zusätzlich in ein natives Dateifeld; Chromium braucht dafür bei 16000 Dateien Sekunden, bei
  jeder Änderung neu. Das Element `<k-file-drop>` braucht dieses Feld nicht, die lange Liste hat es auch.
- Pfade sind **nicht eindeutig**: zwei abgelegte Ordner mit demselben Namen ergeben dieselben Pfade. Steht eine Datei mit
  gleichem Pfad, gleicher Größe und gleichem Datum schon in der Liste, kommt sie nicht noch einmal dazu, auch wenn der
  Inhalt ein anderer ist. Verknüpfte Ordner (Links, Junctions) überspringt Chromium unter Windows ohne Fehler; andere
  Browser und Systeme sind nicht geprüft.
- Steuer- und Richtungszeichen in Namen zeigt FileDrop (auch ohne `folders`) als `�`, sonst sähe `gpj.exe` hinter einem
  U+202E wie `exe.jpg` aus. `path`, `file.name` und die Ereignisse behalten den echten Namen.
- **Die Pfade kommen vom Rechner der Nutzer und sind nicht vertrauenswürdig.** Ein Server darf sie nie ungeprüft als
  Dateipfad verwenden (`..`, absolute Pfade, Backslashes, Steuerzeichen, reservierte Namen, Groß- und Kleinschreibung). Das gilt auch für ein normales
  Formular: Chromium sendet bei Dateien aus dem Ordnerdialog den relativen Pfad als `filename`, bei abgelegten Ordnern nur
  den Namen. Wer die Struktur braucht, sendet `path` aus `onentries` selbst mit.

**Field, Input, Select, Textarea:** Ein Fehler ist ein `role="alert"`-Absatz: angesagt, wenn er
erscheint oder sich ändert, nicht bei jedem Rendern. `keepHint` (Element: `keep-hint`) zeigt
Hinweis und Fehler zusammen; `aria-describedby` nennt zuerst den Fehler, dann den Hinweis, dann
ein eigenes `aria-describedby` des Aufrufers (wird nicht mehr überschrieben). Wer `Field` um ein
eigenes Steuerelement legt, bekommt im Snippet `{ describedby, invalid, required }`. Sagt die Seite die Meldung
schon selbst an (eine eigene `role="status"`-Region), macht `announce={false}` den Fehler stumm: er bleibt
sichtbar, `aria-describedby` nennt ihn weiter zuerst und das Steuerelement bleibt `aria-invalid`, nur das
`role="alert"` entfällt. `announce` (Vorgabe `true`) gibt es an `Input`, `Select`, `Textarea`, `Combobox`,
`NumberInput`, `DatePicker`, `ColorPicker`, `TagInput`, `PinInput`, `CodeField`, `Rating`, `SegmentedControl`, `ToggleGroup`, `Slider` und
`FileDrop` (dort nur für den `error`-Prop, die eigenen Meldungen zu abgelehnten Dateien bleiben still). Die
Elemente schalten es mit dem Attribut `no-announce` (Property `noAnnounce`) ab, wie `no-reject-messages`.

**CopyButton und StatusMessage:** `text` ist gleichbedeutend mit `value`. `showLabel` zeigt
`label` als Text („HEX kopieren“), der dann der zugängliche Name ist. Soll der Name mehr sagen als
der sichtbare Text (viele „Kopieren“-Knöpfe in einer Tabelle), setzt `accessibleLabel` (Element:
`accessible-label`) den Namen („SHA-256 kopieren“), `label` bleibt der sichtbare Text. Das gilt mit
und ohne `showLabel` (ohne: auch als Tooltip) und hat Vorrang vor `label`; leer oder nur
Leerzeichen zählt als nicht gesetzt. Mit `showLabel` muss der Name den sichtbaren Text enthalten,
am besten am Anfang (WCAG 2.5.3, Label in Name): Sprachsteuerung („Kopieren klicken“) findet den
Knopf sonst nicht. kern prüft das nicht und warnt nicht; die Texte der Meldung (`copiedLabel`,
`errorLabel`) bleiben unberührt. Die Meldung
(`copiedLabel`/`errorLabel`) wird bei jedem Klick geleert und neu gesetzt, also auch beim
gleichen Ergebnis erneut angesagt, und bleibt bis zum nächsten Klick; nur das Symbol springt
nach `resetAfter` zurück. `StatusMessage` ist eine sichtbare Live-Region (`kind="status"`
höflich, `kind="alert"` für Fehler): von Anfang an leer einbinden und nur `message` ändern.
`tone="ok"` (Standard `default`, Attribut `tone` an `<k-status-message>`) färbt eine Ergebniszeile
(„Kopiert“, „3 Treffer“) in der Erfolgsfarbe `--k-ok`; nur `kind="status"` nimmt sie an, ein Alert bleibt
in der Gefahrfarbe. Der Text sagt, was passiert ist, die Farbe verstärkt es nur (kein Symbol nötig).
`--k-ok` erreicht als Text auf `--k-bg` und `--k-bg-raised` in jeder Variante 4,5:1 (Kontrasttest).

```svelte
<CopyButton text={hex} label="HEX kopieren" showLabel copiedLabel="{hex} kopiert" />
<CopyButton text={sha} label="Kopieren" accessibleLabel="SHA-256 kopieren" showLabel />
<StatusMessage message={result} />
<StatusMessage message={result} tone="ok" />
<StatusMessage message={problem} kind="alert" />
```

### Mehrere zur Wahl: ToggleGroup

`ToggleGroup` und `<k-toggle-group>` ([#274](https://github.com/Mozra-the-great/kern/issues/274)) zeigen eine kurze Liste als Chips, von
denen beliebig viele an sein können. Für genau eine Wahl gibt es `SegmentedControl` und `RadioGroup`, für Bilder `SelectGrid`, für freie
Schlagwörter `TagInput`.

```svelte
<script lang="ts">
	import { ToggleGroup } from '@mozra-the-great/kern';
	let finishes = $state<string[]>([]);
</script>

<ToggleGroup
	label="Eigenschaften"
	name="finish"
	min={1}
	bind:value={finishes}
	options={[
		{ value: 'matte', label: 'Matt' },
		{ value: 'gel', label: 'Gel', src: '/icons/gel.svg' },
		{ value: 'limited', label: 'Limitiert', disabled: true }
	]}
/>
```

```html
<k-toggle-group name="finish" label="Eigenschaften" required value='["gel"]'
	options='[{"value":"matte","label":"Matt"},{"value":"gel","label":"Gel"}]'></k-toggle-group>
```

- **`options`:** Jeder `value` darf nur einmal vorkommen; von doppelten zählt der erste, Einträge ohne Objekt (`null`) fallen weg.
- **Bedienung:** Darunter liegen native Checkboxen. Jeder Chip ist ein eigener Tab-Stopp, die Leertaste schaltet um, Enter schickt das
  Formular ab. Ein Haken im Kästchen zeigt die Wahl, nicht nur die Farbe; der Chip bleibt dabei gleich breit.
- **`value`** ist ein `string[]` in der Reihenfolge der `options`, egal in welcher geklickt wurde. `onchange` (Element: `change`, `detail` =
  alle Werte) kommt nur bei Nutzereingaben, einmal pro Umschalten; das Array der App wird nie verändert. Werte ohne passende Option bleiben wie bei `SelectGrid`
  stehen, bis die Nutzerin etwas ändert, und fallen dann weg; angezeigt, gezählt und gesendet werden sie nicht.
- **Gesperrte Optionen** (`disabled` an der Option) bleiben an, wenn sie gewählt sind, und stehen weiter in `value`. Gesendet werden sie
  nicht, wie eine gesperrte native Checkbox: Braucht der Server sie, schickt die App sie selbst mit.
- **`min`** verlangt eine Mindestzahl, `required` ist dasselbe wie 1. Die letzte Wahl lässt sich trotzdem abwählen, sonst könnte man sie nicht
  tauschen; das Feld ist dann ungültig (`valueMissing` ohne Wahl, sonst `rangeUnderflow`). Der Text steht im Katalog (`toggleGroup.minOneText`,
  `toggleGroup.minText`), `minText` (`min-text`) ersetzt beide, `{min}` ist die Zahl. Sichtbar wird er erst, wenn die Nutzerin nach einer
  Änderung die Gruppe verlässt oder der Browser sie nach einem blockierten Absenden dorthin führt, nicht durch ein `form.checkValidity()` der App.
  Verlässt sie die Gruppe mit Maus oder Finger, erscheint er erst nach dem Klick, damit der Knopf darunter nicht wegrückt. Ein leerer
  `minText` gilt als nicht gesetzt.
- **Mindestzahl ansagen:** Der Stern am Label sagt nur „Pflicht“. Ab `min={2}` steht die Regel deshalb ohne `hint` sichtbar unter den Chips. Mit
  eigenem `hint` hören sie nur Screenreader: Nenne die Zahl dann im `hint`.
- **Mehr verlangt als möglich:** `min` zählt höchstens so weit, wie sich Optionen wählen lassen (gesperrte, die schon an sind, zählen
  mit). Bei zwei wählbaren Optionen verlangt `min={3}` also 2, ohne wählbare Option (auch solange `options` noch leer ist) verlangen `min` und
  `required` nichts. Wer die Optionen nachlädt, sperrt das Absenden so lange selbst. Ein Maximum gibt es nicht.
- **Symbol:** `src` an der Option ist die URL eines kleinen Bildes vor dem Text, wie bei `SelectGrid`; in Svelte zeichnet stattdessen das
  Snippet `icon(option, chosen)`, etwa ein Inline-SVG. Das Symbol ist Dekoration, der Name ist `label`.
- **`form.reset()`:** Das Element kehrt zu seinem Anfangswert zurück. Die Svelte-Komponente zeigt wie die anderen weiter den gebundenen Wert;
  ihn zurückzusetzen ist Sache der App.

### Einmalcode: CodeField oder PinInput

`CodeField` ist **ein** echtes `<input>`, über Zellen gelegt: ein Label, ein Tab-Stopp, ein Wert, eine Fehlermeldung.
Einfügen, Rückgängig, Auswahl und Cursor sind die des Browsers, und Autofill füllt genau ein Feld.

```svelte
<script lang="ts">
	import { CodeField } from '@mozra-the-great/kern';
	let code = $state('');
</script>

<CodeField label="Einmalcode" name="otp" groups={[3, 3]} bind:value={code} required oncomplete={(c) => verify(c)} />
```

- **Wann was:** `CodeField` für Zifferncodes, vor allem den zweiten Faktor (SMS, Authenticator-App). `PinInput` für Buchstaben
  (`type="alphanumeric"`), verdeckte Zeichen (`mask`) oder wenn jede Stelle ein eigenes Feld sein soll.
- `value` und der abgeschickte Formularwert enthalten nur Ziffern. Leerzeichen, Bindestriche und Buchstaben aus getipptem oder
  eingefügtem Text fallen weg, Ziffern in voller Breite zählen. Ein ganzer eingefügter Code ersetzt den Inhalt, ein Teil landet am
  Cursor; was über `length` hinausgeht, fällt hinten weg. Ein `value` von außen wird bereinigt angezeigt, aber nicht zurückgeschrieben.
- `length`: 1 bis 32, Vorgabe 6 (auch bei einem Wert, der keine Zahl ist). `groups`: Größen der Gruppen, `[3, 3]` zeigt `000-000`; der Strich
  ist nur Zierde. Die Gruppen müssen positive ganze Zahlen mit der Summe `length` sein, sonst (und ohne `groups`) stehen alle Zellen
  in einer Gruppe.
- Ein teilweise gefüllter Code ist auch in der Svelte-Komponente ungültig: Das Feld trägt `pattern="[0-9]{6}"` (je nach `length`), der
  Browser hält das Absenden an und zeigt seine Meldung. Leer ist er nur mit `required` ungültig. Ein eigenes `pattern` ersetzt die
  Regel, `novalidate` am Formular schaltet sie ab.
- `inputmode="numeric"` und `autocomplete="one-time-code"` sind Vorgaben und überschreibbar. Weitere Attribute und Ereignisse gehen ans
  `<input>` wie bei `Input`; `maxlength`, `type` und `placeholder` nicht, weil sie das Einfügen oder die Zellen stören würden.
- `onchange(digits)` und `oncomplete(digits)` laufen nur bei Nutzereingaben. Formularwert und Gültigkeit sind dann schon aktuell, das
  Formular lässt sich also direkt aus `oncomplete` (Element: `complete`) mit `form.requestSubmit()` abschicken. `oncomplete` kommt nach
  `onchange` und nur, wenn der Wert dann noch der eingegebene Code ist: Leert oder ersetzt ihn der `onchange`-Handler, bleibt es aus.
  Das gilt auch für `PinInput`.
- **Sicherheit:** Die Prüfung im Browser ist nur Komfort, der Server muss Länge und Format des Codes selbst prüfen. Der Code steht außer im
  `<input>` auch als Text in den Zellen: Werkzeuge, die Sitzungen aufzeichnen (Session Replay), müssen die ganze Komponente
  maskieren, nicht nur Eingabefelder.

Element: `<k-code-field label="Einmalcode" name="otp" groups="3-3" required>`; `groups` auch als `"3 3"`, `"3,3"` oder als Property
`[3, 3]`. Ereignisse `change` und `complete` mit den Ziffern als `detail`. `value` wird bewusst nicht ins Attribut
gespiegelt, der Code steht also nicht im Markup des Elements; lesen über die Property `el.value`.

## Navigation und Inhalt: Abgleich mit stuffcloud und nagellacke

| stuffcloud / nagellacke                   | kern                                                                         |
| ----------------------------------------- | ---------------------------------------------------------------------------- |
| `CodeBlock code label copyLabel`          | `CodeBlock` (auf `Code` aufgebaut), Element `<k-code-block>`                 |
| `TabLinks links label` (`tabs.css`)       | `TabLinks`, Element `<k-tab-links>`, gleiche Optik wie `Tabs`                |
| `Tabs … panel`                            | `Tabs`; `panel` ist optional (Tab-Leiste ohne Panel)                         |
| nagellacke `navRow` mit Sync-Fehler-Punkt | `Tabs` ohne `panel`, Eintrag mit `dot`, `badgeLabel`, `badgeTone="danger"`  |
| `Tile`, `TileGrid`                        | `Tile`, `TileGrid`, Elemente `<k-tile>`, `<k-tile-grid>`                     |

**CodeBlock:** ein Block mit Rahmen in `--k-bg-code`/`--k-fg-code`, Monospace, seitlich scrollbar
ohne sichtbare Scrollleiste (`hideScrollbar={false}` bzw. `show-scrollbar` zeigt sie). Solange er
seitlich scrollt, ist er eine benannte, fokussierbare Region (`label`, axe
`scrollable-region-focusable`); passt der Code, ist er weder Region noch Tab-Stopp. `copyLabel`
schaltet wie in stuffcloud den Kopieren-Button ein (Text-Button; `showCopyLabel={false}` bzw.
`copy-icon` nur Symbol), `copy` erzwingt oder unterdrückt ihn. Soll der Name des Knopfs mehr sagen
als der sichtbare Text (mehrere Blöcke auf einer Seite), setzt `copyAccessibleLabel` (Element:
`copy-accessible-label`) ihn („Installationsbefehl kopieren“), `copyLabel` bleibt der sichtbare Text.
Der Wert geht an `accessibleLabel` von `CopyButton` (siehe dort): er gilt mit und ohne sichtbaren
Text (ohne: auch als Tooltip), muss mit sichtbarem Text diesen enthalten (WCAG 2.5.3), und leer oder
nur Leerzeichen zählt als nicht gesetzt. `Code` (`block`, `copy`) hat dasselbe als
`copyAccessibleLabel`, `<k-code>` als `copy-accessible-label`. Das Ergebnis wird höflich angesagt
(`copiedLabel`, `copyErrorLabel`); ohne Clipboard-API oder bei verweigerter Berechtigung greift der
Rückfall von CopyButton, scheitert auch der, kommt die Fehlermeldung. `oncopy(copied, text)` läuft
bei jedem Versuch (Element: `copy` mit dem Text, `copy-error`). Unterschied zu stuffcloud: die Ansage
bleibt bis zum nächsten Klick stehen (CopyButton-Verhalten), nur das Symbol springt nach 2 s
zurück. `language`, `lineNumbers` und `startLine` wie bei `Code`. Das Element nimmt den Code aus
`code` oder aus seinem Text (Einrückung entfernt).

```svelte
<CodeBlock code="stuffcloud deploy ./dist" label="Befehl" copyLabel="Kopieren" copiedLabel="Kopiert" />
<CodeBlock code="npm ci" copyLabel="Kopieren" copyAccessibleLabel="Installationsbefehl kopieren" />
```

**TabLinks:** Seiten-Navigation als Links, die wie Tabs aussehen: `<nav aria-label={label}>`, der
Link mit `current` bekommt `aria-current="page"`. Keine Tab-Rollen und keine Pfeiltasten, Tab geht
von Link zu Link. `look` wie bei Tabs (`line`, `pill`). Router im Client: `onnavigate(link, event)`
(Element: abbrechbares `navigate`) kommt bei einem normalen Klick ohne Zusatztaste;
`event.preventDefault()` verhindert das Laden der Seite. Links im Shadow DOM sieht ein Router sonst
nicht.

**Tabs als App-Navigation (nagellacke):** Ohne `panel` (Element: ohne Kinder) rendert Tabs nur die
Tab-Leiste, kein `tabpanel` und kein `aria-controls`; die App zeigt den Inhalt selbst und kann mit
`controls` je Eintrag auf ihn verweisen. Einträge können `badge` (Zahl oder kurzer Text), `dot`,
`badgeLabel` (gesprochen statt des Badges, z. B. „3 neu“ oder „Sync-Fehler“; ein Punkt ohne
`badgeLabel` bleibt stumm), `badgeTone` (`accent`, `danger`), `disabled` und `hidden` (nicht
gerendert, z. B. ein Admin-Tab) haben. Der Name des Tabs lautet dann „Mehr Sync-Fehler“. Pfeiltasten
überspringen gesperrte und versteckte Tabs. Auf schmalen Bildschirmen scrollt die Leiste seitlich;
die Kante mit verdeckten Tabs blendet aus (im Code-Theme wie in stuffcloud nur die Endkante und nur unter
760 px), der Fokusring liegt innen. Wie bisher kommt `change` nur
bei Nutzereingaben.

```svelte
<Tabs
	tabs={[
		{ id: 'lacke', label: 'Lacke', badge: 3, badgeLabel: '3 neu' },
		{ id: 'mehr', label: 'Mehr', dot: syncError, badgeLabel: syncError ? 'Sync-Fehler' : undefined, badgeTone: 'danger' },
		{ id: 'admin', label: 'Admin', hidden: role !== 'admin' }
	]}
	bind:value={page}
	label="Hauptnavigation"
	look="pill"
/>
{#if page === 'lacke'}<CollectionPage />{:else if page === 'mehr'}<SettingsPage />{/if}
```

```tsx
<k-tabs tabs={tabs} value={tab} look="pill" label="Hauptnavigation" onchange={(e) => setTab(e.detail)} />
```

**Tile und TileGrid:** ein liniertes Raster wie stuffclouds Werkzeugübersicht. `TileGrid` legt so viele
Spalten von mindestens `min` (Vorgabe 280px) an, wie passen, und zieht die obere und die linke Linie; jede `Tile`
zieht ihre rechte und untere, das Raster ist also auf allen vier Seiten geschlossen. Sitzt es bündig in einem
Container, der den linken Rand schon zeichnet, entsteht dort eine doppelte Linie: `--k-tile-grid-left-w: 0` am
Raster (am Element `<k-tile-grid>` genauso) lässt die linke Linie weg. Mit `href` ist die ganze Zelle ein Link
(Hover-Fläche, Fokusring innen). Ist das Raster schmaler als 760 px (Container-Query), stehen Symbol und Text
nebeneinander. `as` wählt das Element (`TileGrid as="ul"` mit `Tile as="li"`; das Element setzt dafür `role="list"`
bzw. `role="listitem"` auf sich); weitere Attribute gehen an das Wurzelelement.

```svelte
<TileGrid as="ul" aria-label="Werkzeuge">
	<Tile as="li" href="/pdf"><PdfIcon /><span>PDF</span></Tile>
	<Tile as="li"><span>Bald mehr</span></Tile>
</TileGrid>
```

**Table und DataTable: Zeilenköpfe, Knopfspalten, Zellen über mehrere Spalten** (#198, #199, #200). Drei
optionale Felder einer Spalte (`Column`, `DataColumn`, beim Element `TableColumn`):

- `rowHeader: true`: die Zellen der Spalte sind Zeilenköpfe (`<th scope="row">`, Rolle `rowheader`); ein Screenreader
  nennt jede Zeile beim Namen („Host, example.org“). Für die erste Spalte, höchstens eine. Sie sehen aus wie Zellen, in
  `--k-fg` mit dem Gewicht der Überschriften; als Karte (bis 760 px) ist der Zeilenkopf die Titelzeile der Karte.
- `labelHidden: true`: der Spaltenkopf ist nur für Hilfsmittel da (eine Spalte mit Kopieren-Knöpfen oder Symbolen); der
  Text steht unsichtbar in der Kopfzelle, die Karten drucken für die Zellen kein Label. Eine `sortable` Spalte behält
  ihren sichtbaren Text (der Sortierknopf braucht ihn); dort wirkt `labelHidden` nicht.
- `span: (row) => number`: über wie viele Spalten die Zelle dieser Spalte in einer Zeile reicht (`colspan`); die
  verdeckten Zellen fallen weg. `Infinity` reicht bis zum Ende der Zeile, unter 1 zählt als 1. Als Karte ist eine solche
  Zelle eine Zeile ohne Label. Die Spalte braucht wie jede einen `key` aus der Zeile; den Inhalt zeichnet wie sonst
  `cell` (oder bei `DataTable` `format`). Beim Element ist `span` eine Funktion und geht nur über die Eigenschaft `columns`.

```svelte
<Table
	caption="MAC-Adressen"
	columns={[
		{ key: 'input', label: 'Eingabe', rowHeader: true, mono: true },
		{ key: 'normal', label: 'Normalisiert', span: (r) => (r.error ? Infinity : 1) },
		{ key: 'type', label: 'Typ' },
		{ key: 'copy', label: 'Kopieren', labelHidden: true }
	]}
	{rows}
>
	{#snippet cell({ row, column, value })}
		{#if column.key === 'normal' && row.error}{row.error}
		{:else if column.key === 'copy'}<CopyButton text={row.normal} label="{row.input} kopieren" />
		{:else}{value}{/if}
	{/snippet}
</Table>
```

## Sortieren und Auswählen: Abgleich mit stuffcloud

| stuffcloud                                      | kern                                                                    |
| ----------------------------------------------- | ----------------------------------------------------------------------- |
| `ReorderList` (Hoch, Runter, Entfernen, Ziehen) | `SortableList`, Element `<k-sortable-list>`                             |
| `PageGrid` (Bilder als Mehrfachauswahl)         | `SelectGrid`, Element `<k-select-grid>`                                 |
| `keyOf`, `texts.upLabel(item)` …                | `key`, `itemLabel` und `upLabel="Move {name} up"` (Katalog en/de)       |
| `pageLabel(page, position)`                     | `itemLabel(item, index)`                                                |
| `selected: Set<number>`, `onselect(set)`        | `bind:selected` / `onchange` mit einer Liste von Schlüsseln (`ItemKey[]`) |
| `onmove` nur mit `onmove`-Prop                  | `reorderable` und `onmove(from, to)`                                    |

**SortableList:** eine Liste, deren Einträge Knöpfe zum Verschieben und Entfernen haben. Die Liste
sortiert nie selbst: `onmove(from, to)` und `onremove(index)` melden den Wunsch, die App ändert `items`
(Svelte: `moveItem(items, from, to)`). Jeder Knopf zeigt einen sichtbaren Text („Up“, „Nach oben“) und
trägt einen zugänglichen Namen mit dem Eintragsnamen, der den sichtbaren Text enthält (WCAG 2.5.3):
„Move Report.pdf up“, „Report.pdf nach oben verschieben“. Texte: Props (`upText`, `downText`,
`removeText`, `upLabel`, `downLabel`, `removeLabel` mit `{name}`) oder der Katalog (`sortableList`).
Der Fokus bleibt nach einer Verschiebung auf dem gedrückten Knopf; wird er am Listenende deaktiviert,
wandert er zum Partner (Hoch/Runter). Nach „Entfernen“ geht der Fokus zum Knopf des nachrückenden Eintrags
(am Ende zum neuen letzten); ist die Liste leer, entscheidet die App. Wendet die App die Änderung
erst später an (Framework-Rendering, Serveraufruf), gilt der Fokuswunsch bis zu 1,5 s; lehnt die App
ab, bleibt der Fokus unberührt. `removable={false}` blendet „Entfernen“ aus, `dragDrop={false}` schaltet
das Ziehen ab: Ziehen mit der Maus ist nur ein Extra, die Knöpfe sind der Weg für Tastatur, Touch und
Screenreader. Ohne `item`-Snippet zeigt ein Eintrag `label` (fett) und `description`; `key` (Vorgabe:
`item.id`, sonst der Index) und `itemLabel` (Vorgabe: `item.label`) erlauben beliebige Typen.

**Ansagen sind Sache der App.** Die Liste spricht nicht selbst, weil nur die App weiß, wie die neue
Reihenfolge heißt: ein `<LiveAnnouncer />` in die Seite und `announce()` im Handler:

```svelte
<script lang="ts">
	import { SortableList, announce, moveItem } from '@mozra-the-great/kern';
	let files = $state([
		{ id: 1, label: 'Rechnung.pdf', description: '3 Seiten' },
		{ id: 2, label: 'Vertrag.pdf', description: '12 Seiten' }
	]);
	function move(from: number, to: number): void {
		const name = files[from]?.label;
		files = moveItem(files, from, to);
		announce(`${name} verschoben, Position ${to + 1} von ${files.length}`);
	}
</script>

<SortableList items={files} label="Dateien" onmove={move} onremove={(i: number) => (files = files.filter((_, n) => n !== i))} />
```

```tsx
// React 19: Element, Handler ersetzt `items`; announce kommt aus dem Elemente-Paket
<k-sortable-list
	items={files}
	label="Dateien"
	up-text="Nach oben"
	up-label="{name} nach oben verschieben"
	onmove={(e) => {
		setFiles(move(files, e.detail.from, e.detail.to));
		announce(`${files[e.detail.from].label} verschoben, Position ${e.detail.to + 1} von ${files.length}`);
	}}
	onremove={(e) => setFiles(files.filter((_, i) => i !== e.detail.index))}
/>
```

Das Element liest `items` als `{ id, label, description? }`; Inhalte darüber hinaus (Vorschaubild, eigene
Zeile) gehen nur über das `item`-Snippet der Svelte-Komponente, weil ein Element keine Snippets kennt.
Attribute: `label`, `up-text`, `down-text`, `remove-text`, `up-label`, `down-label`, `remove-label`,
`removable="false"`, `drag-drop="false"`. Ereignisse: `move` (`{ from, to }`) und `remove` (`{ index }`),
beide nur bei Nutzereingaben, nie beim Setzen von `items`.

**SelectGrid:** Bilder als Mehrfachauswahl (`role="listbox"`, `aria-multiselectable`, jede Auswahl mit
`aria-selected`). Ein Tab-Stopp (roving tabindex), Tab verlässt das Raster, Umschalt+Tab kehrt zum zuletzt
fokussierten Bild zurück.

| Taste                          | Wirkung                                                                              |
| ------------------------------ | ------------------------------------------------------------------------------------ |
| Pfeil links/rechts             | ein Bild weiter (in `dir="rtl"` vertauscht)                                          |
| Pfeil auf/ab                   | eine Zeile weiter; die Spaltenzahl wird aus dem Layout gemessen, am Rand passiert nichts |
| Pos1/Ende, Bild auf/ab         | erstes/letztes Bild, fünf Zeilen weiter                                              |
| Leertaste, Enter               | Bild wählen/abwählen; Klick tut dasselbe                                             |
| Umschalt+Pfeil, Umschalt+Leertaste, Umschalt+Klick | Bereich ab dem Ankerbild wählen (ersetzt die Auswahl)        |
| Strg/Cmd+A, Esc                | alle wählen, Auswahl leeren (Esc ohne Auswahl wird nicht abgefangen)                 |
| Alt+Pfeil (mit `reorderable`)  | fokussiertes Bild um einen Platz oder eine Zeile verschieben, der Fokus geht mit     |

Pfeiltasten ändern die Auswahl nie; die Auswahl hält Schlüssel statt Positionen und folgt dem Bild
beim Verschieben. `reorderable` aktiviert Alt+Pfeil und Ziehen (nur das fokussierte bzw. gezogene Bild,
ein Extra für die Maus) und meldet `onmove(from, to)`; jedes Bild verweist dann per `aria-describedby`
auf einen unsichtbaren Hinweis (`reorderHint`, Katalog `selectGrid.reorderHint`). Ohne `reorderable`
bleibt Alt+Pfeil beim Browser („Zurück“). Verschwindet das fokussierte Bild, geht der Fokus zum Tab-Stopp
zurück statt auf die Seite zu fallen. Die Auswahl zeigt sich nicht nur durch Farbe: jedes Bild hat
oben rechts ein Kästchen, das ausgewählt ein Häkchen trägt, dazu Rahmen und Fläche in der Akzentfarbe;
im Kontrastmodus (`forced-colors`) wird daraus ein 4 px dicker `Highlight`-Rahmen und ein `Highlight`-Haken.
Übergänge laufen über `--k-dur` und stehen bei `prefers-reduced-motion` still. Ohne Bilder rendert das
Raster nichts (eine leere Listbox wäre ungültig).

```svelte
<script lang="ts">
	import { SelectGrid, moveItem } from '@mozra-the-great/kern';
	let pages = $state([
		{ id: 1, label: 'Seite 1', src: '/thumbs/1.png' },
		{ id: 2, label: 'Seite 2', src: '/thumbs/2.png' }
	]);
	let selected = $state<(string | number)[]>([]);
</script>

<SelectGrid items={pages} bind:selected label="Seiten" min="120px" reorderable onmove={(from, to) => (pages = moveItem(pages, from, to))} />

<!-- eigene Bilder, z. B. ein Canvas: -->
<SelectGrid items={pages} itemLabel={(p, i) => `Position ${i + 1}: ${p.label}`} bind:selected>
	{#snippet item(page, index, isSelected)}<MyThumb {page} {isSelected} />{/snippet}
</SelectGrid>
```

```tsx
<k-select-grid
	items={pages}
	selected={selected}
	label="Seiten"
	reorderable
	onchange={(e) => setSelected(e.detail)}
	onmove={(e) => setPages(move(pages, e.detail.from, e.detail.to))}
/>
```

Das Element liest `items` als `{ id, label, src?, description? }` (`src` als Bild, `label` und `description`
als Bildunterschrift; `caption="false"` blendet sie aus) und `selected` als Liste der `id`. Attribute:
`label`, `min` (kleinste Spaltenbreite, Vorgabe `150px`), `reorderable`, `caption`, `reorder-hint`.
Ereignisse: `change` (Liste der `id` in der Reihenfolge von `items`) und `move` (`{ from, to }`), beide nur
bei Nutzereingaben. Das Seitenverhältnis des Bildfelds ist über `--k-select-grid-ratio` (Vorgabe `1 / 1`)
einstellbar. Auch hier gilt: Das Element sortiert nicht selbst, der `move`-Handler setzt `items` neu.

## Auswahlrahmen über einem Bild: SelectionFrame

Ein Rechteck über einem Bild oder Canvas, das man mit dem Zeiger verschiebt (innen ziehen) und an den vier Ecken in der
Größe ändert (die gegenüberliegende Ecke bleibt; über sie hinaus gezogen klappt der Rahmen um): der Zuschnitt eines
Bildeditors, der Bereich eines Screenshots, ein Zoomfenster (#233; vorher `CropFrame` in stuffcloud). Alle Angaben sind
in Pixeln des Bildes (`frameWidth` × `frameHeight`), nicht des Bildschirms; der Rahmen liegt in Prozent darüber und
bleibt so von der Anzeigegröße unabhängig. Er bleibt immer im Bild und ist mindestens 1 Pixel groß.

```svelte
<script lang="ts">
	import { SelectionFrame, centredRatioRect, type SelectionRect } from '@mozra-the-great/kern';
	let crop: SelectionRect | undefined = $state(centredRatioRect(1600, 1000, { width: 16, height: 9 }));
</script>

<SelectionFrame bind:rect={crop} frameWidth={1600} frameHeight={1000} ratio={{ width: 16, height: 9 }} ondone={(r) => save(r)}>
	<img src={url} alt="Urlaubsfoto" width="1600" height="1000" />
</SelectionFrame>
```

- **Props:** `rect` (bindbar; ohne Wert das ganze Bild), `frameWidth`, `frameHeight`, `ratio` (`{ width, height }`, wird beim
  Ziehen einer Ecke und bei Alt + Pfeil gehalten), `editable` (Vorgabe `true`; `false` zeigt den Rahmen nur), `decorative`,
  `step` (Vorgabe 1 px), `largeStep` (Vorgabe 10 px), `label`, `hint`, `valueText`, `locale`, `announcer`. `onchange(rect)` kommt
  während des Ziehens und nach jeder Taste, die etwas ändert; `ondone(rect)` einmal am Ende eines Ziehens oder nach der Taste.
- **Bild:** als Kind (Snippet `children`); ohne Kind füllt der Rahmen den nächsten positionierten Vorfahren (`position: relative`
  um Bild und Rahmen).
- **Tastatur (WCAG 2.5.7):** Der Rahmen ist eine fokussierbare Gruppe („Selection“, deutsch „Auswahl“). Pfeiltasten verschieben um
  `step`, Umschalt + Pfeil um `largeStep`, Alt + Pfeil ändert Breite (links/rechts) oder Höhe (hoch/runter) von der rechten
  bzw. unteren Kante aus, mit `ratio` folgt die andere Seite. Das Ergebnis („800 by 600 pixels, 400 from the left, 300 from the
  top“, deutsch „800 mal 600 Pixel, 400 von links, 300 von oben“) beschreibt die Gruppe und wird angesagt: über den
  `<LiveAnnouncer />` der Seite, ohne ihn über eine eigene Statusregion. Texte: Props oder der Katalog (`selectionFrame`).
- **`decorative`:** für eine Seite mit eigenen Zahlenfeldern (x, y, Breite, Höhe) als Weg ohne Ziehen. Dann ist der Rahmen nur ein
  Bild für die Augen: kein Tab-Stopp, keine Ansage, `aria-hidden`; der Zeiger zieht ihn weiter. Die Felder rechnen mit denselben
  Funktionen wie der Rahmen.
- **Geometrie** (reine Funktionen, exportiert): `clampRect`, `moveRect`, `dragCorner` (mit oder ohne Verhältnis), `setSide` (eine
  Seite setzen, die andere folgt dem Verhältnis), `stepSide` (eine Seite um eine Taste ändern, ohne an Rundungen hängen zu
  bleiben), `centredRatioRect` (das größte mittige Rechteck eines Verhältnisses), `wholeRect`, `isSelectionRect`,
  `SELECTION_CORNERS`, `SELECTION_MAX_SIDE` (Bildseiten über eine Million Pixel gelten als eine Million); Typen `SelectionRect`, `SelectionRatio`, `SelectionCorner`.
- **Aussehen:** außerhalb abgedunkelt mit `--k-backdrop`; zwei Linien (`--k-accent` außen, `--k-bg` innen), damit eine davon auf
  jedem Bild 3:1 erreicht (WCAG 1.4.11). Eck-Griffe mit einer Trefferfläche von `--k-tap-target` (mindestens 24 px, höchstens ein
  Drittel des Rahmens), der Fokusring liegt innen. Nichts bewegt sich animiert; im Kontrastmodus Systemfarben ohne Abdunklung.

Element: `<k-selection-frame frame-width="1600" frame-height="1000" ratio="16:9" rect='{"x":0,"y":0,"width":1600,"height":900}'>`
mit dem Bild als Kind (ohne Kind braucht das Element eine Größe, z. B. `position: absolute; inset: 0` in einem positionierten
Kasten). `ratio` auch als `16/9` oder Objekt, `readonly` statt `editable={false}`, außerdem `decorative`, `step`, `large-step`,
`label`, `hint`, `value-text`, `locale`. Ereignisse: `input` (beim Ziehen und nach jeder Taste) und `change` (am Ende), beide mit
dem Rechteck als `detail` und nur bei Nutzereingaben; `el.rect` liest den aktuellen Stand.

## Texte, Sprache und Barrierefreiheit

### Standardtexte und Sprache

Jede Komponente bringt englische Standardtexte mit (Schließen-Knopf, „Loading“, „No results“,
Seitenzahlen, Statusnamen, Tastennamen …). Alle stehen in einem Katalog (`KernStrings`, nach
Komponente und Name geordnet); eine Prop oder ein Attribut gewinnt immer gegen den Katalog.
Auch Texte, die nur gesprochen werden (`aria-roledescription` des Karussells, „(opens in a new tab)“
bei externen Links), und das Datumsmuster im Platzhalter des DatePicker (`dd.mm.yyyy`) stehen im Katalog.
Keine Sprache haben nur Formathinweise wie `#rrggbb` im ColorPicker und der `$`-Prompt des Terminals. Ein Test prüft, dass
keine Komponente einen englischen Text als Vorgabe im Code trägt und dass jeder Katalogeintrag
gelesen wird.

```svelte
<script>
	import { setStrings, de } from '@mozra-the-great/kern';
	setStrings(de); // einmal beim Start: gilt für die ganze Seite, auch für schon sichtbare Komponenten
</script>
```

```js
setStrings(de, { modal: { closeLabel: 'Zu' } }); // Bündel plus eigene Texte; spätere gewinnen
setStrings(); // zurück zu Englisch
```

Ohne Bundler: `kern.strings.set(kern.strings.de)`; `kern.strings.en` und `.de` sind dabei. Wer nur die
Texte braucht, lädt `@mozra-the-great/kern/elements/strings` (setzt auch `window.kern`).

| Funktion | Wirkung |
| --- | --- |
| `setStrings(...bündel)` | Setzt die Texte der Seite: ein Bündel (`de`), ein Teil des Katalogs oder mehrere (spätere gewinnen). Ersetzt die frühere Wahl; ohne Argumente: Englisch. `lang` im Bündel setzt zugleich das Zahlen- und Datumsformat. |
| `resetStrings()` | Englisch, Format wieder vom Browser. |
| `getStrings()` | Die Texte, die gerade gelten (Englisch mit der Wahl darüber). |
| `registerStrings(lang, bündel)` | Macht ein Bündel für `setLocale` und `followLang` verfügbar. |
| `setLocale(lang)` | Wählt das registrierte Bündel (`de-AT` findet `de`). Ohne Bündel bleiben die Texte englisch und nur das Format folgt dem Tag (Ergebnis `false`). |
| `followLang(root?)` | Folgt dem `lang`-Attribut von `<html>` (oder `root`), sofort und bei jeder Änderung; gibt die Stopp-Funktion zurück. Im Server-Render ohne Wirkung. |

Die Texte sind reaktiv: Wer die Sprache zur Laufzeit wechselt, sieht sie in allen Komponenten
umspringen, die schon da sind. Der Katalog liegt auf `globalThis[Symbol.for('kern.strings')]`;
das Svelte-Paket und `kern-elements.js` auf einer Seite teilen also eine Wahl, so wie sie sich
den Toast-Speicher teilen. Das deutsche Bündel `de` ist eine eigene Datei: wer es nicht importiert,
liefert es nicht aus (im All-in-one-Bundle der Elemente ist es dabei).

**Eine Sprache hinzufügen.** Der Typ `KernBundle` ist der ganze Katalog plus `lang`; `KernStringsInput`
erlaubt jeden Teil davon. Fehlende Texte bleiben englisch:

```ts
import { registerStrings, followLang, type KernBundle } from '@mozra-the-great/kern';

const fr: KernBundle = { lang: 'fr', modal: { closeLabel: 'Fermer' } /* … alle Abschnitte … */ };
registerStrings('fr', fr);
followLang(); // <html lang="fr"> wählt es
```

Platzhalter wie `{count}` oder `{tag}` bleiben in der Übersetzung stehen; welche ein Text hat, zeigt
der englische Katalog (`src/lib/components/strings.ts`). Neue Sprache im Repo: `strings-de.ts` ist
vollständig getypt, ein neuer englischer Text kompiliert erst, wenn er auch dort steht.

**Zahlen und Datum.** `CountUp`, `Odometer`, `NumberInput`, `DatePicker`, `RelativeTime`, `Stat`,
`Sparkline`, `Heatmap`, `HistoryBar` und `Timeline` nehmen `locale`, sonst die Sprache des gewählten
Bündels (`lang`), sonst die des Browsers. Wer nie ein Bündel wählt, merkt keine Änderung.

### Theme-Texte

Der Theme-Button (siehe [Saison- und Sondertag-Sets](#saison--und-sondertag-sets-optional))
zeigt, solange ein Set aktiv ist, zwei kurze, positive Fakten. Diese Texte sind keine Standardtexte einer
Komponente, deshalb stehen sie nicht im Katalog von `setStrings`, sondern in einem **eigenen Katalog** mit
denselben Regeln: getippte Schlüssel, Englisch eingebaut, ein vollständiges deutsches Bündel
(`deThemeTexts`; ein fehlender Text kompiliert nicht), Überschreiben zur Laufzeit, ein reaktives Lesen für
Svelte und ein gemeinsamer Zustand auf `globalThis[Symbol.for('kern.themeTexts')]`.

Es sind 17 Sets mit je zwei Texten (`first`, `second`), die Schlüssel in `THEME_TEXT_SETS`: `winter`, `newYear`,
`valentine`, `carnival`, `womensDay`, `earthDay`, `easter`, `europeDay`, `pride`, `autumn`, `unityDay`,
`harvest`, `halloween`, `stNicholas`, `humanRightsDay`, `advent`, `christmas`. Nur `advent.second` ist eine
Vorlage (`Today: {lit} of {total} candles.`); `fillThemeText` setzt die Platzhalter ein. Die Texte sind
Klartext, nie Markup (`{@html}` gibt es nicht): Sie landen immer als Textknoten im DOM. Sie sind sachlich und
positiv, enthalten keinen Produkt- und keinen Betreibernamen und keine Behauptung über die App, die sie zeigt
(was eine App über sich zusagt, gehört in ihre eigene Überschreibung), und kein Maskottchen spricht sie.

```svelte
<script lang="ts">
	import { setThemeTexts, deThemeTexts, themeTexts, fillThemeText } from '@mozra-the-great/kern';

	// Einmal beim Start, oder jederzeit zum Umschalten: gilt für alles, was schon gerendert ist.
	setThemeTexts(deThemeTexts, {
		// Eigene Zeile auf dem deutschen Bündel; spätere Eingaben gewinnen.
		christmas: { second: 'Der Schnee ist nur Dekoration: kein Tracking, keine Werbung.' }
	});

	const facts = $derived(themeTexts().advent); // reaktiv: folgt jedem setThemeTexts
</script>

<p>{facts.first}</p>
<p>{fillThemeText(facts.second, { lit: 3, total: 4 })}</p>
```

```js
setThemeTexts(); // zurück zu Englisch

// Mehrere Sprachen: einmal registrieren, dann per Tag wählen (de-AT findet de).
registerThemeTexts('de', deThemeTexts);
setThemeTextsLocale(document.documentElement.lang);
```

| Funktion | Wirkung |
| --- | --- |
| `setThemeTexts(...bündel)` | Setzt die Texte: ein Bündel (`deThemeTexts`), ein Teil des Katalogs oder mehrere (spätere gewinnen). Ersetzt die frühere Wahl; ohne Argumente: Englisch. Unbekannte Schlüssel und Werte, die kein Text sind, werden ignoriert. |
| `resetThemeTexts()` | Englisch. |
| `getThemeTexts()` / `themeTexts()` | Die Texte, die gerade gelten. `themeTexts()` ist reaktiv (in `$derived` lesen), `getThemeTexts()` nicht. |
| `getThemeTextsLang()` / `themeTextsLang()` | Das Sprach-Tag des gewählten Bündels oder `undefined` (die zweite Form ist reaktiv). |
| `registerThemeTexts(lang, bündel)`, `setThemeTextsLocale(lang)` | Bündel für ein Tag registrieren und wählen; ohne Bündel bleibt es Englisch (Ergebnis `false`). |
| `fillThemeText(text, werte)` | Ersetzt `{name}`-Platzhalter; unbekannte bleiben stehen. |
| `themeTextsEn`, `deThemeTexts`, `THEME_TEXT_SETS` | Die eingebauten Bündel und die Liste der Set-Schlüssel. |
| `createThemeTextsStore()`, `sharedThemeTextsStore()` | Der Speicher selbst (für Tests oder eigene Anbindung). |

Die Sprache der Theme-Texte ist unabhängig von `setStrings`: Wer die Sprache wechselt, ruft beide auf. Das
deutsche Bündel ist eine eigene Datei; wer es nicht importiert, liefert es nicht aus. Bei den Custom Elements
liest `<k-theme-toggle>` die Theme-Texte; `window.kern.themeTexts` (All-in-one-Bundle oder `elements/season`) setzt
sie (`kern.themeTexts.set(kern.themeTexts.de)`), der Zustand ist derselbe wie im Svelte-Paket.
Neue Sprache im Repo: `theme-texts-de.ts` ist vollständig getypt, ein neuer englischer Text kompiliert erst,
wenn er auch dort steht.

### Nur für Screenreader

Text, den Screenreader vorlesen, der aber nicht sichtbar ist (eine Spaltenüberschrift, die nur ein
Symbol zeigt, die Worte „hinzugefügte Zeile“ neben einem `+`): `VisuallyHidden`, `<k-visually-hidden>` oder
ohne Komponente die globale Klasse `.k-visually-hidden` aus jeder Theme-Datei. Der Text bleibt im
Barrierefreiheitsbaum, wird aber auf 1 × 1 px abgeschnitten. Die Variante `focusable`
(`.k-visually-hidden-focusable`) zeigt ihren Inhalt, solange er oder etwas darin den Fokus hat, etwa für einen
„Zum Inhalt springen“-Link.

```svelte
<th><TimerIcon aria-hidden="true" /><VisuallyHidden>Zeitstempel</VisuallyHidden></th>
<VisuallyHidden as="h2">Werkzeuge</VisuallyHidden>
```

```html
<span aria-hidden="true">+</span><span class="k-visually-hidden">hinzugefügte Zeile</span>
<k-visually-hidden focusable><a href="#ende">Zum Ende springen</a></k-visually-hidden>
```

`as` wählt das Element (`span`, Vorgabe, oder `div`, `p`, `label`, `h2`–`h4`); weitere Attribute gehen an
das Element.

### Text ohne HTML

kern erzeugt Markup nie aus einem String: kein `{@html}`, kein `innerHTML`, `outerHTML`,
`insertAdjacentHTML`, `document.write`, `srcdoc` in `src/lib` und `src/elements`. `npm run check:html`
(und ein CI-Schritt) schlägt fehl, wenn eines davon auftaucht. Texte aus Props sind immer Textknoten;
eine Bereinigungsbibliothek braucht man dafür nicht.

**Prose** setzt langen Text: Absätze, Listen, Überschriften und Links mit begrenzter Zeilenlänge
(`--k-prose-measure`, 68ch), Zeilenhöhe (`--k-prose-leading`, 1,6) und Blockabstand (`--k-prose-gap`);
Farben nur aus Tokens (`--k-fg-soft`, `--k-link`, `--k-focus`), im Kontrastmodus `LinkText`.

```svelte
<!-- Reiner Text, z. B. Impressum und Datenschutz vom Server -->
<Prose text={impressum} />

<!-- Eigenes Markup -->
<Prose>
	<h2>Datenschutz</h2>
	<p>Wir speichern <a href="/daten">diese Daten</a>.</p>
</Prose>
```

Mit `text` werden Leerzeilen zu Absätzen, einfache Zeilenumbrüche bleiben Zeilen, und `http(s)://`-Adressen
und E-Mail-Adressen werden Links (Satzzeichen am Ende gehören nicht dazu; andere Schemata wie `javascript:`
nie). Externe Links öffnen in einem neuen Tab mit `rel="noopener noreferrer"` und einem gesprochenen
Hinweis (`externalLabel`, sonst der Katalog); E-Mail-Links nicht. `<k-prose text="…">` ist dasselbe; im
Element gestaltet der Shadow-Root nur Elemente, die direkt darin stehen (Überschriften, Absätze, Listen,
Links), tiefer verschachteltes Markup behält die Stile der Seite. `parseProse(text)` ist exportiert (Absätze →
Zeilen → Segmente), für eigene Darstellung. `Link external` setzt `target="_blank"` und
`rel="noopener noreferrer"` und hängt „(opens in a new tab)“ für Screenreader an (`externalLabel`). Fokus und
Kontrast von `--k-link` prüft der Kontrasttest in jedem Theme.

### Skip-Link, Ansagen, Verbindung

**SkipLink** (`<k-skip-link target="main">`) als erstes Element der Seite: unsichtbar, bis er per Tastatur
Fokus bekommt; dann mit Fokusring, im Kontrastmodus mit `Canvas`/`LinkText`. Enter setzt den Fokus
auf das Ziel (ein Element mit dieser `id`; es braucht kein `tabindex`, der Link setzt es bis zum
Verlassen) und lässt die Adresszeile in Ruhe, damit Hash-Router nicht anspringen. Ohne Ziel verhält
er sich wie ein normaler Fragment-Link. Text: `label` oder der Katalog.

**LiveAnnouncer** (`<k-live-announcer>`) einmal in die Seite (z. B. in die Shell): zwei unsichtbare
Regionen, `role="status"` (höflich) und `role="alert"` (sofort), von Anfang an leer vorhanden.
`announce(message, politeness)` sagt etwas an, wenn der Fokus nicht wandert: Seitenwechsel in einer SPA,
Ergebnis, Statuswechsel. Dieselbe Nachricht zweimal wird erneut gesprochen (die Region wird dazwischen
geleert); nach zehn Sekunden verschwindet der Text. Svelte: `announce()` aus dem Paket; Elemente:
`window.kern.announce()` oder `import { announce } from '@mozra-the-great/kern/elements/live-announcer'`.
Wie beim Toast-Speicher gibt es einen Zustand auf `globalThis[Symbol.for('kern.announcer')]`: ein
Aufruf aus dem Svelte-Paket erreicht ein `<k-live-announcer>` und umgekehrt. Stehen mehrere
LiveAnnouncer auf einer Seite (je einer pro Build), füllt nur der erste seine Regionen, damit nichts
doppelt gesprochen wird. Ohne LiveAnnouncer gehen Nachrichten ins Leere.

**OnlineStatus** (`<k-online-status>`, Svelte `bind:online`) zeigt unter dem Kopf einen nicht blockierenden
Hinweis, solange der Browser offline ist (`navigator.onLine`, Ereignisse `online`/`offline`; das ist ein
Hinweis auf das Netz, keine Zusage, dass der Server antwortet), und sagt den Wechsel über den
LiveAnnouncer an: Verlust sofort beim Auftreten (auch beim Laden ohne Netz), „Wieder online“ nur nach
einem Verlust. Gibt es keinen LiveAnnouncer (oder `announce="false"`), ist der Hinweis selbst eine
Live-Region. Texte: `offlineTitle`, `offlineText`, `onlineText` (`offline-title` …) oder der Katalog;
`politeness`; das Element feuert `change` (`{ online }`) bei einem Wechsel, nicht beim Laden.

```svelte
<SkipLink target="main" label="Zum Inhalt" />
<OnlineStatus />
<main id="main">…</main>
<LiveAnnouncer />
<!-- irgendwo: announce('Gespeichert'); announce('Verbindung verloren', 'assertive'); -->
```

### Kontrastmodus (Windows Hochkontrast, `forced-colors`)

Alle Komponenten bleiben unter `@media (forced-colors: active)` benutzbar (#27). Der Browser ersetzt dann
jede Farbe durch die Systempalette der Nutzerin und entfernt Schatten; was nur über `background` oder
`box-shadow` gezeichnet war (Progress-Füllung, Switch, gewählter Tab, Heatmap-Zelle, Toast-Rand), würde
verschwinden. Jede Komponente bringt deshalb eine eigene Regel mit, nach diesem Muster:

- **Kanten**: jedes bedienbare Teil hat Rand oder Outline (`ButtonText`/`CanvasText`), auch Knöpfe ohne
  Rahmen (Schließen-Knöpfe, Stepper, Tag-Entfernen); Overlays (Modal, Drawer, Popover, Menüs, Tooltip, Toast,
  Palette, Kalender) haben einen sichtbaren Rand.
- **Fokus**: der Ring bleibt, in `Highlight`; ein ausgewähltes Element mit Highlight-Fläche bekommt ihn in
  `HighlightText`.
- **Zustand ohne Farbe allein**: gewählt, aktuell, an, markiert = invertiert (`Highlight`/`HighlightText`) oder
  mit Form (Haken, Punkt, Position des Switch-Daumens, doppelter Rand bei ungültig, dicker Rand bei
  Gefahr, Rautenpunkt bei Warnung im Toast, Schraffur bei „Ausfall“ in HistoryBar); Stufen von Heatmap und
  Füllungen von Progress, Slider und ProgressRing bleiben als Mischung aus `Highlight` und `Canvas` sichtbar.
- **Deaktiviert** ist `GrayText` in voller Deckkraft, nie nur gedimmt.
- **Links** sind `LinkText` mit Unterstrich; Icons folgen `currentColor` oder bekommen ihre Systemfarbe
  (SVG behalten sonst ihre eigene Farbe). ColorPicker behält die Farben seiner Muster, nur die Ränder sind
  Systemfarben.

Die Themes ändern daran nichts: `themes/base.css` setzt in der Media Query Rand-, Linien-, Fokus-, Akzent- und
Deaktiviert-Tokens mit `!important` auf Systemfarben und die Deckkraft deaktivierter Teile auf 1, damit auch ein
Theme, das diese Tokens auf `[data-theme^='…']` setzt, sie nicht aushebeln kann. Ohne Kontrastmodus ändert sich
nichts (alles steckt in der Media Query). Eigene Komponenten brauchen dieselbe Regel (Checkliste im PR-Template).

Geprüft wird in Chromium mit `forcedColors: 'active'` (`tests/elements/forced-colors.spec.ts`, Seite
`pages/forced-colors.html` mit jedem Element in seinen Zuständen): Kante, Fokusring, Zustandsunterschiede ohne
Hintergrundfarbe, `GrayText` bei deaktiviert und geöffnete Overlays je Element; dass in fünf Themes und beiden
Systempaletten keine Themenfarbe durchschlägt; axe ohne schwere Verstöße (ohne die Kontrastregel, die unter
Hochkontrast die Palette der Nutzerin misst); dazu Screenshots (`visual.spec.ts`, `fc-*`). Ansehen:
Edge/Chrome → DevTools → Rendering → „Emulate CSS media feature forced-colors: active“.

### Barrierefreiheit: Erklärung und was automatisch geprüft wird

Ziel ist WCAG 2.2, Stufe AA, für jede Komponente in jedem Theme. Jeder Pull Request prüft im Pflicht-Check `build` in
Chromium alle Custom Elements in acht Theme-Varianten: axe-core (keine Verstöße *serious* oder *critical*, auch in 15
geöffneten Zuständen), Tastatur (Tab-Reihenfolge, sichtbarer Fokusring, die Tasten jedes WAI-ARIA-Musters, Fokusfalle
nur in modalen Dialogen), reduzierte Bewegung, Reflow bei 320 px und den Kontrastmodus; dazu den Kontrast der Tokens und
die Touch-Ziele (#25). **Einzige Ausnahme** unter reduzierter Bewegung: `Spinner` und das Lade-Zeichen von
`Button loading` drehen sich weiter, nur langsamer (2 s pro Umdrehung, WCAG 2.3.3).

Die vollständige Erklärung mit allen Prüfungen, den Zusicherungen der Komponenten, den bekannten Grenzen und dem, was
die App beitragen muss, steht in [`docs/accessibility.md`](docs/accessibility.md); wie die Prüfungen gebaut sind, in
[`docs/testing.md`](docs/testing.md#the-accessibility-suite). Einen Fehler bitte als Issue melden; ein Verstoß gegen
eine der Regeln gilt als Bug.

## Dateien speichern: `saveBlob`, `saveText`, DownloadButton

Für Daten, die die Seite schon hat (Ergebnis eines Werkzeugs, Export, erzeugte Datei). Es wird nichts
gesendet: der Browser bekommt eine Object-URL dieser Seite auf einen kurz eingehängten `<a download>`,
der einmal geklickt wird; die URL wird danach wieder freigegeben.

```ts
import { saveBlob, saveText } from '@mozra-the-great/kern';

const result = saveText('bericht.csv', csv, 'text/csv'); // UTF-8, MIME-Typ text/csv;charset=utf-8
saveBlob('bild.png', blob); // Bytes unverändert
if (!result.ok) console.warn(result.error.code, result.error.message);
```

- **Ergebnis, nie eine Ausnahme:** `{ ok: true, name, size, type }` mit dem tatsächlich benutzten Namen,
  sonst `{ ok: false, error: { code, message, cause? } }`. `code`: `no-dom` (kein `document`, etwa beim
  Server-Rendering: dann passiert nichts), `invalid` (kein `Blob` bzw. kein Text), `failed` (der Browser hat
  abgelehnt; `cause` ist der Fehler) und `content` (nur DownloadButton: kein Inhalt oder `getContent` ist
  gescheitert).
- **Dateiname:** `sanitizeFileName` läuft immer: Steuer-, Unsichtbar- und Richtungsumkehr-Zeichen
  fallen weg, Pfadtrenner und die unter Windows verbotenen Zeichen (`\ / : * ? " < > |`) werden zu `_`,
  Leerzeichen am Rand und Punkte am Ende entfallen, reservierte Namen (`CON`, `NUL` …) bekommen ein `_`,
  sehr lange Namen werden unter Erhalt der Endung gekürzt. Bleibt nichts übrig, gilt der Katalogtext
  `downloadButton.fallbackName` („download“, deutsch „datei“) oder `options.fallbackName`.
- **Typ:** `saveText` nimmt `text/plain`, hängt `;charset=utf-8` an (außer der Typ nennt selbst ein
  Charset) und ersetzt etwas, das kein MIME-Typ ist, durch `text/plain`. `saveBlob` behält den Typ des Blobs.
- **Zeitpunkt:** aus einem Klick- oder Tasten-Handler aufrufen; Browser erlauben mehrere Downloads ohne
  Geste nicht oder fragen nach. Der synthetische Klick steigt nicht zum `document` auf, ein Popover oder
  Router sieht ihn nicht. Die Object-URL wird `REVOKE_DELAY_MS` (1 s) nach dem Klick widerrufen, nicht in
  derselben Task: Chromium und Firefox nehmen die Datei sofort, bei Safari ist ein sofortiger Widerruf
  dafür bekannt, den Download zu verlieren (hier nicht getestet).

**DownloadButton** (`<k-download-button>`) ist der Button dazu, nach dem Vorbild von CopyButton:
Symbol allein, `label` ist dann der zugängliche Name; `showLabel` (Element: `show-label`) zeigt ihn als
Text. `accessibleLabel` (Element: `accessible-label`) setzt einen längeren Namen („Bericht.csv
herunterladen“) neben dem kurzen sichtbaren `label` („Herunterladen“), mit und ohne `showLabel` und mit
Vorrang vor `label`; mit `showLabel` muss er den sichtbaren Text enthalten (WCAG 2.5.3, wie bei CopyButton,
keine Warnung). Den Inhalt liefert `getContent`, sonst `blob`, sonst `text`; `getContent` darf einen String oder `Blob` auch asynchron liefern
und läuft erst beim Klick. Währenddessen zeigt der Button einen Spinner und ignoriert weitere Klicks;
danach bekommt er den Fokus zurück. `name` ist der Dateiname, `type` der MIME-Typ (bei einem `Blob`
ersetzt er dessen Typ). Ohne Inhalt gibt es keine leere Datei, sondern einen Fehler.

Die Meldung steht in einer höflichen Live-Region (`startedLabel`, „Download gestartet“): sie wird bei
jedem Klick geleert und neu gesetzt und bleibt bis zum nächsten Klick, nur das Symbol springt nach
`resetAfter` zurück. Sie ist unsichtbar, außer mit `showStatus`. Ein Fehler (`errorLabel`, „Download
fehlgeschlagen“) ist immer sichtbarer Text mit `role="alert"` unter dem Button. `ondownload(result)` und
`onerror(error)` laufen nach dem Ergebnis; Element: `download` (`detail` = `{ name, size, type }`) und
`download-error` (`detail` = `{ code, message }`), beide nur nach Nutzereingabe. Am Element sind `text`,
`name`, `type`, `label` & Co. Attribute, `blob` und `getContent` nur Eigenschaften.

```svelte
<DownloadButton text={csv} name="bericht.csv" type="text/csv" label="Bericht herunterladen" showLabel />
<DownloadButton text={csv} name="bericht.csv" label="Herunterladen" accessibleLabel="Bericht.csv herunterladen" showLabel />
<DownloadButton getContent={buildReport} name="bericht.pdf" label="Bericht" showLabel showStatus
	ondownload={(r) => log(r.name, r.size)} onerror={(e) => report(e.code)} />
```

```html
<k-download-button id="dl" name="bericht.csv" type="text/csv" label="Bericht herunterladen" show-label></k-download-button>
<script>
	dl.getContent = async () => (await fetch('/api/bericht')).text(); // oder dl.blob = new Blob([...])
	dl.addEventListener('download-error', (e) => console.warn(e.detail.code));
</script>
```

## Komponenten (Kern-Set)

Aktionen: Button, IconButton, Link, CopyButton, DownloadButton, ThemeToggle, DropdownMenu, ContextMenu, CommandPalette ·
Status: Badge, Tag, Avatar, StatusDot, StatusMessage, Spinner, Progress, ProgressRing, Skeleton, Alert, Toaster/`toast()` ·
Formulare: Field, Label, Input, Textarea, Select, Combobox, DatePicker, NumberInput, CodeField (Einmalcode in einem Feld), PinInput, TagInput, ColorPicker, Slider, Rating, FileDrop, Checkbox, RadioGroup, SegmentedControl, ToggleGroup (mehrere als Chips), Switch ·
Inhalt: Card, Tile/TileGrid, Divider, EmptyState, Table (sortierbar, auf Mobil als Karten), Carousel, Code, CodeBlock, Kbd, RelativeTime,
Collapsible, ScrollArea, Resizable (Paneele mit tastaturbedienbaren Trennern), SortableList, SelectGrid,
SelectionFrame (Auswahlrahmen über einem Bild, etwa zum Zuschneiden) ·
Daten: DataTable (Filter, Sortierung, Seiten, Zeilenauswahl), Stat, Sparkline, Heatmap, HistoryBar, Timeline ·
Overlays: Modal, Drawer, Tooltip, Popover ·
Navigation: Navbar, Breadcrumb, Pagination, Stepper, Tabs, TabLinks, Accordion/AccordionItem, TreeView ·
Effekte: Typewriter, Caret, Scramble, CountUp, Odometer, Marquee, Reveal, Highlight, GridBackground, Terminal ·
Zeichen und Pixel-Art: Icon, Mascot, Sticker, SeasonDecor (Saison- und Sondertag-Sets, optional) ·
Text und Barrierefreiheit: Prose, SkipLink, LiveAnnouncer, OnlineStatus

Ziel ist ein Umfang wie [cock](https://github.com/JoshiCodes/cock) oder größer.

Overlays (Popover, Combobox, DatePicker, ContextMenu) liegen mit `position: fixed`
über der Seite, ohne Portal. Ein Vorfahr mit `transform`, `filter` oder `contain`
verschiebt deshalb ihre Position.

## Entwicklung

```bash
npm ci
npm run dev        # Demo: /index.html (Svelte) und /elements.html (Custom Elements)
npm run check      # svelte-check
npm run lint       # ESLint (typescript-eslint strict, eslint-plugin-svelte) + Prettier --check
npm run format     # Prettier --write + eslint --fix
npm run build      # dist/, dist-elements/ (+ Typen, custom-elements.json), demo-dist/
npm test           # Vitest: Theme-Kontrast, Marken-Einstiege, Pixel-Art-Katalog, Komponenten-Markup, Komponentenverhalten (jsdom)
npm run test:coverage             # wie npm test, mit v8-Coverage über src/lib (Mindestwerte: vitest.config.ts, docs/testing.md)
npx playwright install chromium firefox   # einmalig (Firefox nur für tests/elements/a11y-tab-strip.spec.ts und den Pill-Tabs-Test in a11y-reflow.spec.ts)
npm run test:targets              # Playwright: Touch-Ziele in der gebauten Demo (nach npm run build)
npm run test:elements             # Playwright: gebaute Custom Elements (nach npm run build)
npm run test:types                # Element-Typen gegen eine strikte React-19-Fixture (nach dem Build)
npm run test:consumer             # Svelte-App mit strengen TS-Flags gegen dist/ (nach dem Build)
npm run check:dts                 # kein `any` und keine veränderlichen Listen-Props in den veröffentlichten .d.ts (nach dem Build)
npm run check:html                # kein {@html}/innerHTML in src/lib und src/elements
npm run size                      # Größenbudget der Custom Elements und gebündelter Komponenten: Sticker, ThemeToggle, Mascot (nach dem Build)
npm run test:mascot               # Playwright: <k-mascot> unter strenger CSP (nach npm run build)
npm run assets:check              # Marken-Grafiken gegen assets/*/manifest.json (Drift- und SVG-Check)
npm run docs:api                  # API-Referenz docs/api/reference.md neu erzeugen (nach Änderungen an Props, Ereignissen, Kommentaren)
npm run docs:check                # CI: schlägt fehl, wenn docs/api/reference.md veraltet ist
```

`npm ci` baut über `prepare` bereits `dist/` und `dist-elements/`. Release: `version` in
`package.json` anheben, `[Unreleased]` in `CHANGELOG.md` in einen datierten Abschnitt verschieben,
PR mergen, dann `vX.Y.Z` auf `main` taggen und pushen.

## Lizenz

GNU General Public License v3.0 oder später, siehe [`LICENSE`](LICENSE) und [`NOTICE`](NOTICE).
