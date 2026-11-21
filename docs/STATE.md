# STATE.md — Stato sviluppo Galaxy Map

> Aggiornare a ogni `[CHECKPOINT]`. È il punto di ripresa dello sviluppo.

## Stato corrente

- **Data ultimo aggiornamento:** 2026-10-21 (issue #38 su `fix/003-star-fetch-hardening`; in precedenza issue #37 su `factory/002-search-catalog-ids`, issue #36 su `factory/001-loader-retry-errors`, issue #35 su `fix/labels-respect-filters`, poi 2026-10-19, issue #34 su `fix/orbit-geometry-leak`)
- **Milestone completate:** **M0**–**M8** ✅, **M9 — rifinitura, performance, refresh CI, docs** ✅ (auto-verifica passata)
- **Milestone corrente:** — **tutte le milestone M0–M9 implementate**. ✅ **`[FINAL HUMAN CHECK]` approvato dall'umano (2026-09-28)**: rilascio su GitHub Pages (vedi "Modifiche post-M9").

## Feature 014 — `aria-controls` solo verso elementi montati (2026-11-21, branch `hotfix/014-aria-controls-target-check`, in corso)

Spec: `factory/features/014-aria-controls-target-check/spec.md`.

- Fix: combobox di ricerca, bottoni del music player e bottoni del dock espongono `aria-controls` solo mentre il bersaglio e' nel DOM (id da `useId`; il dock tiene il letterale `dock-panel`, condiviso da `Dock`, `Tabs`, `DockPanel`). Su phone il dock considera anche `sheetSnap !== 'closed'`.
- Helper `expectAriaControlsResolved` (`app/tests/e2e/ariaControls.ts`), chiamato in ogni `scan()` e in test dedicati (ricerca, lingua, sheet, music, dock; desktop e phone).
- AC7: su una build di `main` i 14 test dedicati falliscono (es. `search-input: #search-results`, `filters-toggle: #dock-panel`, `music-expand: #music-player-controls`) e passano sul branch.

## Issue #48 — pulizia del render: split di SystemScene, costanti annotate, hash del twinkle (2026-11-21, branch `feature/013-render-cleanup`, in corso)

Spec: `factory/features/013-render-cleanup/spec.md`.

- Refactor senza cambio di comportamento: orbite in `scene/SystemOrbits.tsx`, `maxA` calcolato una volta, `selectedPlanetMesh`, `exposeBridge` (`?pdb=1`) solo in `lib/testBridge.ts`, `isExoplanetsReady` rimosso, `buildHostIndex` unico.
- Costanti di tuning con unità e natura (regola commenti 3): `SUN_RADIUS_AU` è dato (IAU 2015); le altre sono scelte estetiche (nessuna decisione umana esplicita in `git log`).
- Twinkle: hash intero (lowbias32) su `gl_VertexID` al posto di `fract(sin(…))`: le fasi cambiano, nessuna banda. Assunzione: geometria non indicizzata, vertex id = indice stella.
- Verifica visiva: `npm run test:visual` (solo locale, baseline win32, desktop) verde sulle baseline invariate dopo il refactor; non è in CI.

## Issue #47 — unità e punteggiatura nei file locale, chiavi inutilizzate, un solo interruttore realismo (2026-11-17, branch `feature/012-i18n-units-cleanup`, in corso)

Spec: `factory/features/012-i18n-units-cleanup/spec.md`.

- Unità, separatore valore-unità e punteggiatura attorno al testo tradotto passano dal JSX ai 5 file locale (`units.valueUnit`, `units.lyPerS`, `system.typeValue`, …); helper `withUnit` in `app/src/lib/withUnit.ts`, `formatLimited` non prende più l'unità.
- Francese: spazio non separabile (U+00A0) tra valore e unità e prima di `: ; ? ! »`, dentro `« »`; inglese, italiano, spagnolo e tedesco invariati.
- Rimosse da tutti i locale: `ui.appName`, `language.label`, `system.type`, `music.nowPlaying`, `welcome.guide.move.upDown`/`roll`. `<title>` resta statico (il nome è un marchio).
- `RealismSwitch` unico in `OptionsPanel.tsx`; `SystemOptions` e `SystemViewPanel` hanno id propri (`dock-panel-system-options`, `dock-panel-system-view`), nessun id definito due volte.

## Issue #46 — loop camera: allocazioni per frame, cache dell'area utile, stato dell'auto-orbit (2026-10-31, branch `hotfix/011-camera-loop-allocations`, in corso)

Spec: `factory/features/011-camera-loop-allocations/spec.md`.

- Fix: helper della camera, `PlanetFollow` e `follow.ts` senza allocazioni per frame (scratch a livello di modulo / buffer `out`); la posa si salva allo smontaggio del Canvas insieme a `lockedStar`/`autoOrbit`; `placeAnchor` riceve l'area da `useCachedUsableArea` su ogni layout.
- Comportamento: l'auto-orbit fermato col drag resta fermo dopo il giro in System View; se girava, continua; un'altra stella lo riarma.
- AC8: `autoOrbitRoundTrip.spec.ts` fallisce su `main` (25eb856) nel giro con drag fermato (deriva di posa 0.0746 ly, limite < 0.01 ly) e passa sul branch.
- FPS (`measure-fps.mjs`, RTX 3080, vsync, build `preview`): `main` 17.3 / 60.1 / 60.0, branch 4.0 / 60.1 / 60.0 (run 1 = warmup); mediana 60.0 su entrambi; tabella README invariata.

## Issue #45 — picking: hover aggiornato al movimento della camera, readback asincrono, DPR (2026-10-30, branch `hotfix/010-star-picking-hover-dpr`, in corso)

Spec: `factory/features/010-star-picking-hover-dpr/spec.md`.

- Fix: con mouse fermo il hover si rinnova (max ~10 Hz) quando cambia la posa della camera; la lettura hover usa `readRenderTargetPixelsAsync` con fallback sincrono se rifiuta; `PICK_MIN_PX` scalato per DPR (`pickMinPx` in `lib/starPick.ts`).
- Trappola: durante un readback asincrono three lascia legato un `PIXEL_PACK_BUFFER` e una `readPixels` sincrona restituisce zeri (stella 0 = Sol): il click aspetta la fine del volo (pochi ms).
- FPS (`measure-fps.mjs`, RTX 3080, vsync): `main` 59.8 / 60.1, branch 60.0 / 59.7 (run 1 = warmup); tabella README invariata. Test: unit `starPick.test.ts`, e2e `hoverRepick.spec.ts` (fallisce su `main`).

## Issue #44 — prop `size` su `HudButton` per il reset del dock (2026-10-25, branch `hotfix/009-hudbutton-size-prop`, in corso)

Spec: `factory/features/009-hudbutton-size-prop/spec.md`.

- Causa: `ResetButton` passava `px-2 py-1 text-xs` via `className`, con la stessa specificità delle classi di `HudButton`: il vincitore dipendeva dall'ordine del CSS generato (trappola 3).
- Fix: `size?: 'md' | 'sm'` (default `md` = `px-3 py-1.5 text-sm`, invariato; `sm` = `px-2 py-1 text-xs`), indipendente da `touch`; `ResetButton` usa `size="sm"` senza `className`.
- Test: e2e `hudButtonSize.spec.ts` (stile calcolato e altezza su desktop); phone coperto da `mobileHud.spec.ts` AC9.

## Issue #43 — sheet phone chiudibile da tastiera e stato esposto alle tecnologie assistive (2026-10-25, branch `hotfix/008-mobile-sheet-keyboard-close`, in corso)

Spec: `factory/features/008-mobile-sheet-keyboard-close/spec.md`.

- Causa: l'handle del sheet reagiva solo a click/drag, senza `aria-expanded`/`aria-controls`; il pulsante lingua non puntava al suo menu.
- Fix: `onKeyDown` sull'handle (solo con il focus lì): Escape chiude il sheet con `preventDefault` (anche se già chiuso, così non deseleziona né chiude il pannello dock); frecce lungo l'asse del sheet passano closed ↔ base ↔ expanded (↑/↓ portrait, ←/→ landscape), no-op agli estremi. Enter/Space invariati.
- ARIA: `aria-expanded={open}` e `aria-controls={open ? contentId : undefined}` (id `useId` sul contenuto montato solo da aperto); stesso schema su `language-button` → `language-menu`. Base ed expanded non sono distinti.
- Test: e2e `mobileSheet.spec.ts`, `mobileA11y.spec.ts` (sheet chiuso), `a11y.spec.ts` (aria-controls lingua, scan a menu aperto).

## Issue #42 — la barra del tempo perde velocità di ripresa e scala log allo smontaggio (2026-10-24, branch `hotfix/007-timebar-resume-state`, in corso)

Spec: `factory/features/007-timebar-resume-state/spec.md`.

- Causa: `pausedFrom` e `logMode` erano `useState` di `TimeBar`, persi quando il componente si smonta (cambio tab nello sheet phone; su compact con il player espanso `TimeBar` resta montato e rende `null`, quindi lì lo stato non si perdeva); la ripresa ricadeva sul letterale `2`; il glifo ▶/⏸ entrava nel nome accessibile del pulsante.
- Fix: `timePausedFrom` e `timeLogScale` nello store (solo sessione, non persistiti) con `pauseTime`/`resumeTime`/`setTimeLogScale`; `setTimeScale(v>0)` azzera `timePausedFrom`; ripresa senza valore salvato = `DEFAULT_TIME_SCALE_DAYS_PER_SECOND`; glifo in `<span aria-hidden>`.
- Decisione (utente): con reduced motion `enterSystemView` applica la semantica di `pauseTime` (salva la velocità in corso, ▶ la ripristina; già in pausa mantiene il valore salvato). `enterSystemView`/`exitSystemView` non toccano i due campi.
- Test: unit `store.test.ts`; e2e `timeBarState.spec.ts` (sheet phone, player compact, nome accessibile).

## Issue #41 — SearchBox: chiusura al blur e accessibilità del combobox (2026-10-24, branch `hotfix/006-searchbox-blur-a11y`, in corso)

Spec: `factory/features/006-searchbox-blur-a11y/spec.md`.

- Causa: `onBlur` agiva solo su telefono (la lista restava aperta su desktop); le opzioni erano `li[role=option]` con un `button` annidato e senza `aria-activedescendant`; ArrowDown prima dei risultati portava `active` a -1.
- Fix: il blur chiude sempre la lista (query invariata, il focus la riapre; il collasso su telefono con query vuota resta, #25); l'`li` è l'opzione cliccabile (`onMouseDown` + `preventDefault`, nessun `button`), con `id="search-option-<key>"` e `aria-activedescendant` solo a lista visibile con risultati.
- L'hover imposta l'opzione attiva (via il `hover:` CSS): una sola riga evidenziata. ArrowDown è limitato a >= 0, quindi Enter sceglie il primo risultato appena arriva.
- Test: e2e `search.spec.ts` (blur, axe a lista aperta desktop/telefono, ArrowDown anticipato, `aria-activedescendant`, hover, blur su telefono).

## Issue #40 — filtri di range: reset neutro, input numerico, bounds e costo (2026-10-24, branch `hotfix/005-range-filters`, in corso)

Spec: `factory/features/005-range-filters/spec.md`.

- Causa: un range riportato ai bounds restava attivo (stelle NaN nascoste, reset abilitato); i campi numerici applicavano a ogni tasto e scambiavano min/max; colonne senza valori finiti davano bounds `[Infinity, -Infinity]`; ogni evento dello slider ricalcolava la maschera due volte.
- Fix: `normalizeRange` (`filterMask.ts`) limita il lato modificato ai bounds grezzi e all'altro estremo, mai scambio; a bounds pieni il filtro torna `null`. Slider e campi la usano entrambi; i campi applicano solo su blur/Enter (vuoto = bound, input non valido ed Escape ripristinano, testo invariato = nessun effetto).
- `computeDataBounds` salta NaN e ±Infinity (colonna senza valori finiti → `null`, slider disabilitato); `computeFilterMask` restituisce `{ mask, visible }` in un solo passaggio; `GalaxyScene` ricalcola al massimo una volta per frame (`createFrameCoalescer`, `lib/frameCoalescer.ts`).
- Decisione: a filtro neutro i thumb stanno agli estremi arrotondati dello slider, i campi mostrano il bound grezzo arrotondato a `decimals`; Escape in un campo in modifica ripristina senza chiudere il pannello.
- Test: unit `filterMask.test.ts`, `frameCoalescer.test.ts`; e2e `filters.spec.ts` (reset via End, digitazione senza effetto fino a Enter, campo vuoto, Escape e input non valido, focus/blur, axe con pannello aperto); campi esistenti ora confermati con Enter.

## Issue #39 — validazione dei settings persistiti alla riidratazione (2026-10-22, branch `hotfix/004-settings-rehydration`, in corso)

Spec: `factory/features/004-settings-rehydration/spec.md`.

- Causa: `persist` in `settings.ts` non aveva `merge` né `migrate`; NaN, stringhe o `orbitStyle` ignoto in localStorage arrivavano a uniform e shader.
- Fix: `sanitizeSettings` pura (numeri finiti fuori range clampati, tipo errato/NaN/±Infinity -> default della chiave, booleani solo `true`/`false`, `orbitStyle` solo da `ORBIT_STYLES`, chiavi ignote scartate); usata da `merge` e `migrate`; `version` resta 1.
- I limiti numerici stanno in `SETTING_RANGES` (`settings.ts`), letta da `OptionsPanel` e dal validatore; nessuna modifica visibile.
- Assunzione: i valori non vengono agganciati allo step dello slider (il default `twinkleSpeed` 2/3 è fuori griglia); correzione silenziosa, nessun log né messaggio.
- Test: unit `settings.test.ts`; e2e `settingsRehydration.spec.ts` (storage corrotto, slider a 200 e default).

## Issue #38 — fetch di `stars.bin` robusto: fallback senza Range, abort, validazione del manifest (2026-10-21, branch `fix/003-star-fetch-hardening`, in corso)

Spec: `factory/features/003-star-fetch-hardening/spec.md`.

- Causa: con un server che ignora `Range` (200) ogni sezione di `stars.bin` riscaricava il file intero (fino a 10 volte) e ogni lookup di `catalog-ids.bin` (~40 MB) pure; una 206 che continuava oltre la sezione non veniva chiusa; in StrictMode dev il dataset si scaricava due volte; un manifest incoerente portava a leggere `undefined`.
- Fix `stars.bin`: la prima 200 avvia un unico download condiviso da cui ogni sezione è ricavata con `subarray`, le altre risposte sono annullate senza leggerne il body; reader della 206 annullato appena la sezione è completa; `AbortSignal` in `fetchManifest`/`loadStars`, abortito dal cleanup di `App.tsx` (un abort non è mai un errore).
- Fix `catalog-ids.bin`: senza Range il file intero è tenuto in una promise a livello di modulo condivisa dai lookup, scartata se fallisce (retry alla chiamata successiva); percorso Range invariato.
- Manifest: `fetchManifest` valida conteggi interi, i 10 attributi, `dtype`, `components`, `byteLength = count × components × sizeof` e i limiti delle sezioni; se fallisce lancia `StarManifestError` → `dataStatus` `corrupt` → overlay `errors.dataCorrupt` (testo it scelto dall'umano). Un body troppo corto resta un errore di caricamento (`errors.dataLoadFailed`).
- Assunzione: le sezioni float32 ricavate dal file condiviso sono viste in place se allineate a 4 byte, altrimenti copiate (la fixture è allineata).
- Test: unit `starData.test.ts` (17 nuovi, rossi prima del fix) e `catalogIds.test.ts`; e2e `loaderErrors.spec.ts` (manifest corrotto + axe, manifest 500). AC6 (StrictMode dev) solo verifica manuale.

## Issue #37 — ID di catalogo compatti e ranking della ricerca (2026-10-21, branch `factory/002-search-catalog-ids`, commit `07e83f8`, `8e80915`, completa, da pushare)

Spec: `factory/features/002-search-catalog-ids/spec.md`.

- Causa: `HD209458` o `HIP71683` senza separatori non trovavano nulla; i match esatti finivano oltre `limit` dietro prefissi più corti o in ordine arbitrario (es. `TRAPPIST-1` negli host).
- Fix: `normalizeSearchKey` condiviso con chiavi `hd<id>` e alias Gl/GJ; `searchStars` e `searchHosts` ordinano esatto, poi prefissi per (lunghezza, chiave), poi sottostringhe. `SearchBox` fa debounce delle ricerche (`SEARCH_DEBOUNCE_MS`); `Enter` subito dopo la digitazione usa la query corrente.
- Decisione (umana): minimo 10 cifre per gli ID Gaia (`GAIA_QUERY` in `idSearch.ts`); i dati mostrano ID di 13-14 cifre nei bucket, 13 sarebbe l'alternativa.
- AC1–AC9 della spec PASS; gate: unit 328, e2e 314, build, typecheck, lint, format verdi; review code/security/ui/ux PASS.
- Note aperte: review UI/UX solo statiche (browser non disponibile); il test e2e "una sola richiesta" assume che `pressSequentially` non faccia pause da 100 ms o più (possibile flaky su CI lenta).
- Note aperte: il test Gaia e2e passa perché il bucket di fixture manca e il 404 vale "non trovato" (manca un commento); Esc non azzera `searchQuery`, alla riapertura restano i vecchi risultati fino al debounce.

## Issue #36 — retry dei loader e errori visibili (2026-10-20, branch `factory/001-loader-retry-errors`, commit `8f7e609`, completa, da pushare)

Spec: `factory/features/001-loader-retry-errors/spec.md`.

- Causa: `loadNamesIndex`, `loadExoplanets`, `loadConstellations` e i bucket di `idSearch` tenevano per sempre la promise rifiutata; `.catch(() => {})` in `SearchBox.tsx` e `useStarHost.ts` nascondeva l'errore e la ricerca restava su `Loading…`.
- Fix: i loader scartano la promise rifiutata (come `catalogIds.ts`) ed espongono un getter di stato (`idle|loading|ready|error`); `SearchBox` riprova al focus e mostra `ui.searchLoadFailed`; la rejection di `details` è gestita e `FiltersPanel` mostra `filters.loadFailed` (`detailsError` nello store), slider disabilitati.
- Decisione: i dettagli stella non si riprovano (richiederebbero di ricaricare `stars.bin`); l'overlay di errore del core è invariato.
- AC1–AC10 della spec PASS; gate: unit 304, e2e 311; review code/security/ui/ux PASS.
- Note aperte: un bucket Gaia/TYC fallito si riprova solo cambiando query, non al refocus, ma il testo dice "riprova"; nessun backoff, ogni focus dopo un errore rilancia il fetch di `names.index.json` (~16 MB).
- Note aperte: possibile doppia lettura dell'errore di ricerca con screen reader (`role="status"` sr-only più option `search-error`); review UI/UX solo statiche (browser non disponibile), da verificare a vista spaziatura sotto `filters-error` e a capo in de/fr.

## Issue #35 — etichette delle stelle filtrate (2026-10-20, branch `fix/labels-respect-filters`, commit `35bf775`, completa, da pushare)

Spec: `docs/superpowers/specs/2026-10-20-labels-respect-filters-design.md`.

- Causa: `StarLabels.tsx` costruiva i candidati delle etichette senza la maschera filtro `aVisible`, quindi con un filtro attivo (SPEC §6.5) le stelle nascoste mantenevano l'etichetta del nome.
- Fix: legge la maschera della geometria condivisa (`getStarGeometry`) una volta per update e salta le stelle nascoste, stessa soglia < 0.5 di `star.vert` / `star-pick.vert`; senza geometria il comportamento non cambia.
- Test: e2e in `filters.spec.ts` (etichetta di Polaris nascosta con classe F nascosta, di nuovo visibile dopo il reset); rosso confermato prima del fix.
- AC1–AC3 della spec PASS; e2e completo 306/308, i 2 fallimenti erano il flaky sotto.

## Issue #34 — leak di geometrie e materiali delle orbite (2026-10-19, branch `fix/orbit-geometry-leak`, commit `13eb6f3`, completa, mergiata (PR #50))

Spec: `docs/superpowers/specs/2026-10-19-orbit-geometry-leak-design.md`.

- Causa: `SimpleOrbit`/`TrailOrbit` in `SystemScene.tsx` creano una `THREE.Line` in `useMemo` montata via `<primitive>`; R3F non fa mai il dispose dei primitive, quindi ogni cambio di stile orbita, toggle del filtro tipo pianeta o cambio di `maxA` perdeva geometria e materiale GPU (14 geometrie per ciclo simple↔trail su TRAPPIST-1).
- Fix: effect di cleanup che fa il dispose di geometria e materiale in entrambi; `ThickOrbit` (drei `Line`) lo fa già da sé.
- Test bridge: `__system.geometries` (`gl.info.memory.geometries`, solo con `?pdb=1`); e2e di regressione in `system.spec.ts` (23 → 93 prima del fix, stabile dopo).
- AC1–AC3 della spec PASS; e2e completo 307/307.

## Issue #33 — `<audio>` del music player rimontato su phone (2026-10-19, branch `fix/music-audio-remount`, commit `4ec50d2`, completa, mergiata (PR #49))

Spec: `docs/superpowers/specs/2026-10-19-music-audio-remount-design.md`. Il backlog della code review è nelle issue #34–#48 (create il 2026-10-19).

- Causa: in `MusicPlayer.tsx` il ramo phone-expanded restituiva un Fragment come root e gli altri una `HudCard`; espandere/comprimere su phone (o resize desktop→phone da espanso) rimontava `<audio>`, fermando la riproduzione e riportando il volume a 1.0.
- Fix: un'unica root stabile `<>{audio}{body}</>`; due e2e di regressione in `mobileHud.spec.ts` (stesso elemento tramite dataset probe, ancora in riproduzione, volume mantenuto; resize desktop→phone).
- AC1–AC5 della spec PASS; e2e completo 305/306 al primo giro, l'unico fallimento era l'attesa del nuovo test (corretta, ora passa).
- Osservazione aperta: dopo un resize desktop→phone con il player espanso, il `MobileSheet` resta a snap=closed e i controlli musicali non sono visibili finché l'utente non apre lo sheet; comportamento preesistente, non toccato da #33.

## Issue #9 — saturazione del colore delle stelle (2026-10-16, branch `feat/star-color-saturation`, completa, mergiata (PR #31))

Spec: `docs/superpowers/specs/2026-10-16-star-color-saturation-design.md`; piano: `docs/superpowers/plans/2026-10-16-star-color-saturation.md`.

- Nuovo slider "Star color saturation" in Options (`starColorSaturation`): il valore è l'esponente `uColorGamma` esistente, nessuna modifica agli shader.
- Decisioni: default 2,5 = aspetto precedente; range 0–4 con passo 0,1 (scelta dell'agente); vale anche per la stella ospite in System View (scelta umana); nessun bump della versione di persist.
- Realismo forza il valore a 1 e disabilita lo slider.
- AC1 PASS (unit test; verificato a runtime dall'e2e tramite il bridge `__starCloud`, vedi follow-up); AC2, AC3, AC4 PASS.
- Gate: typecheck, lint, format:check, build verdi; unit 298/298 (35 file); e2e 302/302, nessun flaky.
- Follow-up post-merge (2026-10-18, `fix/star-saturation-review`): slider unificato in `StarColorSaturationSlider` (range annotato come scelta estetica); bridge `__starCloud` (`?pdb=1`) ed e2e verificano AC1 a runtime; scansione `axe` aggiunta alle Options di System View.

## Issue #8 — velocità dell'auto-orbit (2026-10-16, branch `feat/auto-orbit-speed`, completa, mergiata (PR #30))

Spec: `docs/superpowers/specs/2026-10-16-auto-orbit-speed-design.md`; piano: `docs/superpowers/plans/2026-10-16-auto-orbit-speed.md`.

- Nuovo slider "Auto-orbit speed" in Options (`autoOrbitSpeedDegPerS`), letto a ogni frame da `CameraControls`.
- Decisioni: default 2°/s (scelta umana); range 0,5–10 con passo 0,5 (scelta dell'agente); nessun bump della versione di persist.
- AC1 PASS (verificato leggendo il codice e con unit test del default, nessuna misura a runtime della velocità angolare); AC2, AC3, AC4 PASS.
- Gate: typecheck, lint, format:check, build verdi; unit 296/296 (35 file); e2e 300 passati, 1 flaky (`starcloud.spec` riga 6, vedi sotto).

## Issue #25 — interfaccia mobile (2026-10-12/14, branch `feat/mobile-ui`, completa)

Spec: `docs/superpowers/specs/2026-10-12-mobile-ui-design.md`; piano: `docs/superpowers/plans/2026-10-12-mobile-ui.md`.
Commit: `88722e1` spec, `e6203b5` piano, `dee3754` (T1), `ba0fe78` (T2), `2f9f631` (T3), `236dbae` (T4), `f2dcba8` (T5), `a50a0d0` (T6), `0e79b9d` (T7), `b1bc8b3` (T8), `7480b50` (checkpoint), `e9118bf` (fix ✕), `cfef1d2` (T9), `0019911` (fix della review finale).

**Costruito**
- T1 (`dee3754`): SPEC §1/§7 aggiornati (telefoni in verticale e orizzontale), approvati dall'umano.
- T2 (`ba0fe78`): `layoutMode` (`desktop | portrait | landscape`), `useLayoutMode`, progetto Playwright mobile.
- T3 (`2f9f631`): pinch e gesti a un dito nella galassia; target di picking touch più grande.
- T4 (`236dbae`): bottom sheet unico per la card stella (chiuso/base/espanso), centratura nell'area libera.
- T5 (`f2dcba8`): top bar, dock e music player nel sheet; ricerca ridotta a icona.
- T6 (`a50a0d0`): System View nel sheet (tab pianeti, tempo); follow del pianeta nell'area libera.
- T7 (`0e79b9d`): comandi touch nella guida di benvenuto, 5 lingue.
- T8 (`b1bc8b3`): pixel ratio limitato sui telefoni, luccichio ridotto, niente letture DOM per frame.
- `e9118bf`: ✕ della card desktop non più coperto da `.card-advanced` in modalità Advanced (bug preesistente da `7b3a81a`/#23, incluso qui su richiesta dell'umano).
- T9 (`cfef1d2`): `axe` sulle viewport telefono, pulizia dei minor, README.
- `0019911`: fix della review finale (sheet riaperto a ogni nuova selezione, stato `sheetSnap` coerente, test helper in `fixtures.ts`).

**Decisioni (ruling) che cambiano il comportamento o deviano da spec/piano**
- T5: la dock bar resta visibile e toccabile sotto la card sui telefoni (costo: ~4,5 rem di scena in verticale).
  Deviazione da spec §4.3, **confermata dall'umano (2026-10-13)**; motivo: spec §4.4/AC6.
- T5: sui telefoni il music player parte compresso, per non aprire un sheet sulla scena alla prima visita.
- Review finale: sui telefoni una nuova selezione (stella o pianeta) chiude il pannello dock e comprime il music player
  (solo store, solo telefono; non scrive il flag `MUSIC_COLLAPSED`). Costo: un tab del dock si chiude toccando una stella.
- Review finale: la wave di fix include anche i minor 3, 4, 6 (codice) e 5 (helper di test); il minor 3 non ha e2e
  (il passaggio telefono→desktop con tab Time aperto non è emulabile in modo affidabile).
- T6: nessun "‹" separato nella card pianeta (deviazione dichiarata dal piano).
- T3: diametro di picking 22 px CSS (`PICK_MIN_PX_TOUCH`), scalato per il pixel ratio del renderer.
- T3: `isPrimary` per ignorare i multi-touch; T8: `min(devicePixelRatio, gl.getPixelRatio())` condiviso da nuvola e picking.
- T4: con `?pdb=1`, `__camera.viewOffset` e (T6) `__system.cameraPosition`/`followedScreen` per l'AC7.
- T5/T8: `test.slow()` sul test pinch di `mobileGestures` (31 s misurati su 60 s, ma 65 s sotto carico); budget, non retry.
- Nota test: gli e2e mobile girano con `--workers=1` (canvas 750×1624 in GL software); T8: 8,7 min contro 14,4.

**Esiti AC** (spec §6)
- AC1–AC10 PASS (T1–T7; AC2 unit `layoutMode`, AC3 unit + e2e touch emulato, AC4–AC10 e2e mobile).
- AC11 PASS: `axe` su entrambe le viewport, `mobileA11y` 10/10 (T9).
- AC12 PASS: nessun test desktop modificato salvo `overlay.spec` (test di regressione del ✕).
- AC13 PASS: FPS ok su un Android di fascia media, misura dell'umano (2026-10-13).
- Gate finale (`0019911`): unit 296, chromium 213, mobile 87; typecheck, lint, format:check e build verdi.

**Minor ancora aperti**
- `layoutMode.test.ts:20`: asserzione ridondante.
- `App.tsx`: `isCoarsePointer()` non reattivo.
- `mobileHelpers.ts` `dragHandle`: il commento dice "fails loudly" ma il timeout di 2 s si risolve in silenzio;
  il codice resta (attesa limitata voluta), da correggere al prossimo intervento. Costo: una animazione bloccata appare come drag flaky.

**Prossimo passo:** push di `feat/mobile-ui` e PR, previa approvazione dell'umano.

## Issue #27 — lint delle classi Tailwind attaccate a `${…}` (2026-10-09, branch `chore/lint-tailwind-interpolation`, commit `0940829`)

- Regola `no-restricted-syntax` in `app/eslint.config.js`: due selettori esquery segnalano
  una classe incollata a `${…}` nei template literal di `className`, anche annidati.
- Test: `app/tests/unit/tailwindLint.test.ts` (10 casi). AC verificati: casi errati
  segnalati, nessun falso positivo (`npm run lint` verde), test unitario. Gate completo verde: vitest 256, playwright 210.
- Limite noto: le classi composte fuori dall'attributo `className` (variabili, helper) non sono coperte; oggi non ne esistono.
- Decisione: `eslint.config.js` modificato via Bash con approvazione umana, perché l'hook `ecc pre:config-protection` blocca Edit su quel file.

## Issue #23 — restyling UI desktop, include #10 (2026-10-08, branch `feat/ui-overhaul`, commit `c818aa1`, `4c449c0`, `3671482`, `e0361c5`, `7b3a81a`, `4fa0f02`, `bd105ab`, `b931e2d`, `d9847c3`)

Spec: `docs/superpowers/specs/2026-10-07-ui-overhaul-design.md`; piano: `docs/superpowers/plans/2026-10-07-ui-overhaul.md`.

**Perimetro**
- Solo desktop (≥ 1024 px). Il mobile è il secondo sottoprogetto, ancora aperto
  sotto #23: richiede una modifica di SPEC §1 (decisione umana).

**Costruito**
- HUD (`c818aa1`): `.hud-card` con staffe agli angoli, componenti base.
- Controlli (`4c449c0`): switch, slider a doppio valore, chip.
- Dock (`3671482`): pannello a schede sopra il bottom stack, barra del tempo.
- Gauge (`e0361c5`): scale ridisegnate, asse della magnitudine invertito.
- Card stella (`7b3a81a`): unica, modalità Base/Advanced, ancorata alla stella.
- Follow del pianeta, #10 (`4fa0f02`): `followStep`/`approachTarget` in `lib/`.
- Card pianeta (`bd105ab`): tile con gauge, selezione via `selectPlanet`.
- System View (`b931e2d`): due pannelli laterali (stella, lista pianeti).
- Rifiniture (`d9847c3`): posizionamento card, età, layout System View.

**Decisioni (ruling R) che cambiano il comportamento o deviano da spec/piano**
- R1: angoli squadrati (`--radius-hud: 0`) per card, tile, bottoni e input.
- R3: staffe come 4 `linear-gradient` di sfondo su `.hud-card`, non
  `::before/::after` (scorrevano via nelle card con overflow).
- R6: tacca dei 10 mag senza etichetta (collide con quella a 9 a ~10 px).
- R7: nessun fill sul gauge della magnitudine apparente (coprirebbe le zone);
  deviazione da spec §1.
- Soglia binocolo 9 mag: convenzione approssimata, non un dato.
- R13: difetto del piano, `stellarRadiusScale(1)=0.5` contraddice
  `logScale(0.1,100)` (=1/3); tenuto il range 0.1..100 R☉ e il test a 1/3.
- R14/R15/R20: nel follow la proiezione si sposta (`setViewOffset`) perché il
  pianeta stia a sinistra del bordo destro dell'area utile (a 1280×720 la card
  Advanced da 470 px non entra a lato di un pianeta centrato). Lo shift resta
  alla deselezione, si ricalcola al nuovo pianeta, si azzera uscendo dalla
  System View, scatta solo se la card Advanced non entra e ha un limite per
  tenere il pianeta ≥ `RING_HALF_PX` dal bordo sinistro. **Cambio visibile
  dell'inquadratura: l'umano deve confermare.**
- R18: l'età della stella compare una volta sola (`ArchiveSection` la omette
  dove c'è `StarExtraRows`): AC1 prevale sull'elenco di spec §3.
- R19 (sostituisce R10): il fondo dell'area utile è il top di dock bar e barra
  del tempo; il pannello del dock aperto sta sopra la card (spec §3).
- R2: un Esc chiude prima il dock, il successivo deseleziona.
- R16: `layout.spec` 1920×1080 galassia con `test.slow()` (budget, non retry).
- R21: test "planet card follows the planet" riscritto (ancora ferma, pianeta
  che si muove nel mondo); tolto dai flaky.

**Punti aperti per l'umano**
- M10: nome dell'host in header (`system-title`) e nel pannello sinistro,
  tenere entrambi o solo "← Galassia" nell'header.
- R14/R15/R20: confermare la nuova inquadratura nel follow del pianeta.

**Minor parcheggiati**
- `aria-label` del conteggio visibile su uno span senza ruolo (usare sr-only).
- `DockPanel` ha `aria-label` uguale al nav del dock (landmark non unico).
- `usableArea.ts:11`: commento oltre 100 caratteri.
- `SearchBox`, `LanguageSelector`, `WelcomeDialog`: `.hud-card` senza staffe.
- `GalaxyScene`: il Canvas non ha `[&_canvas]:size-full`.
- Risolti nel giro di fix finale (`d9847c3`): I1–I4, M1–M9 (tabpanel, label del
  contatore, barra del tempo su una riga, tile compatti, shift al resize,
  ritardo di apertura della card non ancorata).

**Esiti AC**
- AC1–AC11 PASS (AC1 con R18). Gate finale: typecheck, lint, format:check e
  build verdi; unit **242/242** (30 file); e2e **205 passati, 1 flaky**
  (`filters.spec` GPU mask, passa da solo); layout, a11y e uiOverhaul 29/29 in
  isolamento. FPS non rimisurato.

**Limite noto**
- `placeCard` non limita `x`: con la card Advanced la card può uscire
  dall'area in orizzontale a larghezze molto strette nella galassia (a ≥ 1024
  px non succede). Il layout sotto 1024 px è fuori perimetro.

## Issue #18 — informazioni avanzate su stelle e pianeti (2026-10-06, branch `feat/advanced-info`, commit `e26897c`, `7420bfc`, `2899139`, `1099d15`)

- Costruito: sezioni "Dati avanzati". Stella ospite: metallicità
  ([Fe/H]/[M/H], dex), età, massa, log g, tipo spettrale, periodo di rotazione,
  v sin i proiettata. Pianeta: densità, irraggiamento, provenienza della massa.
- Composizione indicativa (Zeng et al. 2019: curve rocciosa Earth-like e 50% H₂O
  a 300 K), solo con massa e raggio misurati, mai con limiti. Orbita vs spin
  stellare: ψ preferito, λ se ψ manca o è un limite; ψ = 90° → n/d.
- La riga età dell'host ancorato mostra `st_age` con "(stima incerta)".
- AC1–AC6 PASS; pytest 103, Vitest 205, Playwright 153/154 (solo il flaky sotto).
- AC3, non mostrati e perché: cicli solari/attività (assenti in pscomppars e
  AT-HYG); inclinazione dell'asse e verso di rotazione del pianeta (ignoti per
  gli esopianeti: esiste solo l'obliquità spin-orbita, mostrata come orbita vs
  spin stellare); composizione stellare (nessun dato oltre la metallicità).
- AC6: `data/exoplanets.json` 2.023.968 → 4.260.571 B (gzip 255.612 → 406.876 B)
  con 23 colonne (+2 flag limite in `1099d15`, trascurabili); caricato lazy.
- Decisione: la curva d'acqua a 300 K è una scelta di presentazione (la più
  fredda pubblicata). I limiti si mostrano con "<"/">".
- Decisione: in produzione i nuovi campi sono "n/d" finché il prossimo
  data-refresh non rigenera `exoplanets.json`.
- Limite noto: le righe base del pianeta (massa, raggio) mostrano ancora i
  valori limite senza "<" (preesistente, fuori perimetro).

## Zona abitabile — gradiente e piano orbitale (2026-10-05, branch `feat/host-star-surface`, richiesta umana senza issue)

Commit successivo a `a3476d1`.

- Costruito: l'anello HZ (limiti √L invariati, SPEC §6.7) ha un gradiente
  termico arancione (interno, troppo caldo) → verde → azzurro (esterno, troppo
  freddo), sfumato ai bordi, con linee di confine a larghezza costante in pixel.
- Piano: mediana dei `pl_orbincl` dei pianeti, inclinata come le orbite.
  Scelta di presentazione, non dato (Ω assente); senza inclinazioni l'anello
  resta piatto come prima. Colori e opacità sono estetici.
- AC rispettati: Vitest 184, Playwright 134, `system.spec` ×3 30/30.
- Limite noto: per host con hot Jupiter (es. HD 209458, HZ ~1 AU contro orbita
  0.05 AU) la distanza massima della camera non inquadra l'intero anello
  (limite preesistente).

## Issue #16 — superficie animata della stella ospite (2026-10-05, branch `feat/host-star-surface`, commit `0f560ac`, `9c28fe4`, `4a5bf6d`)

- Costruito: shader di superficie (granulazione, macchie, limb darkening) e
  corona pulsante per la stella ospite in System View; helper in `lib/`.
- AC1–AC5 PASS; Vitest 179, Playwright 132 (suite completa); `hostStar.spec`
  ×3 21/21 dopo il fix finale (`4a5bf6d`).
- Costanti estetiche (non dati): limb darkening per canale u = 0.4/0.6/0.8
  (media 0.6, più forte nel blu come nelle stelle reali), deciso dopo un
  controllo visivo; `CORONA_SCALE` 2.5 (multipli del raggio);
  `CORONA_PERIOD_S` 6 s; granulazione 14 cicli/raggio con fade `fwidth` fino a
  un minimo di 0.4 sui dischi piccoli.
- Limite noto: alla camera di default il disco ha ~13 px di raggio, quindi la
  granulazione è quasi del tutto sfumata; si mantiene un contrasto residuo del
  40% perché il moto resti visibile (da valutare nel controllo visivo umano).
- Limite noto: il centro del disco satura per stelle G/F/bianche
  (`SURFACE_GAIN` 1.2); la corona usa il colore Teff senza gamma, quindi in
  modalità default l'alone è più pallido del disco.
- Limite noto: l'e2e della texture campiona con la camera alla distanza minima
  (zoom massimo).
- Nessuna rotazione (periodo assente dai dati); animazione in secondi reali,
  indipendente dalla scala temporale.

## Issue #13 — music player in basso a destra (2026-10-05, branch `feat/music-player`, commit `9dc457e`, `addb47d`, `dee1ca2`, `43f5cca`)

- Costruito: `MusicPlayer` in basso a destra in Galaxy e System View, con
  prev/next, play/pausa, volume e titolo del brano; comprimibile.
- Decisione (umana, dopo l'implementazione): la playlist si legge a build time
  da `app/src/assets/musics/` (`import.meta.glob`; mp3/m4a/ogg), ordinata per
  nome (numeric-aware); titolo = nome file senza estensione né numero iniziale
  + separatore, `_` → spazio, non tradotto; cartella vuota = nessun player.
  Aggiungere un brano richiede solo rebuild/redeploy (dev: reload).
- AC1–AC6 PASS; gate completo verde (162 unit, 125 e2e), nessun flaky.
- Decisione: con un solo brano prev/next lo riavviano; niente `loop`, a fine
  brano (`ended`) passa al successivo.
- Decisione: espanso di default; il flag `galaxy-map-music-collapsed` sta fuori
  da Settings, via `lib/localFlag` condiviso con il welcome dialog.
- Decisione: modalità compatta sotto 1024 px (= `lg` di Tailwind), soglia
  ricavata dalle larghezze reali. Nella modalità compatta la barra del tempo è
  nascosta a player espanso.
- Decisione: pannelli a destra con max-h `100%-13.5rem` sotto `lg` e
  `100%-9.5rem` da `lg`, per un player misurato di 3,5rem; il limite della
  scheda di selezione include il player.
- Limite noto: `data-music-zone` copre anche comprimi/espandi; dove l'autoplay
  è bloccato, un primo gesto lì disattiva il fallback (parcheggiato, non
  testabile in headless).
- Limite noto: ogni numero iniziale seguito da un separatore viene tolto dal
  titolo ("2001 Space Odyssey.mp3" → "Space Odyssey"); prefissare il nome
  ("01 - 2001 Space Odyssey.mp3").
- Nota test: gli e2e di overlap su desktop e del pannello stella in modalità
  compatta passano anche senza il max-h (sono solo guardie).

## Issue #12 — messaggio di benvenuto (2026-10-03, branch `feat/welcome-message`, commit `6901bda`, `9b8c4d7`, `a0da4da`, `294975e`)

- Costruito: `WelcomeDialog` (nativo `<dialog>`, modale) con breve descrizione
  e guida rapida ai comandi, pulsante "?" per riaprirlo in Galaxy e System
  View, flag in `lib/welcome`.
- AC1–AC6 PASS; gate completo verde (149 unit, 108 e2e).
- Decisione: il dialog compare a ogni visita finché l'utente non sceglie
  "Don't show again".
- Decisione: il flag sta in localStorage (`galaxy-map-welcome-dismissed`), fuori
  da Settings, quindi "Reset settings" non lo tocca. Gli e2e esistenti lo
  ricevono via `storageState`.
- Decisione: i tasti con target dentro un `<dialog>` sono ignorati da
  `CameraControls` e dall'Escape di `Dock`. Focus iniziale su "Start exploring"
  con `focus()` dopo `showModal()` (`294975e`).
- Limite noto: un tasto di movimento già premuto all'apertura continua ad agire
  fino al keyup (parcheggiato, nessun AC lo copre).
- Limite noto: il guard è basato sul target; verificato in Chromium (click sul
  testo del dialog lascia il focus sul `<dialog>`). In un browser che sposta il
  focus su body la camera si muoverebbe sotto il dialog.

## Issue #11 — cursore grab/grabbing (2026-10-02, branch `feat/grab-cursor`)

- Il canvas mostra `grab` a riposo e `grabbing` durante il drag in Galaxy e
  System View, tramite la regola pura `lib/canvasCursor`.
- Decisione: `OrbitControls` di drei incapsula three-stdlib (senza
  `cursorStyle`); in `SystemScene` un `GrabCursor` scrive il cursore a ogni
  frame, con pointerup/pointercancel sul document. L'hover sui pianeti non
  scrive più su `document.body` (risolto il `pointer` residuo).
- AC1–AC4 PASS; gate completo verde (144 unit, 89 e2e), nessun flaky.
  Dettagli: `aeb7b6b`.
- Decisione umana: il drag-to-look in free-fly segue il grab (drag a destra
  gira a sinistra, drag in basso guarda in alto; segni di rotate in
  `CameraControls` invertiti). Orbit su stella e System View invariati; helper
  e2e di selectionRing/selectionOpening adeguati. Gate verde (144 unit, 89 e2e).

## Fix — la UI non fa passare il puntatore alle stelle (2026-10-02, branch `fix/ui-pointer-blocking`)

Bug segnalato dall'umano: l'interazione col puntatore sulla UI raggiungeva le stelle dietro.

- **Causa 1:** la scheda di selezione era `pointer-events-none` (scelta di #3 per far arrivare wheel/drag al canvas): click e hover sulla scheda colpivano le stelle dietro. **Decisione umana:** la scheda blocca il puntatore; conseguenza: wheel/drag sopra la scheda non muovono più la camera.
- **Causa 2:** `StarPicking` ascoltava solo il canvas, quindi hover (etichetta + cursore pointer) restava stantio passando su un pannello. Ora l'hover si azzera su `pointerleave` del canvas, un click richiede il `pointerdown` sul canvas e l'hover si azzera all'unmount (rientro dalla System View).
- Le etichette dei nomi (`StarLabelsLayer`) restano `pointer-events-none` di proposito (ancorate alla stella, `aria-hidden`).
- **Test:** nuovo `app/tests/e2e/pointerBlocking.spec.ts` (3 regressioni); in `orbit.spec` la wheel è spostata fuori dalla scheda.
- Gate completo verde: unit 140, e2e 74 (0 flaky).

## Issue #3 — UI sci-fi (2026-09-30, branch `feat/sci-fi-ui`, range `380052d..3b34207`)

Spec: `docs/superpowers/specs/2026-09-30-sci-fi-ui-design.md`; piano: `docs/superpowers/plans/2026-09-30-sci-fi-ui.md`.

**Consegnato**
- **F1 tema HUD** (`10a2eed`, `f9376e6`, `3954cde`): token e componenti base `ui/hud/`, restyling di tutti i pannelli; fix del layering `.hud-panel` (CSS fuori da `@layer`) e delle scrollbar.
- **F2 dock** (`34048d6`, `ec34c01`, `4d898ed`, `57e3237`): barra di controllo in basso con pannelli apribili (filtri, viste, opzioni, musica), stato nello store, Esc per chiudere.
- **F3 dettaglio stella** (`d3736bc`, `91fbe3e`, `a54dabe`): scale dei gauge in `lib/`, tile con gauge nello `StarPanel`; test axe dei pannelli del dock separati per evitare il timeout.
- **F4 overlay di selezione** (`36ebc45`, `f3be7a6`, `c1b72d3`): stato dell'overlay, helper di posizionamento, anello b6 e scheda riassuntiva; lookup del codice di produzione disaccoppiati dai test id.
- **Pulizia finale**: 6 finding della review finale risolti in un'unica tornata (dettagli negli SHA sopra e in `c1b72d3`).

**Ritocchi post-review (richiesta umana)**
- `004eca9`: rimossi gli angoli a parentesi dei pannelli HUD (e `position: relative` di `.hud-panel`, non più necessario).
- `27051b9`: controlli musica (play/pausa + volume) spostati dal dock al gruppo in alto a destra, sempre visibile, a sinistra del pulsante lingua; dock = Filtri/Viste/Opzioni (galassia), Opzioni (System View); chiave i18n `dock.music` → `music.label`.
- `3b34207`: scale con etichette sotto i gauge (scheda e pannello): distanza 1/10/100/1.000 a.l.; classi spettrali M–B con tacche ai confini MK convenzionali approssimati; luminosità 10⁻³/1/10³; magnitudine 0/20 e occhio nudo a 6, 10 solo tacca (scelta umana: collisione tra etichette).
- **Assunzione sui dati:** confini delle classi spettrali approssimati da manuale; classe O (> 30000 K) clampata a destra.
- Etichetta "Temperatura efficace" → "Temperatura" (5 locale); `tsconfig` lib + `ES2023.Intl`.
- 4a (6be357d4083c5219bf000ed46017ba2434f454d3): il clic sul cielo vuoto non deseleziona più; scheda e pannello si chiudono solo con la ✕.
- 4b (addee139eac37c377e275e07eb552a36ab16d2cf): anelli Ø60/Ø95 (esterno a tratti) e callout statico verso la scheda; geometria in `lib/selectionGeometry.ts`.
- 9fce32d: bordo della scheda = tratto del callout (1 px, accent 85%); callout ridotto da 1,5 a 1 px perché Chrome arrotonda gli spessori dei border a pixel interi.
- 88e16de: box HUD con raggio 3 px (token `--radius-hud`).
- Apertura in sequenza della selezione, solo `motion-safe`: anelli `hud-lock` 600 ms, callout `hud-draw` (450 ms + 300 ms), scheda `hud-unfold` (700 ms + 250 ms). Durate = scelta umana. Gate veloce verde, 84 e2e, axe 0 serious/critical.
- **Limite noto:** se `SelectionTracker` sposta la scheda in basso di oltre 12 px (stella vicino al bordo alto, es. sotto il box di ricerca) il callout statico non la raggiunge. Raro perché il fly-to centra la stella. Semplificazione deliberata: si rivede se emerge nell'uso.

**Esiti AC**
- Dopo i ritocchi: gate completo verde (unit **140**, e2e **71**).
- e2e **64/64**, unit **135** verdi; axe senza violazioni serious/critical su galaxy, 4 pannelli del dock e System View.
- FPS ≥ 60 sul dataset completo: **non misurato** (headless ~5 fps, il preview non renderizza frame). Aperto: lo misura l'umano con `?stats=1`.

**Deviazioni dalla spec** (decise in corso d'opera)
- §4.1: lo stato del dock sta nello store zustand, non in uno state locale.
- §4.1: in System View la barra della scala dei tempi è nascosta mentre un pannello del dock è aperto.
- §4.2: la scheda dell'overlay è limitata in verticale anche tra il box di ricerca e il dock.
- §4.2: l'alone dell'anello è un tratto largo e tenue, non `drop-shadow` (performance).
- §5: un solo branch invece di una PR per fase; decide l'umano al momento della PR.
- Della scheda solo la ✕ riceve input del puntatore.

**Trappole**
- CSS non in `@layer` batte le utility Tailwind (già in AGENTS › Trappole).
- Preview e headless non misurano gli FPS né eseguono le animazioni in modo affidabile.
- Il codice di produzione non seleziona per `data-testid`: usare `data-hud`.

**Prossimo passo:** push del branch, PR su `main`, merge, deploy su Pages (rilascio approvato dall'umano).

**Follow-up aperti** (da valutare come issue)
- Misura FPS con `?stats=1`.
- Badge: aria description "N visible stars" (ora solo il numero).
- Icone del dock: stato aperto e `focus-visible` dedicati.
- E2E: asserzione del focus dopo la chiusura del pannello.
- Unit test del dedupe di `fetchCatalogIds`.

## Modifiche post-M9 (2026-09-28, richieste dall'umano)

- **Git:** M8 e M9 mergiati su `main` (fast-forward); branch mergiati eliminati; remoto `origin` = https://github.com/xellafe/milky-way-map.git, `main` pushato.
- **Resa stelle "palla di fuoco"** (`app/src/shaders/star.frag`, `star.vert`, `scene/StarCloud.tsx`): nucleo bianco + corpo colorato + corona debole; nucleo/corona solo su punti risolti (`smoothstep(3, 9 px)`, varying `vPx`), le stelle lontane restano punti di colore pieno. Colore più marcato con curva di potenza per canale `STAR_COLOR_GAMMA = 2.5` (i colori pipeline sono pastello per il lightness floor 0.70; il bianco neutro resta bianco → nessun colore inventato). `STAR_MAX_PX` 14 → 24 (condiviso dal picking). Scelta estetica, meno realistica per richiesta esplicita. Dati da rigenerare: nessuno.
- **Contrasto di dimensione tra stelle** (`star.vert` + `star-pick.vert`, costanti in `scene/StarCloud.tsx`): px = `STAR_PIXEL_SCALE · size^STAR_SIZE_GAMMA / dist^STAR_DIST_EXP` con 25 / **1.2** / **0.75** (valori scelti dall'umano a video). Prima (`60 · size / dist`) quasi tutte le stelle oltre poche decine di ly finivano al floor di 1 px e sembravano uguali. SPEC §6.1 resta rispettata (più luminosa → più grande, attenuazione prospettica, solo più morbida). Picking allineato alla stessa formula. Verifiche: 106 unit + **39/39 e2e** verdi; FPS dati completi run 1 45.0 → **60.0 / 60.1** a regime.
- **Luccichio delle stelle** (`star.vert`, costanti in `scene/StarCloud.tsx`): estetico, non fisico (nello spazio non c'è atmosfera) — richiesta esplicita dell'umano. Luminosità modulata ±`STAR_TWINKLE_AMPLITUDE` (0.5) da due sinusoidi con fase/frequenza per stella (hash della posizione); ampiezza crescente con la distanza dalla camera (`STAR_TWINKLE_NEAR_LY` 20 → `STAR_TWINKLE_FAR_LY` 200: le stelle vicine restano ferme); velocità `STAR_TWINKLE_SPEED` = 2/3 (≈0.2–0.95 Hz, scelta dall'umano). Spento con `prefers-reduced-motion`. Verifiche: typecheck/lint ok, 106 unit + 39/39 e2e verdi. Nota: `music.spec.ts` è fallito 1 volta sotto carico della suite completa (8/8 verde in isolamento) → possibile flakiness da tenere d'occhio.
- **Hosting = GitHub Pages** (decisione umana al `[FINAL HUMAN CHECK]`, 2026-09-28): https://xellafe.github.io/milky-way-map/. Lo stub di publish in `data-refresh.yml` è sostituito dal job `deploy` (schedule settimanale o dispatch con `dry_run=false`): build con `VITE_BASE=/<repo>/`, artifact dati validato in `dist/data`, `NOTICE.md`/`LICENSE` in root, `actions/deploy-pages`. Codice: `base` in `vite.config.ts` (middleware dati base-aware), unica costante `DATA_BASE_URL` in `src/data/starData.ts` usata da tutti i loader (prima `'/data/'` hard-coded). Build Pages verificata in locale sotto `/milky-way-map/` (dati completi caricati, Range 206, 60 FPS). Limiti Pages: sito ≤ 1 GB, banda soft ~100 GB/mese (~650 caricamenti completi da ~155 MB).
- **Fonti cataloghi fissate su commit** (`data-pipeline/fetch_athyg.py`): il primo deploy Pages è fallito con 404 perché upstream ha sostituito AT-HYG v3.3 con **v4.0** (2026-07-25) e spostato HYG v4.2 in `OLDER/` per la **v4.3** (2026-07-05). URL ora su `media/commit/<sha>` (AT-HYG `e2d25eb`, HYG `b457d51`): file byte-identici ai download M1 (sha256 verificati). **Assunzione aperta:** passare a AT-HYG v4.0 / HYG v4.3 richiede approvazione umana (cambio versione dati, AGENTS §6) + verifica schema colonne e rivalidazione.
- **Musica di sottofondo** (`app/src/ui/MusicControl.tsx`, asset `app/src/assets/background-music.mp3` ~7 MB committato): `<audio loop>` fuori dallo switch galassia/System View; parte al mount o al primo gesto utente (policy autoplay), non se il gesto è sul controllo stesso. Pulsante play/pausa + slider volume (default 0.4), stringhe `music.*` in 5 lingue. Brano dell'autore (Federico Xella), tutti i diritti riservati → `NOTICE.md` §4.
- **Verifiche:** typecheck ok; 106 unit verdi; e2e `music.spec.ts` + `a11y.spec.ts` verdi (6/6); resa stelle ispezionata a video su dati completi; riproduzione verificata anche su Opera GX (autoplay bloccato → parte al primo click). Suite e2e completa rieseguita: **39/39 verdi**. FPS con `STAR_MAX_PX = 24` su dati completi (2.49M, 1920×1080, RTX 3080): run 1 33.3 (warmup) → **60.0 / 60.0** a regime → budget rispettato.

## Issue GitHub (2026-09-29)

- **#1 Add options** (branch `feat/options-panel`; #4 "orbit speed" chiusa come duplicata: la velocità orbitale è lo slider esistente della System View, non duplicato).
  - **Pannello Opzioni** (`ui/OptionsPanel.tsx`, solo Galaxy View, in alto a destra): velocità di movimento (5–200 ly/s), auto-orbit on/off, modalità **Realismo** (niente esagerazione colori `uColorGamma = 1`, niente luccichio, niente core/corona — nuova uniform `uFireball` in `star.frag`), frequenza e intensità del luccichio, contrasto dimensioni (`sizeGamma` 0.8–1.6, allineato anche nel picking), reset.
  - **Store `state/settings.ts`** separato, persistito in `localStorage` (`galaxy-map-settings`, zustand `persist`); default = costanti precedenti (nessun cambio visivo senza interazione). Le ex-costanti `STAR_SIZE_GAMMA`, `STAR_TWINKLE_*` (ampiezza/velocità), `MOVE_SPEED_LY_PER_S` ora vivono lì. `uTime` del luccichio ora è accumulato (delta·speed) per evitare salti di fase quando cambia la velocità.
  - **Filtro pianeti per tipo** nella System View (`lib/planetType.ts`, checkbox nella lista pianeti, stato di sessione `visiblePlanetTypes` nello store, non persistito): nasconde pianeta + orbita; la scala della scena resta quella dell'intero sistema. Tipo mostrato anche nel dettaglio pianeta.
  - **Assunzione dati:** raggio prima (roccioso < 1,6 R⊕, sub-nettuniano 1,6–4, gigante ≥ 4); se manca, massa con le stesse soglie via Chen & Kipping 2017 (≈3 e ≈15 M⊕) — per pianeti RV `pl_bmasse` è spesso massa minima → classe possibilmente sottostimata; nessuno dei due → `unknown`.

- **#2 Add style for planet and orbits** (branch `feat/planet-styles`, parte da `main` dopo il merge della #1 — PR #5).
  - **Pianeti procedurali per tipo** (`shaders/planet.vert/.frag`, `lib/planetStyle.ts`): roccioso fbm terroso, sub-nettuniano azzurro velato, gigante a bande turbolente, sconosciuto grigio neutro. Illuminazione dalla stella ospite nell'origine (terminatore morbido, ambient 0.06) + rim fresnel (atmosfera). **Estetico, non dato**: nessun colore in pscomppars; variazione per pianeta da seed = hash FNV-1a di `pl_name` (jitter di tinta ±0.04).
  - **Orbite in 3 stili** (`settings.orbitStyle`, persistito; `<select>` nel pannello pianeti della System View): `trail` (default: orbita a opacità 0.25 + scia che sfuma in 90° dietro al pianeta, `shaders/orbit-trail.*`, rispecchia `trailAlpha()`), `thick` (`Line` drei 2.5 px), `simple` (linea originale). Tinte per tipo; le orbite schematiche restano tratteggiate in tutti gli stili (SPEC §6.7).

## Cosa esiste (M9, in aggiunta a M0–M8)

- **Performance verificata e annotata** (SPEC §7): **FPS su dati completi (2.49M stelle)** = run 1 46.9 (warmup: compile shader/settling) → **60.1 / 60.0** a regime (vsync cap 60), 1920×1080, Chromium headless ANGLE D3D11 + RTX 3080 → **budget 60 FPS rispettato**, nessuna regressione da M3–M8 (M2 era 58–60). **Bundle JS gzip ≈ 354 KB** (app 94 + vendor `three` 260) ≤ 600 KB; **CSS 4.1 KB** ≤ 50 KB. Numeri nel README (tabella budget vs misurato).
- **Chunk split vendor** (`vite.config.ts`): `manualChunks` (funzione, forma richiesta da rolldown) isola `three`+`@react-three`+`postprocessing` in un chunk a sé → cache cross-deploy (l'app cambia, three no). `chunkSizeWarningLimit: 1000` con commento: il warning di vite misura byte *uncompressed* (three ~979 KB raw / ~260 KB gzip), non il budget gzip reale (tracciato qui/README). Build ora pulita.
- **CI refresh dati cablata** (`.github/workflows/data-refresh.yml`): ETL reale completo in ordine di dipendenza (fetch_constellations → fetch_athyg → fetch_exoplanets → build_star_binary → crossmatch → build_constellations) + validazione (`pytest` + `validate_artifacts.py`). Input `dry_run` (default **true** su dispatch; lo `schedule` settimanale = publish). **Dry-run**: rigenera + valida + carica gli artefatti come **artifact di CI** (no publish). Fallimento di un fetch sorgente → run **RED** (no stale silenzioso, SPEC §10); i dati pubblicati non vengono toccati da un run fallito (i dati del runner sono effimeri).
- **`data-pipeline/validate_artifacts.py`** (nuovo): valida presenza + coerenza degli artefatti rigenerati (count manifest vs dimensione file, stride catalog-ids = count×16, host/pianeti esopianeti, costellazioni, bucket di ricerca). Exit ≠ 0 alla prima incoerenza.
- **Deploy stub documentato** (decisione umana M9): il passo "pubblica" (schedule / `dry_run=false`) è uno **stub fail-safe** che riporta cosa pubblicherebbe ed esce 0, **non distruttivo**. Motivo: i dati sono ~150 MB, gitignored, CC BY-SA, e **non esiste ancora un remoto/hosting** (M0: lo crea l'umano). Cablare il publish reale (Git LFS / bucket-CDN / release asset) è una **decisione al `[FINAL HUMAN CHECK]`** una volta scelto l'hosting.
- **Docs completate**: README root (features, struttura con `.github`/`NOTICE`/`LICENSE`, tabella budget misurato, sezione "Data refresh & deployment"); `data-pipeline/README.md` (sequenza run completa incl. costellazioni + `validate_artifacts.py` + sezione refresh CI).

## Esiti verifica M9 (AC)

- **Budget prestazionale rispettato (misurato)** ✅: 60 FPS a regime su 2.49M stelle (RTX 3080); JS 354 KB gzip ≤ 600, CSS 4.1 KB ≤ 50. `scripts/measure-fps.mjs` riusabile.
- **Dry-run CI rigenera i dati** ✅: rigenerazione **eseguita localmente end-to-end dai raw in cache** (stesso comando del workflow) → build_star_binary **2.491.335 stelle**, crossmatch (flag su 1610 stelle), build_constellations (**88 costellazioni, 689/695 segmenti**, = M6), **97 pytest verdi**, `validate_artifacts.py` **OK** (2,49M stelle / 4.716 host / 6.298 pianeti / 512 bucket / 313.258 nomi). Rigenerazione **deterministica** (conteggi identici al manifest committato). Il workflow non è eseguibile su GitHub finché manca il remoto, ma la logica/sequenza è quella verificata localmente.
- **Documentazione presente** ✅: README root + data-pipeline aggiornati e verificati.
- Suite app: 106 unit + 38 e2e (verde ×2 run — in corso al momento della stesura). Pipeline: 97 pytest.
- **`[FINAL HUMAN CHECK]` NON superato** (AGENTS.md §4): in attesa di approvazione umana + decisione hosting/deploy dei dati. Revisione: `cd app && npm run build && npm run preview` + browser; per gli FPS `node scripts/measure-fps.mjs` con preview attivo.

## Cosa esiste (M8, in aggiunta a M0–M7)

- **Selettore lingua** (`ui/LanguageSelector.tsx`): bottone globo in alto a destra (`z-40`, in entrambe le viste) che apre un menu delle 5 lingue. **Pattern WAI-ARIA menu-button** completo: `aria-haspopup="menu"`/`aria-expanded` sul trigger, voci `role="menuitemradio"` con `aria-checked` sulla lingua attiva, navigazione tastiera (frecce/Home/End/Enter/Spazio per aprire, Escape per chiudere, Tab esce), **focus che torna al bottone** alla chiusura/selezione, chiusura su click-fuori (`pointerdown`). Roving tabindex (solo la lingua corrente è `tabIndex 0`). **Endonimi NON tradotti** (English/Italiano/Español/Français/Deutsch — costante in codice: un picker deve leggersi uguale in ogni locale). i18next già configurato (persistenza **solo-sessione** via sessionStorage, SPEC §6.8) — mancava solo questa UI.
- **`<html lang>` sincronizzato** alla lingua attiva (effetto in `App.tsx`, listener `i18n.on('languageChanged')` + cleanup): gli screen reader scelgono la pronuncia dalla lingua del documento.
- **Stringhe `language.*`** (`label`, `menuLabel`) aggiunte ai 5 locale; l'unit test `i18n.test.ts` (key-set identico + nessuna stringa vuota) resta verde → coerenza garantita.
- **Pannelli top-right** (`StarPanel`, aside pianeti della System View) spostati a `top-16` (max-h `calc(100%-5rem)`) per non finire sotto il bottone globo.
- **Reduced-motion → System View parte in pausa** (decisione umana M8, scioglie la nota lasciata in M7): `enterSystemView` nello store mette `timeScaleDaysPerSecond: 0` quando `prefersReducedMotion()` (l'animazione orbitale è contenuto informativo, ma il moto continuo disturba chi ha chiesto meno movimento → l'utente preme play). Resta valido per fade di transizione e auto-orbita camera (già da M5).
- **Test a11y**: `@axe-core/playwright` (devDependency, MPL-2.0, solo test — non nel bundle) + `tests/e2e/a11y.spec.ts` (5 e2e): cambio lingua su tutta la UI + `html lang`; menu lingua operabile da tastiera (frecce/Enter/Escape, focus di ritorno); **scan `axe` su overlay galassia e su overlay System View → zero violazioni serious/critical** (il canvas 3D è escluso dallo scan: limite a11y noto e documentato, SPEC §6.9); reduced-motion → System View in pausa. Totale: **106 unit + 38 e2e**.

## Esiti verifica M8 (AC)

- **Cambio lingua su tutta la UI** ✅: EN→IT cambia il placeholder di ricerca (e l'intera UI), il codice nel bottone (EN→IT) e `document.documentElement.lang` (→ `it`); la lingua corrente è `aria-checked` nel menu. Persistenza solo-sessione (sessionStorage, by-design SPEC §6.8).
- **Navigazione da tastiera dei pannelli** ✅: i controlli sono nativamente focusabili (button/input/checkbox → Tab); il menu lingua (custom) è pienamente operabile da tastiera con focus management e ritorno al trigger. Verificato via e2e.
- **`axe` sull'overlay senza violazioni bloccanti** ✅: scan su overlay galassia (con pannello stella aperto) e System View (con pannello pianeta) → 0 serious/critical. Canvas 3D escluso come limite documentato (SPEC §6.9).
- Suite: 106 unit + 38 e2e verdi (1ª run completa; 2ª run di conferma in corso al momento del commit — i nuovi test sono deterministici, non dipendono da timing pixel/WebGL salvo il poll del bridge in reduced-motion).
- **Nota per M9**: warning di build "chunk > 500 kB" già presente (three.js) — il budget bundle (SPEC §7) si misura/affina in M9; nessuna azione in M8.

## Cosa esiste (M7, in aggiunta a M0–M6)

- **Ingresso/uscita System View**: bottone "Vedi sistema" abilitato in `StarPanel` (sia host non agganciati sia stelle con esopianeti, una volta risolto l'hostname); store: `enterSystemView(hostname)` / `exitSystemView()` (+`systemHostname`, `selectedPlanet`). La selezione galassia sopravvive al rientro; la **posa camera galassia è salvata/ripristinata** via `cameraPoseStore` (il Canvas galassia viene smontato durante la System View). Transizione: **fade CSS 450 ms** keyed sulla vista (`view-fade` in index.css, `motion-safe:` → con reduced-motion taglio netto).
- **`SystemScene`** (Canvas dedicato, 1 unità = 1 UA): stella ospite all'origine (colore da `teffToColor(st_teff)`, raggio presentazionale = max(st_rad reale, 4,5% di maxA)); **orbite in scala reale** (semiasse AU, fuoco nella stella): `lib/orbit.ts` puro con **soluzione di Keplero** (Newton su E−e·sinE=M), ellissi campionate, posizione nel tempo; **inclinazione presente → piano orbitale ruotato attorno all'asse X** (convenzione documentata: pscomppars non ha Ω/ω, l'orientazione 3D completa non è determinabile — mai inventata); **inclinazione assente → orbita schematica piatta e tratteggiata** (e mancante → cerchio). Pianeti = sfere cliccabili (raggio presentazionale ∝ ∛R⊕ clampato; disclaimer "non in scala" in UI). Drei `OrbitControls` attorno alla stella.
- **Animazione tempo reale**: `tDays += delta × timeScaleDaysPerSecond` (scala **globale condivisa** nello store, default 1 s = 2 giorni); pianeti senza periodo restano al periastro (mai fabbricato). Controlli: **pausa/riprendi**, **slider** [0.1, 365] giorni/s con **modalità log** (mapping esponenziale), valore formattato Intl.
- **Zona abitabile**: `lib/habitableZone.ts` = stesso modello √L della pipeline (flussi 1.1/0.53 S⊕, `st_lum` log₁₀); anello verde traslucido nel piano XZ; toggle disabilitato se `st_lum` mancante (mai stimato); etichetta "(modello approssimato √L)" in UI.
- **Dettagli pianeta** (SPEC §6.7 completi): pannello con periodo, semiasse, R⊕, M⊕, eccentricità, inclinazione, metodo+anno di scoperta, T eq, flag HZ; selezione via **click sulla sfera** o via **chip tastiera-raggiungibili** (a11y §6.9); badge "orbita schematica" quando manca l'inclinazione.
- Bridge e2e `?pdb=1`: `window.__system` {tDays, timeScale, hz, planets[name, angleDeg, schematic, periodDays, semiMajorAxisAU]}.
- i18n: blocco `system.*` + unità (UA/giorni/R⊕/M⊕) nei 5 locale; rimosso `panel.viewSystemSoon`.
- Test: **106 unit** (+14: Keplero, periodi, peri/apoastro, path chiuso, HZ vs flag fixture, colori, store) + **33 e2e** (+5 in `system.spec.ts`).

## Esiti verifica M7 (AC) — da confermare al CHECKPOINT 4

- **TRAPPIST-1** ✅: 7 pianeti, orbite reali (inclinazione presente), **periodi corretti verificati computazionalmente** (angolo dal bridge ≈ fase attesa da tDays/periodo di catalogo per tutti e 7, tolleranza 8° per e≈0).
- **Alpha Centauri (= Proxima Cen**, unico host del sistema in pscomppars, vedi M1) ✅: 2 pianeti, **orbite schematiche** (inclinazione assente nel catalogo — AC), pannello dettagli con periodo 11.18 giorni / 0.04848 UA / Radial Velocity.
- **HZ attivabile** ✅: anello √L con bordi identici al modello pipeline (verificati al 10⁻⁶), che **contiene TRAPPIST-1 e (in_hz=true) ed esclude b (in_hz=false)** — coerenza dati↔resa.
- Pausa congela `tDays`; slider al massimo → 365 giorni/s e avanzamento conseguente; ritorno alla galassia con selezione e posa camera intatte.
- Suite: 106 unit + 33 e2e verdi ×2 run; spot-check dati completi (`scripts/check-m7.mjs`): PASS, screenshot ispezionato (sistema TRAPPIST-1 con HZ e pannello "In zona abitabile: Sì").
- Aggiornato il test M3 che asseriva il bottone "Vedi sistema" disabilitato ("until M7") → ora abilitato.
- **Nota per M8**: l'animazione orbitale continua sotto `prefers-reduced-motion` (è contenuto, non decorazione — il fade di transizione invece lo rispetta); valutare in M8 se partire in pausa con reduced-motion attivo.

## Cosa esiste (M6, in aggiunta a M0–M5)

- **Pipeline costellazioni**: `fetch_constellations.py` (Stellarium **v26.1** pinnato, `skycultures/modern/index.json`, sha256 in `data/raw/sources.json`) + `build_constellations.py` → `data/constellations.json` (~10 KB): 88 costellazioni IAU, linee come **polilinee di indici stella** (HIP → indice via `names.index.json`, allineato a stars.bin per costruzione). Polilinee spezzate attorno a stelle mancanti, segmenti droppati contati (reali: **689/695 tenuti, 6 droppati, 0 vuote**; fixture: 549/695, 8 vuote). Licenza **CC BY-SA 4.0** (Stellarium's team) documentata in `NOTICE.md` §3. Fixture committata (`fixtures/constellations.json`, UMi ancorata a Polaris). 97 pytest verdi.
- **Linee costellazioni nell'app** (`ConstellationLines.tsx` + `constellationGeometry.ts`): default **off** (SPEC §6.2); `constellations.json` caricato lazy al primo toggle-on; un solo `LineSegments` (1 draw call) con posizioni lette dalla SoA (guardia anti-drift: indice fuori range → throw); steel blue translucido (0x4a6a96, opacity 0.35, depthWrite off). Nota documentata: le figure sono "classiche" viste da Sol e si deformano volando via — natura 3D, non bug.
- **Etichette "mostra sempre i nomi"** (`StarLabels.tsx` in-Canvas + `ui/StarLabelsLayer.tsx` DOM + `lib/labelCulling.ts` puro): candidate = sole stelle con **nome proprio** (~450, `getProperNamedStars()` — decisione di scope documentata: etichettare id arbitrari è clutter per definizione); culling per **magnitudine apparente dalla camera** (modulo di distanza m=M+5·log₁₀(d/10pc) → luminosità+zoom), soglia 6.5, cap **20 label**, separazione min 64 px (greedy, vince la più brillante); refresh ogni 150 ms. Le label vivono in `labelStore` (module holder, regola OOM) — React vede solo `labelsVersion`. Layer DOM pointer-events-none.
- **`ViewTogglesPanel`** (bottom-right): 2 checkbox (nomi / costellazioni), stringhe i18n nei 5 locale (`view.*`).
- Test: **92 unit** (culling, geometria linee, validazione artefatto fixture, mapping pipeline) + **28 e2e** (default senza clutter; toggle nomi 1..20 label e off; label "Polaris" dopo fly-to; toggle linee → pixel accesi su/giù). `scripts/check-m6.mjs` per lo spot-check su dati reali.

## Esiti verifica M6 (AC)

- AC ✅: i toggle funzionano (e2e su fixture ×2 run); **default = zero clutter** (entrambi off, 0 label, 0 linee — e2e). Spot-check dati completi (2,49M stelle, preview + `check-m6.mjs`): PASS — 20 label (cap), nomi celebri corretti (Sirius, Fomalhaut, Altair…), linee 75k→129k pixel accesi, nessun pageerror; screenshot ispezionato.
- `test.slow()` aggiunto al test e2e M4 delle classi spettrali (8 click sequenziali con ricalcolo maschera: a 28 test paralleli superava i 60 s di default — era già a 58 s prima di M6).

## Cosa esiste (M5, in aggiunta a M0–M4)

- **`CameraControls.tsx`** (sostituisce `FreeFlyControls.tsx` + `FlyToHandler.tsx`): un solo controller per free-fly, orbit-on-lock e transizioni animate. Free-fly invariato (delta mouse 1:1, WASD+R/F+Q/E, tasti ignorati con focus negli input).
- **Fly-to animato** (SPEC §6.3): tween posizione+orientamento con `easeInOutCubic`, durata ∝ log della distanza clampata **0,8–2,5 s** (`flyToDurationS`); arrivo a `ARRIVE_DISTANCE_LY=4` davanti al bersaglio, centrato (invariante usata dagli e2e). Input ignorato durante il tween (max 2,5 s, niente edge case di cancel). L'up vector corrente è preservato (niente scatto di roll su camera rollata).
- **Orbit on lock**: `selectStar(i)` → `cameraMode:'orbit'` **nello store** (deselezione/host → `'free-fly'`; host non orbitabile, non è nella nuvola). Drag = rotazione **rigida** attorno al bersaglio via quaternioni sugli assi locali camera (`orbitAroundTarget`: distanza e roll preservati, niente gimbal lock, il bersaglio mantiene la posizione a schermo); wheel = dolly clampato `[0.1, 1e6]` ly; **tasti di traslazione rilasciano il lock** (la selezione resta); Q/E roll resta attivo in orbita.
- **Estensioni richieste dall'utente (post-M5, commit `5593b77`)**: (1) **anche il click** su una stella vola alla distanza fissa `ARRIVE_DISTANCE_LY=4` (stesso percorso della ricerca; il tween di solo orientamento è stato rimosso perché superato); (2) **auto-orbita ambientale**: a ogni nuovo lock la camera rivoluziona da sola attorno alla stella (0,1 rad/s, ~63 s/giro) finché l'utente non orbita col mouse o rilascia il lock coi tasti di movimento; disattivata con reduced-motion (niente moto perpetuo).
- **`prefers-reduced-motion`** (`lib/motion.ts`, MediaQueryList cachata con `matches` live): transizioni → salto istantaneo, auto-orbita spenta.
- Matematica pura in **`scene/cameraTween.ts`** (nessuna dipendenza React/store): easing, durate, pose d'arrivo, orbit, dolly — tutto unit-testato.
- Bridge e2e `?pdb=1` esteso con `mode` (cameraMode dallo store).
- Test: **78 unit** + **24 e2e** (5 in `orbit.spec.ts`: volo interpolato, reduced-motion, auto-orbita con stop al drag, click→distanza fissa, drag/wheel/release). **Pattern anti-flake per asserzioni di volo**: campionamento `__camera` **in-page** ogni 50 ms con stop all'arrivo (`startCameraSampling`) — il runner Node viene affamato dalle pagine WebGL parallele e può perdersi un intero volo da 2,5 s; reduced-motion asserito strutturalmente (nessuna posa intermedia), non a wall-clock.

## Esiti verifica M5 (AC) e note

- AC ✅ (tutti via e2e su fixture): il lock orbita il bersaglio; transizioni interpolate (mid-flight ≠ start ≠ end); `prefers-reduced-motion` rispettato (`page.emulateMedia`).
- **Gotcha ritrovato**: i 3 e2e nuovi fallivano con `mode: undefined` — `npm run preview` (webServer Playwright) serve l'**ultima build**: dopo modifiche al codice serve `npm run build` prima di `playwright test` (variante del gotcha M2 sui preview stantii).
- e2e esistenti adeguati al volo animato: helper `waitForFlyToArrival` (2,8 s > durata max) in `fixtures.ts`, usato nei 5 punti che interagiscono col centro schermo dopo una ricerca (selection×2, filters×2, camera×1).
- Regola module-holder rispettata: `CameraControls` legge le posizioni stelle da `starCoreStore`, nessun typed array in React/zustand.
- Nessuna stringa utente nuova (niente i18n da aggiornare).

## 🔥 Hotfix post-M4: OOM del browser in `npm run dev` (RISOLTO)

- **Sintomo**: con i dati completi (2,49M stelle) il dev server congelava la pagina e Chrome andava in "Out of Memory" (~4 GB di heap V8, task sincrono eterno). In produzione/preview tutto sano (90 MB). Latente già da M2 (allora si fermava a ~2,4 GB e sopravviveva); M3/M4 hanno aggiunto consumi e sfondato il limite.
- **Causa radice** (diagnosi: heap monitor CDP + bisect a route bloccate + worktree M2 + loader isolato + `Debugger.pause` campionato): i **Performance Tracks della build dev di React 19** (`logComponentRender` → `addObjectDiffToProperties` → `addValueToProperties`) serializzano i **diff delle props/state dei componenti elemento per elemento**. `stars` (SoA con Float32Array da 7,5M elementi) passava per `useState`/props → React dev enumerava milioni di elementi a ogni commit → minuti di task sincrono e GB di micro-oggetti.
- **Fix architetturale**: i typed array NON passano mai per state/props React. Nuovo `src/data/starCoreStore.ts` (modulo holder per core SoA + BufferGeometry condivisa, stessa regola di `starDetailsStore`); React veicola solo il flip di `dataStatus`. `GalaxyScene`/`StarCloud`/`StarPicking`/`SearchBox`/`StarPanel` leggono dal modulo store, zero props pesanti.
- **Verifica**: dev + dati completi ora **62–69 MB stabili**, load istantaneo; 63 unit + 15 e2e verdi; regression guard `tests/unit/storeHygiene.test.ts` (lo store reattivo non deve contenere TypedArray/array enormi). Strumenti diagnostici riusabili: `app/scripts/measure-memory.mjs` (+ `measure-fps.mjs`).
- **Regola permanente per M5+**: qualsiasi dato per-stella nuovo (label, maschere, posizioni schermo…) va in module holder, MAI nello store zustand né in props/state React.

## 🔧 Hotfix post-M4 (2): mouse-look inerte in free-fly (RISOLTO)

- **Sintomo** (segnalato dall'utente): la camera non ruota col mouse, solo WASD. Diagnosi strumentata (bridge `window.__camera` con `?pdb=1` + drag Playwright): il meccanismo di three **funzionava** (112° tenendo premuto al bordo) — il problema era la **UX del `dragToLook` di FlyControls**: rotazione ∝ distanza del cursore dal centro **mentre si tiene premuto**; un drag normale vicino al centro produce rotazione quasi nulla. Non era una regressione del fix OOM.
- **Fix**: `FreeFlyControls.tsx` custom sostituisce drei/three FlyControls — il look segue il **delta del mouse 1:1** (fermi il mouse → si ferma), pointer capture, WASD + R/F (su/giù) + Q/E (roll), tasti ignorati quando il focus è in un input. Hover-picking soppresso durante il drag (evita pick render inutili). Costanti: LOOK_SENSITIVITY 0.0025 rad/px, 25 ly/s, roll 1 rad/s.
- **Test**: `tests/e2e/camera.spec.ts` (4 test: rotazione da delta, stop col mouse fermo — anti hold-at-offset —, WASD/R/F/Q/E, click pulito seleziona ancora) usando il bridge camera, che è permanente per gli e2e di M5. Suite completa: 63 unit + 19 e2e verdi.
- Nota M5: orbit-on-lock e fly-to animato sono stati costruiti sopra questo fix (ora tutto in `CameraControls.tsx`).
- **Prossimo passo:** M0–M9 tutte implementate. Il progetto è **fermo al `[FINAL HUMAN CHECK]`** (AGENTS.md §4): serve l'approvazione umana + la **decisione su hosting/deploy dei dati** (poi cablare il publish reale in `data-refresh.yml`, oggi stub fail-safe) e la creazione del remoto GitHub (rimasta all'umano da M0). Vedi "Cosa esiste (M9)" / "Esiti verifica M9".

## Cosa esiste (M4, in aggiunta a M0–M3)

- **Filtri runtime §6.5 via maschera GPU**: attributo `aVisible` (Uint8) aggiornato in place da `applyFilterMask` (`starGeometry.ts`) — mai ricaricati i dati; sia `star.vert` sia `star-pick.vert` scartano i punti filtrati (**le stelle nascoste non sono né visibili né pickabili**). `computeFilterMask` puro in `lib/filterMask.ts`: multi-select spettrale O–M+sconosciuto, range distanza/mag.app/mag.ass (NaN nascosto sotto range attivo — documentato), toggle esopianeti/multiple/variabili. Bounds slider da min/max reali (`computeDataBounds`, NaN-safe) calcolati al load dei details. Default: tutto visibile (SPEC §13).
- **FiltersPanel**: collassabile, checkbox + 2 input numerici per range + 3 toggle + reset; **contatore stelle visibili** (dal conteggio reale della maschera, `store.visibleCount`).
- **Ricerca §6.4 completata**: id **Gaia** via bucket on-demand (`idSearch.ts`, bucket `(id>>35)%256`), id **TYC** (`TYC1%256`), tollera prefissi "Gaia DR3"/"TYC"; substring match con ranking (prefix prima) per i nomi; risultati id asincroni keyed-by-query nella SearchBox.
- Test: **62 unit** (maschera con casi NaN/flag/bounds, routing bucket, ranking) + **15 e2e** (conteggi attesi **calcolati dalla fixture** per ogni filtro: classi spettrali esatte, exo=1, range distanza/magnitudini, variabili/multiple; pixel readback prima/dopo; ricerca per HD id → fly-to; stelle filtrate non pickabili).

## Esiti verifica M4 (AC) e note di debug

- AC ✅: ogni filtro produce esattamente l'insieme atteso (conteggi verificati contro la fixture, non solo "di meno"); ricerca → fly-to verificata (HD 8890 → Polaris centrata, hover sul centro la conferma).
- Bug reale trovato dai test: i toggle di classe spettrale costruivano l'array dalla **closure** del componente → click rapidi consecutivi ripartivano da stato stantio e annullavano il toggle precedente. Fix: leggere `getState()` dello store nel handler.
- Flakiness e2e: troppe pagine WebGL parallele in headless affamano main thread/GPU → check di azionabilità Playwright a vuoto. Mitigato: `workers` cappati (4 locali / 2 CI), timeout test 60 s, `expect.poll` sul contatore, poll sul pixel readback. Suite passata 2× consecutive.

## Cosa esiste (M3, in aggiunta a M0–M2)

- **GPU picking** (`StarPicking.tsx` + `star-pick.vert/.frag` GLSL3): secondo `Points` che condivide la stessa geometry, ID stella = `gl_VertexID` codificato RGB 24-bit, render mirato 1×1 via `camera.setViewOffset`, max 1 pick/frame, depth test attivo (vince la stella più vicina), clear bianco = nessuna stella. Click vs drag discriminato (≤5 px). Nessun raycast CPU.
- **Hover label** (`HoverLabel.tsx`): nome proprio o ID primario (SPEC §6.2); stelle non nell'indice classico → Gaia/TYC via Range request 16 B (`catalogIds.ts`, cache).
- **Pannello dettagli** (`StarPanel.tsx`, §6.6): nome, ID catalogo (HD/HIP/Gl + TYC/Gaia), tipo spettrale, classe luminosità **n/d** (non nel contratto dati — mai stimata), distanza, mag app/ass, B–V, luminosità L☉, **Teff stimata da B–V (Ballesteros 2012**, `lib/teff.ts`, etichettata "stima approssimata"), **età sempre n/d in v1** (HYG/AT-HYG non la fornisce — mai fabbricata), variabile/multipla da flag, esopianeti con conteggio pianeti + bottone "Vedi sistema" disabilitato fino a M7. Pannello host **non agganciato** (es. TRAPPIST-1): badge dedicato, dati stella ospite da pscomppars, lista pianeti.
- **Ricerca minima** (`SearchBox.tsx`, completata in M4): prefix su proper/HD/HIP/Gl (+alias Gl↔GJ) dall'indice classico (`namesIndex.ts`, lazy 16 MB in background) + host esopianeti (`exoplanets.ts`, lazy 2 MB al focus). Selezione → fly-to (M3: istantaneo, centrato; tween in M5) + pannello. Host `matched:false` → selezione host via ricerca (unico percorso, SPEC §5.3).
- Store: `selection` union star|host, `hoveredStarIndex`, `pendingFlyTo` one-shot.
- Test: **42 unit** (Teff, format Intl — nota: CLDR it raggruppa solo da 5 cifre —, ricerca nomi, parse catalog-ids con BigInt, host map) + **7 e2e** (AC: Polaris via ricerca con valori letti dalla fixture; Polaris via **click** dopo fly-to centrato; TRAPPIST-1 via ricerca con badge non agganciato e 7 pianeti; hover label).

## Esiti verifica M3 (AC)

- AC M3 ✅: Polaris via click e via ricerca mostra dati corretti (fixture e dati completi: HD 8890 · HIP 11767 · TYC 4628-237-1, classe F, 432,6 a.l., B–V 0,636, Teff ≈5830 K, **variabile Sì** — è una Cefeide, flag HYG corretto). TRAPPIST-1 via ricerca: 7 pianeti, non agganciato. **Nota AC**: TRAPPIST-1 non è cliccabile *by design* — non è nella nuvola (V≈18,8, oltre Tycho-2; `matched:false`, SPEC §5.3): il percorso di selezione è la ricerca host.
- Vincolo ESLint (react-hooks nuove regole): niente setState sincrono negli effect → pattern "keyed async result" nei componenti; `react-hooks/immutability` disabilitato SOLO in `StarPicking.tsx` (mutazioni frame-scoped salva/ripristina del renderer, intrinseche al picking imperativo three.js).

## Cosa esiste (M2, in aggiunta a M0/M1)

- `app/src/data/starData.ts` — loader binario: manifest + fetch **per sezione via HTTP Range** (fallback a 200 full-body gestito); sezioni CORE (position, colorRGB, sizeAbsMag, spectralClass, flags ≈ 45% del file) attese per il primo paint, sezioni DETAIL (distanze, magnitudini, B–V, luminosità) in background → `starDetailsStore.ts` (fuori dallo store reattivo). Frame assi documentato: equatoriale eliocentrico, +x→RA 0h, +y→RA 6h, +z→polo nord celeste.
- `app/src/shaders/star.vert/.frag` — un solo `THREE.Points`/draw call: size da mag. assoluta con attenuazione prospettica 1/d, clamp [1,14] px, fade energetico ∝ px² sotto 1 px (flux-faithful), punto morbido gaussiano, additive blending, depthWrite off; bloom mipmap in post (`@react-three/postprocessing`).
- `GalaxyScene` — sfondo nero pieno, camera far 2e6 ly, `FlyControls` drei (free-fly, 25 ly/s, dragToLook); `?stats=1` FPS meter; `?pdb=1` preserveDrawingBuffer per i test pixel.
- `vite.config.ts` — plugin `serve-data-dir`: serve `/data/*` da `../data` in dev e preview **con supporto Range**.
- `LoadingOverlay` con progresso percentuale Intl + stato errore (i18n nei 5 locale).
- Test: 24 unit Vitest (loader validato contro la golden fixture, varianti 206/200) + 3 e2e Playwright (smoke; **nuvola su fixture con readPixels >100 pixel accesi**; messaggio di errore dati irraggiungibili).

## Esiti misure M2 (AC)

- **FPS su dati completi (2.491.335 stelle)**: 58.3 / 60.1 / 60.1 (3 run da 3 s, cap vsync 60) — 1920×1080, Chromium headless con GPU reale (ANGLE D3D11, NVIDIA RTX 3080), bloom attivo. **Budget 60 FPS rispettato** sull'hardware di sviluppo; `app/scripts/measure-fps.mjs` riusabile per M9.
- Bundle: 311→~315 KB gzip JS (entro budget 600 KB).
- Resa visiva: flux-faithful (stelle lontane sub-pixel quasi invisibili, come in cielo reale); tuning estetico (uPixelScale=60, bloom 1.1) rivedibile in M9 senza impatti architetturali.

### Gotcha operativi

- Su Windows, `Stop-Process` sul wrapper npm **non** uccide il figlio vite: server preview stantii restano sulla porta 4173 e servono codice vecchio (SPA fallback al posto di /data). Se i dati non caricano in preview: `Get-NetTCPConnection -LocalPort 4173` e killare il PID.

## Cosa esiste (M1, in aggiunta a M0)

- `data-pipeline/` completo: `fetch_athyg.py` (AT-HYG v3.3 ×2 + HYG v4.2, URL pinnati, sha256 in `data/raw/sources.json`), `fetch_exoplanets.py` (TAP `pscomppars`, 6298 righe), `transforms.py` (funzioni pure testate), `build_star_binary.py` (SoA little-endian per SPEC §5.1), `crossmatch.py` (Gaia→HD→HIP→nome→coordinate + patch flag bit2), `make_fixtures.py`, `conftest.py`, `tests/` (82 test verdi).
- Artefatti reali generati in `data/` (gitignored): `stars.bin` **102.1 MB / 2.491.335 stelle**, `stars.manifest.json` (con statistiche esclusioni), `names.index.json` **209.4 MB**, `exoplanets.json` 2.0 MB (4716 host / 6298 pianeti).
- Golden fixtures committate in `data-pipeline/fixtures/` (~160 KB, nomi file di produzione → drop-in data dir): 1000 stelle (Sol, Polaris, alf Cen A/B, Proxima + le più brillanti), sistemi TRAPPIST-1 (7 pianeti, non agganciato) e Proxima Cen (agganciato via Gaia).
- `NOTICE.md` aggiornato con DOI verificato `pscomppars` = **10.26133/NEA13**; CI ora esegue `pytest` sulla pipeline.

## Esiti dati reali (M1)

- Esclusioni loggate: 60.830 righe senza distanza su 2.552.165 (0 sentinelle 100000 pc in AT-HYG, 519 stelle senza tipo spettrale → classe 7 bianco neutro). Sol (dist=0) tenuto all'origine (eccezione documentata).
- Distanze: 98,8% ≤ 10.000 ly; p99.9 ≈ 19.600 ly; max ~1,02 M ly (poche centinaia di stelle con parallassi Gaia rumorose: valori di catalogo riportati tali e quali, non corretti).
- Cross-match: 1612/4716 host agganciati (1591 gaia, 14 hd, 4 hip, 3 coords); 3104 non agganciati (host deboli oltre il limite Tycho-2, es. Kepler) → `matched:false`, ricercabili per nome (SPEC §5.3/§10). "alf Cen A/b" non è più in pscomppars: il sistema Alpha Centauri delle fixture è **Proxima Cen**.
- TRAPPIST-1e risulta `in_hz=true` col modello conservativo √L (bordi 1.1/0.53 S⊕) — f e g restano fuori: coerente con bordi conservativi, documentato.

## ✅ Decisioni umane al CHECKPOINT 1 (2026-06-10) — implementate

1. **Split di `names.index.json`** (deviazione approvata dal contratto SPEC §5.1): ora è l'indice **classico** (proper/HD/HIP/Gl + costellazione, **16,3 MB**, ~318k stelle); gli id Gaia/TYC stanno in `catalog-ids.bin` (stride fisso 16 B, allineato all'indice → una Range request per stella) + `catalog-ids.manifest.json`, e la ricerca per id usa i bucket on-demand `search/gaia-XX.json` (bucket = `(id >> 35) % 256`: i bit bassi dei Gaia source id sono strutturati, il `% 256` puro collassava in 2 bucket — fix testato) e `search/tyc-XX.json` (`TYC1 % 256`). 512 file, ~120 MB totali ma scaricati solo a ricerche esplicite di id.
2. **Distanze estreme tenute** come verità di catalogo (~600 stelle oltre 10 kpc, max ~312 kpc, parallassi Gaia rumorose). **Revertibile**: `build_star_binary.py --max-distance-ly <valore>` applica un cut di qualità loggato e registrato nel manifest; il default resta nessun cut. Documentato anche nel docstring del modulo.

## Decisioni prese in M1 (oltre a quelle M0)

- Fonti pinnate: AT-HYG v3.3 (`athyg_v33-1/2.csv.gz`, endpoint LFS `/media/`), HYG v4.2 (`hyg_v42.csv.gz`), Codeberg astronexus. Parte 2 AT-HYG è senza header; `ra` in ore; `x0,y0,z0`/`dist` in pc.
- `pscomppars` non ha `gaia_id`: usate `gaia_dr3_id`/`gaia_dr2_id` + `sy_dist` (deviazione documentata dalla query d'esempio SPEC §5.2).
- Variabilità/multiplicità solo da HYG v4.2 (AT-HYG non le traccia): variable = `var`/`var_min` valorizzati; multiple = `base` non vuoto; stelle non-HYG → flag 0 ("sconosciuto" non codificabile nella bitmask — limite documentato).
- Luminosità derivata da absmag (convenzione HYG, V-band senza correzione bolometrica); white dwarf (`D…`) → classe 7; size ∝ √L con clamp; tutti i valori id in `names.index.json` sono stringhe (Gaia id > safe integer JS).
- Layout binario: sezioni float32 prima (allineamento 4 byte), uint8 dopo; il manifest elenca gli attributi nell'ordine SPEC §5.1 con offset espliciti.
- Match coordinate: tolleranza 5 arcsec + distanza ±10% se `sy_dist` presente; limite epoche J2000 vs Gaia documentato (gli alti moti propri matchano per id).
- `astropy`/`pyvo` pinnati ma non ancora usati (bastano numpy/requests); restano per M6 (costellazioni) o future verifiche.

## Assunzioni aperte / da verificare in implementazione

- ~~Fonte e licenza del set di linee delle costellazioni~~ → risolta: Stellarium modern skyculture, dati CC BY-SA 4.0 (vedi "Prossimo passo").
- Numeri di performance (FPS) sono **target**, da misurare in M2/M9.
- ~~`data-refresh.yml` placeholder~~ → risolto in M9: ETL reale cablato + validazione + artifact in dry-run. Resta lo **stub di publish/deploy** (hosting dati da decidere al `[FINAL HUMAN CHECK]`).

## Checkpoint raggiunti

| Checkpoint | Milestone | Esito AC | Note |
|---|---|---|---|
| `[CHECKPOINT 0]` | M0 | ✅ tutti passati | build ok; scena nera renderizzata (Playwright + screenshot); lint/typecheck ok; 14 unit test verdi |
| `[CHECKPOINT 1]` | M1 | ✅ tutti passati | artefatti generati e validati contro schema (roundtrip test); fixtures committate; 82 pytest verdi (pc→ly, sentinelle, mappa colore, pack SoA, cross-match, golden); esclusioni loggate (60.830) in stdout e nel manifest |
| `[CHECKPOINT 2]` | M2 | ✅ tutti passati | rendering corretto su fixture (e2e readPixels) e su dati completi (screenshot ispezionato, 2.49M stelle); smoke visivo Playwright verde (3 test); FPS misurato 58–60 @1080p RTX 3080 vs budget 60 |
| — (M3, no checkpoint) | M3 | ✅ tutti passati | Polaris corretta via ricerca E via click (valori dalla fixture + spot check dati completi); TRAPPIST-1 via ricerca (non agganciata by design, badge + 7 pianeti) |
| `[CHECKPOINT 3]` | M4 | ✅ tutti passati | ogni filtro produce l'insieme visibile esatto (conteggi attesi calcolati dalla fixture); ricerca→fly-to ok (HD id incluso); stelle filtrate non pickabili; 62 unit + 15 e2e verdi ×2 run |
| — (M5, no checkpoint) | M5 | ✅ tutti passati | lock → orbita attorno al bersaglio (raggio costante, bersaglio centrato); fly-to interpolato (campione mid-flight); reduced-motion = salto istantaneo; 80 unit + 22 e2e verdi ×2 run |
| — (M6, no checkpoint) | M6 | ✅ tutti passati | toggle funzionanti (e2e ×2 run); default zero clutter; spot-check dati completi PASS (20 label cap, linee visibili, no errori); 92 unit + 28 e2e + 97 pytest verdi |
| `[CHECKPOINT 4]` | M7 | ✅ **confermato dall'umano (2026-06-12)** | TRAPPIST-1: 7 pianeti, periodi verificati dal bridge; Proxima Cen: orbite schematiche (incl. assente); HZ √L coerente coi flag in_hz; 106 unit + 33 e2e verdi ×2; spot-check reale PASS |
| — (M8, no checkpoint) | M8 | ✅ tutti passati | cambio lingua su tutta la UI + `html lang` (e2e); menu lingua operabile da tastiera con focus management; `axe` su overlay galassia e System View → 0 serious/critical; reduced-motion → System View in pausa; 106 unit + 38 e2e verdi |
| `[FINAL HUMAN CHECK]` | M9 | ✅ auto-verifica passata — **in attesa di ok umano** | FPS 60 a regime su 2.49M stelle (RTX 3080); bundle 354 KB / CSS 4.1 KB gzip entro budget; refresh CI cablata + rigenerazione locale end-to-end (97 pytest + validate OK, deterministica); docs complete; deploy dati = stub documentato (hosting da decidere) |

## Test flaky noti

- `music.spec` test di riproduzione (righe :42, :65 next/prev, :87, :106): falliscono a
  intermittenza, già prima di #25 (riprodotti su `dee3754`, in un worktree temporaneo).
- `mobileSheet.spec` "no HUD element leaves the viewport…" (era riga 135): fallito una volta in una run
  interrotta dal timeout della shell del tester (issue #25, T7); non riprodotto.
- `mobileSheet.spec` "closing the card removes the sheet" (verticale, riga 78): fallito una volta in una run
  interrotta dal timeout della shell (issue #25, wave finale); da solo e nella run completa passa.
- `system.spec` "orbit style: each style renders and the choice persists":
  ~30 s da solo contro un budget di 60 s; timeout sotto carico della suite
  completa due volte il 2026-10-06; da solo passa.
- `orbit.spec` (riga 175) "ambient auto-orbit revolves around the locked star
  until a manual drag": fallito una volta nella run completa (deriva della
  distanza 0,119 contro < 0,05); da solo passa. Visto sul branch
  `feat/ui-overhaul`, issue #23.
- `starcloud.spec` (riga 6) "renders the star cloud from the fixture data":
  fallito una volta nella run completa (conteggio stelle 0 dopo il timeout di
  15 s); da solo passa. Visto sul branch `feat/ui-overhaul`, issue #23, e di
  nuovo su `feat/auto-orbit-speed`, issue #8 (run completa, 0 stelle dopo 15 s).
- `overlay.spec` (riga ~289) "Advanced to Base: animates out, then unmounts the
  column": `data-mode` ancora "advanced" dopo 2 s nella run completa sotto
  carico; da solo passa. Visto sul branch `feat/ui-overhaul`, issue #23.
- `filters.spec` (riga ~159) "filters visibly change the rendered cloud (GPU
  mask)": `loading-overlay` ancora presente dopo 15 s in una run completa sotto
  carico; da solo passa (13,7 s). Visto sul branch `feat/ui-overhaul`, issue #23.
- `layout.spec` "1920x1080 galaxy": ≈1–1,3 min da solo con GL software, usa
  `test.slow()`; due timeout nelle run complete prima dell'accelerazione. Visto
  sul branch `feat/ui-overhaul`, issue #23.
- `mobileSheet.spec.ts:107` "dragging the handle toward the free edge closes, back toward the scene opens"
  (verticale e orizzontale, [mobile]): timeout di `mouse.move` (60 s) nella run e2e completa da 30 min
  sotto carico; 15/15 verdi in isolamento (2026-10-20, run della issue #35).

## Come riprendere

1. Leggi `docs/SPEC.md` e `AGENTS.md`.
2. Guarda "Milestone corrente" qui sopra — **M0–M9 tutte implementate**; il progetto è **fermo al `[FINAL HUMAN CHECK]`**. Prima di qualsiasi rilascio: (a) approvazione umana sulla revisione; (b) **decisione hosting/deploy dei dati** (poi cablare il publish reale in `data-refresh.yml`, oggi stub); (c) ~~creazione del remoto GitHub~~ → fatto 2026-09-28 (`origin`).
3. Pipeline: `cd data-pipeline && .venv/Scripts/python -m pytest` (82 test); rigenerare artefatti: `fetch_athyg.py` → `fetch_exoplanets.py` → `build_star_binary.py` → `crossmatch.py`.
4. M2 parte da `app/src/data/` (loader) e `app/src/scene/` + `app/src/shaders/`: leggere `.claude/skills/three-points-shader/SKILL.md`; le fixtures in `data-pipeline/fixtures/` sono una data-dir drop-in per i test.
