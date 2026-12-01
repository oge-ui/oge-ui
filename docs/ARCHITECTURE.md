# OGE workspace — architecture & conventions

Single source of truth for how this workspace is organized and how new code must be written.
New to the codebase? Start here — this page answers most "where does X live
/ how do we do Y" questions before you have to dig through the sources.

## Stack

Nx 23 / Angular 22 / TypeScript 6 / npm (the published Angular packages also run on Angular 21.2 —
see `angular-compat-check` under "Packaging gates"). Tests: **vitest** (no Jest/Karma). E2e: Playwright + axe.
CI (`.github/workflows/ci.yml`): `npx nx run-many -t lint test build typecheck e2e` + `nx format:check`.

## Packages

| Project              | Path                          | npm                          | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| -------------------- | ----------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `behavior`           | `packages/behavior`           | `@oge-ui/behavior`           | Framework-free interaction/a11y layer: popup positioning, focus trap, the single overlay Escape stack, ref-counted scroll lock, and the one pointer-gesture machine every drag runs on (`lib/gesture/`: long press, `touch-action`, edge auto-scroll, pointer drag & drop). `core`'s sibling — same `platform:agnostic` rules, same `@nx/rollup` build, but jsdom specs because it touches the DOM. `overlay` re-exports its primitives for backward compatibility.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `upload`             | `packages/upload`             | `@oge-ui/upload`             | File uploader. Selection (dialog, drag & drop including dropped folders, paste), restrictions that stay on the row with their reason, image previews over an owned `ObjectUrlRegistry`, and transfers through a pluggable `OgeUploadAdapter` — XHR by default, because `xhr.upload.onprogress` is the only API reporting request-body progress. Chunked and resumable transfer, concurrency, batching, abort and retry live in a framework-free `src/lib/engine/` (`UploadQueue` is a plain non-reactive class), which is the `@oge-ui/behavior` seed. Forms three ways at once; the restrictions attach to the bound control as a plain `ValidatorFn`, never `NG_VALIDATORS` — that token next to a `self`-injected `NgControl` is a real DI cycle. Depends on `core` and `layout` (the progress bar).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `editor`             | `packages/editor`             | `@oge-ui/editor`             | Rich-text editor (W8e, MIT): `oge-editor` is a thin signal seam over `@oge-ui/behavior`'s `OgeEditorCore` (document model, commands, history, sanitizer, contenteditable event handling); the toolbar is `layout`'s APG toolbar, the popups and link / image prompts are `overlay`'s, the colour popups `inputs`' palette. Own ControlValueAccessor + `FormValueControl` (not `OgeControlBase` — its `messages` input is the inputs catalog). See **Rich-text editor (W8e)**.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `ai`                 | `packages/ai`                 | `@oge-ui/ai`                 | AI components for any model (G6, MIT): `oge-grid-assistant` drives a grid through its public state API (`state()` / `applyState()` / `describeColumns()`, structurally — no grid import). A thin signal seam over `@oge-ui/behavior`'s `OgeGridAssistantCore`; the transports, the request builder, the reply validator and the message catalog live in behavior too. Depends on `behavior` only. See **AI components (G6)**.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `core`               | `packages/core`               | `@oge-ui/core`               | Framework-free TS data engine (DataSource, filtering, virtualization math). **No Angular imports — lint-enforced.** Built with `@nx/rollup`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `grid`               | `packages/grid`               | `@oge-ui/grid`               | Data grid. Secondary entries: `/foundation`, `/export-excel`, `/export-pdf`. Owns the design tokens and theme CSS. Depends on `inputs` (editors: one `OgeCellEditor` renders the dataType-matched `oge-*-box` in the compact `size=sm` shape; `.oge-editor` host class is load-bearing) and `overlay` (header filter / chooser / operator + context menus run on `OgeAnchoredPanel` + `oge-menu-list`; the edit-popup and filter-builder dialogs run on `oge-modal`; the canonical `OgeMenuItem` is re-exported from the barrel), plus `forms` (the `form`/`popup` edit surfaces render `<oge-form>`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `tree-list`          | `packages/tree-list`          | `@oge-ui/tree-list`          | Depends on grid, re-exports its column/template API. Secondary entries `/export-excel`, `/export-pdf`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `pivot`              | `packages/pivot`              | `@oge-ui/pivot`              | Pivot grid on top of `core`'s PivotEngine. Commercial. A thin Angular seam over `pivot-engine`'s `OgePivotGridCore`; fields arrive as `<oge-pivot-field>` children and/or the `[fields]` data twin.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `pivot-engine`       | `packages/pivot-engine`       | `@oge-ui/pivot-engine`       | **Commercial engine (ADR 0003).** Framework-free like `core`/`behavior` (`platform:agnostic`, rollup, jsdom specs) but under pivot's commercial LICENSE: `OgePivotGridCore` (field layout, remote loads, header layout, virtualization windows, cell text, keyboard, drag & drop, menus, value filter, chooser, persistence snapshot, CSV), `OgePivotStateCore`, the pure helpers (calculated fields, label / value / Top-N member filters, row-header layouts, the `toChartSeries` chart adapter), the message catalog, `/export-excel`'s `buildPivotWorkbook` and `/export-pdf`'s `buildPivotPdfDocument`. Both pivot render layers depend on it; neither MIT umbrella does. Manifest `platform: 'agnostic'` — its `llms.txt` carries no framework's rules.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `bpmn`               | `packages/bpmn`               | `@oge-ui/bpmn`               | Commercial BPMN 2.0 modeler (Angular): `oge-bpmn-editor` (`role="application"` canvas), palette and properties panel — thin templates over `@oge-ui/bpmn-engine`'s `OgeBpmnEditorCore` through a local signal adapter. Depends only on the engine package.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `bpmn-engine`        | `packages/bpmn-engine`        | `@oge-ui/bpmn-engine`        | **Commercial engine (ADR 0003)**, `platform:agnostic`, rollup, dependency-free: model, geometry, XML + DI reader/writer, JSON/SVG, routing, rules, commands, command stack, plus the editor core both BPMN layers run (tools, gestures, keyboard map, view models, autosave, public API), the properties-panel view model, the palette key map, the message catalog and `resolveOgeBpmnConfig`. `@oge-ui/bpmn-engine/testing` ships the sample documents.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `scheduler`          | `packages/scheduler`          | `@oge-ui/scheduler`          | Commercial scheduler / event calendar: framework-free `engine/` (view-model builders, transitive-overlap column layout, lane packing, RRULE-subset parser, gesture math) + `oge-scheduler` (day/week/month `role="grid"` views, all-day strip, drag/resize with Escape-cancel, `OgeAnchoredPanel` appointment popup, `OgeForm` editor dialog). Deliberately a _consumer_ of the MIT suite: depends on `core`, `overlay`, `inputs` (transitively) and `forms` — the opposite stance to `bpmn`, because the composition is the selling point.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `scheduler-engine`   | `packages/scheduler-engine`   | `@oge-ui/scheduler-engine`   | Commercial (ADR 0003), `platform:agnostic`, rollup + vitest like `core`: everything both scheduler render layers share — layout kernels, RRULE, gesture math + the pointer-gesture machine, keyboard maps as pure decisions, per-view view-model builders, editor mapping + default form items, the message catalog, and `OgeSchedulerCore` (shell machine over an `OgeReactivityAdapter`). Depends on `core` + `behavior` (MIT) only.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `gantt`              | `packages/gantt`              | `@oge-ui/gantt`              | Commercial Gantt chart: `oge-gantt` is a thin signal seam over `OgeGanttCore` from `@oge-ui/gantt-engine` (ADR 0003) — (virtualized treegrid pane + timeline chart, drag editing, undo/redo, task dialog). Like the scheduler, a deliberate consumer of the MIT suite (`core`, `overlay`, `inputs`, `forms`). Lazy secondary entries: `/export-excel`, `/export-pdf`, `/export-image`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `gantt-engine`       | `packages/gantt-engine`       | `@oge-ui/gantt-engine`       | **Commercial engine package (ADR 0003).** Framework-free like `core`/`behavior` (rollup, `platform:agnostic`, jsdom specs) but under the Gantt's commercial LICENSE: the kernel (tree model + field mapping, time scales, auto-scheduling, critical path, dependency routing, workload, gesture math), the pointer-gesture machine, the message catalog + `resolveGanttConfig`, the public types and `OgeGanttCore` — the whole controller on an `OgeReactivityAdapter` — plus `/export-excel`, `/export-pdf`, `/export-image` builders (optional peers). Both Gantt render layers depend on it; depends only on `core` + `behavior`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `kanban`             | `packages/kanban`             | `@oge-ui/kanban`             | Commercial Kanban board: framework-free `engine/` (board model + write-back, drag hit-testing, per-column virtual windows, WIP arithmetic) + `oge-kanban` (columns/swimlanes, WIP limits with drag previews, drag & drop with Escape-cancel and edge auto-scroll, Ctrl+Arrow keyboard card moving with live announcements, built-in `OgeForm` dialog + context menu + toolbar). Columns are labeled `role="list"`s of `listitem`-wrapped, roving-focus cards (`role="group"` + `aria-roledescription`), not a listbox — no APG kanban pattern exists, and options cannot hold the quick-action buttons and template controls, which stay Tab-reachable in the column's stop card (`syncKanbanCardTabStops`). A consumer of the MIT suite: `core`, `overlay`, `forms` (transitively `inputs`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `kanban-engine`      | `packages/kanban-engine`      | `@oge-ui/kanban-engine`      | **Commercial, framework-free** (ADR 0003): the Kanban engine both render layers run — board model + write-back, drag math, virtual windows, WIP, the pointer-gesture machine, the board view model, keyboard/move machines, DOM readers, the edit-dialog model and the message catalog. `platform:agnostic`, rollup build like `core`, jsdom specs; depends on `core` and `behavior`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `spreadsheet-engine` | `packages/spreadsheet-engine` | `@oge-ui/spreadsheet-engine` | **Commercial engine (ADR 0005), DOM-free.** Framework-free like the other engines (`platform:agnostic`, rollup) and additionally forbidden every DOM global (package eslint rule, `node` specs), because it parses xlsx in Web Workers and Node: the workbook model (sparse rows, interned styles, sheets, defined names, views), A1/R1C1 address math, Excel number-format rendering on 15-significant-digit decimals, 1900/1904 date serials, theme/indexed colours with tint, column-width/row-height arithmetic, and internal ZIP (Compression Streams + a TS inflate fallback) and XML pull-parser layers for the codec. Phase P0 of the spreadsheet family — not released yet; it joins `release.projects` and the docs manifest with P1. Depends on `core` only (license check).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `react-kanban`       | `packages/react/kanban`       | `@oge-ui/react-kanban`       | **React, commercial.** `<OgeKanban>` + `<OgeKanbanConfigProvider>` over `kanban-engine`; a versioned external store (`useSyncExternalStore`) holds the board state so ref-handle calls read it synchronously. The edit dialog is `react-overlay`'s modal + `react-forms`. Not in the MIT `@oge-ui/react` umbrella.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `charts`             | `packages/charts`             | `@oge-ui/charts`             | Commercial charts: dependency-free SVG rendering over a pure kernel; cartesian series (rotated, panes, constant lines, breaks, RTL) + pie/doughnut, polar, gauges, bullet, funnel, heatmap, treemap, sunburst, Sankey and a GeoJSON vector map, zoom & pan (pinch too), crosshair, tooltips, legend. Depends only on `core` and `overlay`. Lazy secondary entries: `/export-image`, `/export-pdf` (optional `jspdf` peer); `/sparkline` (never loads the cartesian chart) over the `/config` base entry.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `charts-engine`      | `packages/charts-engine`      | `@oge-ui/charts-engine`      | **Commercial engine (ADR 0003).** The charts family's framework-free half, shared by both render layers: the kernel (scales, series model/layout, path builders, LTTB, pie/polar geometry, zoom math, hit-testing), the staged view-model builders (`buildCartesianData` → `buildCartesianScene` → hover helpers; pie, polar, range selector), keyboard maps, the gesture machine, the size observer, the message catalog + merge rules, the pure analytics (`ogeSma`/`ogeEma`/`ogeBollingerBands`/`ogeMacd`/`ogeRsi`/`ogeTrendline`/`ogeBoxStats`/`ogeHistogramBins`), `printOgeChart` and the `/export-image` + `/export-pdf` entries (the latter is the only module importing the optional peers `jspdf` and `@oge-ui/behavior`). `platform:agnostic`, rollup like `core`, jsdom specs. Commercial LICENSE — never merged into MIT `behavior`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `buttons`            | `packages/buttons`            | `@oge-ui/buttons`            | Button family (OgeButton, OgeButtonGroup, OgeDropDownButton) plus the `@oge-ui/buttons/fab` secondary entry (OgeFab, OgeSpeedDial — the family's first per-component entry; it draws its own `<button>` because importing the primary would be a cycle). Depends on `overlay`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `overlay`            | `packages/overlay`            | `@oge-ui/overlay`            | Anchored popup primitives: `resolvePopupPosition` (incl. centered bare-side placements), `OgeAnchoredPanel` (virtual `anchorRect`, `transient` mode), `oge-popup`, `oge-menu-list` + canonical `OgeMenuItem` (an `items` field on any item makes the row a submenu parent — the list opens nested levels itself, one panel per level on the shared Escape stack, absorbing `'escape'`/`'back'` per level and chaining `'select'`/`'tab'` to the root owner, so every consumer nests for free), and the `ogeTooltip` / `[ogeContextMenu]` directives (body-appended via `createComponent`; host element must be removed manually on destroy). Plus `oge-modal` (centered/top dialog: focus trap, ref-counted scroll lock, async `closeGuard`, typed `close(result)`, opt-in drag/resize/fullscreen/`inertBackground`) — all open surfaces share the internal `overlay-stack.ts` so Escape always closes the topmost (popup inside modal closes first). The declarative modal renders inline where declared: keep it away from `transform`ed ancestors; `OgeModalService.open()` is the body-appended imperative escape hatch (`OGE_MODAL_DATA` + `OgeModalRef`). `OgeToastService` (service-only) renders body-appended toast regions and speaks through the shared `OgeLiveAnnouncer`; toasts never take focus and never join the Escape stack, and their timers pause on hover/focus/tab-hidden with remaining-time resume. `OgeActionSheet` (W8d) is the bottom sheet of actions: a body-portaled modal dialog holding an APG menu, on `behavior`'s `OgeActionSheetCore`. The modal/toast/popover/action-sheet strings own the config's `messages` entries.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `inputs`             | `packages/inputs`             | `@oge-ui/inputs`             | Form editors (OgeTextBox — with an optional `mask` — / OgeMaskedTextBox / OgeTextArea / OgeNumberBox), choice groups (OgeCheckBoxGroup, OgeToggleGroup), colour editors (OgeColorBox, OgeColorGradient, OgeColorPalette over the internal `color-parts` base entry), dropdown editors (OgeSelectBox/OgeTagBox/OgeAutocomplete), bare toggle controls (OgeCheckBox/OgeSwitch/OgeRadioGroup), date editors (OgeCalendar/OgeDateBox/OgeDateRangeBox) and the APG sliders (OgeSlider/OgeRangeSlider — bare controls on `OgeControlBase`; drag via the splitter's gesture idiom with Escape-to-cancel, arithmetic in core's `slider-math.ts`; the range pair deliberately omits the `FormValueControl` clause because the contract's `min`/`max` typing is `NonNullable<TValue>`, while runtime `[formField]` binding still works). Base split: `OgeControlBase` (chrome-free — commit pipeline, CVA constructor-assignment, Signal Forms `FormValueControl`) → `OgeInputBase` (adds the field chrome). Dropdown editors share `lib/select-list/` (`SelectListEngine`, `SelectPanelController`, `ListVirtualizerModel` on core's `OffsetTree`, `expr.ts` resolvers). **Date convention:** native `Date` + `Intl` only — no date library, no `DateAdapter`; all day math goes through core's `date-utils.ts` (local construction, never `Date.parse`/`toISOString`); typed text parses via `formatToParts` part order; the calendar popup uses real DOM focus (APG date-picker-dialog), not `aria-activedescendant`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `tabs`               | `packages/tabs`               | `@oge-ui/tabs`               | Tab family: `OgeTabs` (stand-alone strip), `OgeTabPanel` (strip + content), declarative `OgeTab` children merged with a data-driven `items` input (children first — ButtonGroup precedent). Internal `oge-tab-strip` presentational component owns keyboard (APG roving tabindex, automatic/manual activation), overflow arrows, the all-tabs menu (depends on `overlay`: `OgeAnchoredPanel` + `oge-menu-list`) and drag reorder; the shared abstract `OgeTabsBase` directive owns the models and the cancelable selection/close/reorder pipelines. Per-tab async `closeGuard` follows the modal's guard semantics (single-flight, rejection = veto); the app removes closed tabs on `tabClosed`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `layout`             | `packages/layout`             | `@oge-ui/layout`             | Layout containers. Today `OgeAccordion` + declarative `OgeAccordionItem` (WAI-ARIA APG accordion: heading-wrapped `<button>` headers, all in the Tab sequence, opt-in arrow/Home/End/type-ahead, single/multiple + `collapsible`, lazy render, async `expandGuard`, invalid-section indicator, per-panel async `contentLoader` with skeleton/retry, header-actions slot) and `OgeSplitter` + declarative `OgeSplitterPane` (WAI-ARIA APG **window splitter**: focusable `role="separator"` tracks in one CSS grid, `fr`-ratio sizing with `'<n>px'`/`'<n>%'` escape hatches, arrow/Home/End/Enter, collapse-to-`inert`, pointer capture + `touch-action: none`, self-recursive nesting) and `OgeToolbar` + declarative `OgeToolbarItem` (WAI-ARIA APG **toolbar**: `role="toolbar"`, roving tabindex over its own buttons _and_ projected controls, before/center/after groups, three projection slots, and an overflow menu built on `overlay`s `OgeAnchoredPanel` + `oge-menu-list` — the "which items fit" arithmetic is core's pure `fitToolbarItems`, so it is unit-tested without a DOM) and `OgeCard` (a content surface with attribute-slot sections — `[ogeCardMedia]`/`[ogeCardActions]`/`[ogeCardFooter]`/`[ogeCardAvatar]`/`[ogeCardHeaderActions]`/`[ogeCardSeparator]` — `stylingMode` outlined/raised/filled/flat on the `--oge-shadow-card` token, `size` density, a `severity` rail, an `aria-busy` `loading` skeleton and a visual-only `interactive` lift; **no role and no clickable input**, because no ARIA card pattern exists — the stretched-link pattern is documented instead) and the loading trio `OgeProgressBar` / `OgeLoadIndicator` / `OgeSkeleton` (canonicalizing the hand-drawn spinners and shimmers the suite carried; `role="progressbar"` with `aria-valuenow` omitted in the indeterminate state, reduced motion slows the indeterminate animations rather than freezing them, the skeleton is always `aria-hidden` decoration — the loading region owns `aria-busy`; grid's filler-row class became `.oge-grid-skeleton` so the canonical component owns `.oge-skeleton`). Since W8a also the display and feedback set, one entry each: `OgeAvatar` + `OgeAvatarGroup`, `OgeBadge`, `OgeChip` + `OgeChipList`, `OgeAlert`, `OgeTimeline` and `OgeAppBar` (see **Layout and feedback components (W8a)**), and since W8d the collection and dashboard set: `OgeCarousel` + `OgeCarouselSlide`, `OgeListView`, `OgeDataView` and `OgeTileLayout` + `OgeTileLayoutItem` (see **Carousel, action sheet, list / data view and tile layout (W8d)**). Depends on `core` and, since the toolbar, `overlay`. |
| `forms`              | `packages/forms`              | `@oge-ui/forms`              | Form layout over the `inputs` editors: `OgeForm` (+ renderless `OgeFormItem` / `OgeFormGroup` config children, merged through the shared `OgeFormNode` query token so one query keeps document order) and `OgeValidationSummary`. Three binding modes on one component — `[fieldTree]` (Signal Forms), `[formGroup]` (reactive), `[(formData)]` (plain model, over an internally owned `form()`); the mode is **derived**, never configured. **Validation is Angular's Signal Forms, full stop**: `validationRules` compiles to a schema (`schema-from-rules.ts`), so there is no second engine. Responsive columns are `@container` queries on the form's own inline size, not window width. Sections (`<oge-form-tabs>` / `<oge-form-accordion>` / `<oge-form-steps>`) **wrap** `tabs`, `layout` and `navigation` rather than copying them, and a failed submit reveals the section holding the first invalid field. `createMetadataKey()`-based `OGE_FORM_*` keys let a Signal Forms schema carry its own layout, so `<oge-form [fieldTree]>` can need no items at all. Depends on `inputs`, `tabs`, `layout` and `navigation`. **`grid` and `tree-list` render `<oge-form>` for `editing.mode: 'form'                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | 'popup'`** — that duplication is retired; `renderFormElement: false`is what makes it legal, because nested`<form>` elements are invalid HTML. |
| `navigation`         | `packages/navigation`         | `@oge-ui/navigation`         | Navigation controls. Today `OgeTreeView` (WAI-ARIA APG treeview: roving tabindex, Right/Left open-child / close-parent semantics, type-ahead, `*`; flat **or** nested data; tri-state cascade checkboxes; search; lazy `loadChildren`; virtual scrolling; drag & drop reparenting). The tree needed no new data code — core's `lib/tree/` engine was already there from tree-list. Also `OgeDrawer` (overlay/push/side, with modality derived from the mode), `OgeStepper` + `OgeStep` (no APG stepper pattern exists, so an ordered list of `<button>` headers carrying `aria-current="step"` with `role="region"` panels — one semantic in both orientations, unlike Material) and `OgeMenubar` + nestable `OgeMenubarItem` (WAI-ARIA APG **menubar**: roving tabindex over the bar, submenus at every depth are `overlay`'s `oge-menu-list` recursion; `openMode` click/hover applies to the top level only; `compactBelow` collapses the whole bar into a hamburger via core's pure `resolveMenubarCompact` — container width, never the window; `url` items render as real links and `activeKey` drives `aria-current="page"`, because no package takes a router dependency) and `OgeBreadcrumb` + flat `OgeBreadcrumbItem` (WAI-ARIA APG **breadcrumb**: a `<nav>` landmark with an `<ol>` of real links, `aria-current="page"` on the non-interactive last crumb, and — deliberately — **no roving tabindex**, because the APG defines no keyboard behavior for it; `collapseMode: 'auto'` folds the oldest middle crumbs into an ellipsis menu via core's `fitToolbarItems` against the **container** width, and the collapsed crumbs stay reachable as links). Depends on `core` and, since the drawer, `overlay`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `locales`            | `packages/locales`            | `@oge-ui/locales`            | MIT ready-made translations: one typed `OgeLocalePack` per language (de, fr, es, it, pt-BR, tr, ja, zh-CN, ar, he), each its own rollup entry (`@oge-ui/locales/tr`, `package.json` `exports`), plus `ogeMergeMessages` and the lazy `ogeLocalePacks` map in the primary entry. `platform:agnostic`, no runtime dependencies — catalog types come from `behavior` and the commercial engines via `import type` (optional peers; see **Licensing**). Wired by `provideOgeLocale()` (`ui`) and `<OgeLocaleProvider>` (`react-oge`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `ui`                 | `packages/ui`                 | `oge-ui`                     | Umbrella: pinned deps on every family + a re-export barrel (`export *` is this package's sanctioned exception; name collisions resolved by explicit re-export - see `src/index.ts`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `react-overlay`      | `packages/react/overlay`      | `@oge-ui/react-overlay`      | **React.** The whole overlay family on `@oge-ui/behavior`: `useAnchoredPanel` + `<OgePopup>`, `<OgeMenuList>` (nested submenus, type-ahead), `<OgeTooltip>`, `<OgeContextMenu>`, `<OgeModal>` + `OgeModalProvider` (async close guards, drag/resize, focus trap), `<OgeToastRegion>` + `useOgeToast` (stacking, pause-on-hover, coalescing, promise morphing), `<OgeActionSheet>`, `<OgeOverlayConfigProvider>`. Same machines, same stylesheet as the Angular overlay.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `react-inputs`       | `packages/react/inputs`       | `@oge-ui/react-inputs`       | **React.** The full editor set (20 components) on one field chrome, driven by `@oge-ui/behavior`'s input commit, select-list, virtualizer, calendar/date/date-segment/number/slider/color/mask/choice-group machines. `<OgeInputsConfigProvider>`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `react-tabs`         | `packages/react/tabs`         | `@oge-ui/react-tabs`         | **React.** `<OgeTabs>` + `<OgeTabPanel>` on the shared tab machine (APG activation, overflow, closable tabs with async guards, drag reorder, lazy panels).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `react-layout`       | `packages/react/layout`       | `@oge-ui/react-layout`       | **React.** Card, accordion, splitter, toolbar (`before`/`center`/`after` slots + overflow), progress bar, load indicator, skeleton, avatar + avatar group, badge, chip + chip list, alert, timeline, app bar, carousel, list view, data view, tile layout — on the layout cores in `behavior`. Also depends on `core` (plural messages, type-ahead).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `react-navigation`   | `packages/react/navigation`   | `@oge-ui/react-navigation`   | **React.** Tree view (virtualized), drawer, stepper, menubar, breadcrumb, pagination — on the navigation cores in `behavior`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `react-forms`        | `packages/react/forms`        | `@oge-ui/react-forms`        | **React.** `<OgeForm>` over the React editors: a nested `layout` array (the one API shape that differs from Angular's projected children), the shared item model, rule evaluator and layout math from `behavior`, `<OgeValidationSummary>`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `react-upload`       | `packages/react/upload`       | `@oge-ui/react-upload`       | **React.** `<OgeFileUploader>` (+ `<OgeUploadDropZone>`, `<OgeUploadTrigger>`, config + transport providers) over `behavior`'s upload engine and `OgeFileUploaderCore` — the same list machine the Angular uploader is a seam over.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `react-editor`       | `packages/react/editor`       | `@oge-ui/react-editor`       | **React.** `<OgeEditor>` + `<OgeEditorConfigProvider>` over the same `OgeEditorCore`; a version-memoized adapter, a nested `<OgeModalProvider>` for the prompts, the Angular editor's SCSS.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `react-ai`           | `packages/react/ai`           | `@oge-ui/react-ai`           | **React.** `<OgeGridAssistant>` + `<OgeAiConfigProvider>` over the same `OgeGridAssistantCore`; `target` takes the `<OgeGrid>` ref; styles are the Angular SCSS. Depends on `behavior` only.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `react-bpmn`         | `packages/react/bpmn`         | `@oge-ui/react-bpmn`         | **React, commercial.** `<OgeBpmnEditor>` + `<OgeBpmnConfigProvider>` over the same `OgeBpmnEditorCore` (a versioned rx adapter); styles are the Angular SCSS. Not in the MIT `@oge-ui/react` umbrella.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `react-grid`         | `packages/react/grid`         | `@oge-ui/react-grid`         | **React.** `<OgeGrid>` + `<OgePager>` over the grid engine in `behavior` (`OgeGridStateCore`, `OgeGridDataCore`, column resolver, row/column virtualizers, keyboard, persistence, deferred-children cores) and `core`'s data sources. Ships **in slices** (A: sort/filter/search/paging/virtualization/selection/keyboard/persistence/CSV; B: grouping + summaries + deferred groups, master-detail, row render props, row drag, column reorder; C editing and D header filter/builder/chooser/context menus pending) — the phase table and recorded exceptions live in `docs/REACT-PARITY.md`. Depends on `react-inputs` (filter-row editors), `react-layout` (toolbar) and `react-overlay` (operator menu). Its `styles.scss` compiles the Angular grid's SCSS plus `packages/grid/src/lib/pager/pager.scss`, which the Angular pager also loads — one pager stylesheet, two render layers.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `react-tree-list`    | `packages/react/tree-list`    | `@oge-ui/react-tree-list`    | **React.** `<OgeTreeList>` over `@oge-ui/behavior`'s `OgeTreeListCore` — the tree model the Angular tree list was rewired onto (index, expansion polarity, ancestor-preserving filtering, lazy children, remote match discovery, recursive selection, paging, reparenting, export shape) — plus the grid engine. Builds on `@oge-ui/react-grid/foundation` (editing bridge, rx adapter, filter-builder editor) the way the Angular tree list builds on `@oge-ui/grid/foundation`; columns are `OgeGridColumnProps`. Secondary entry `/export-excel`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `react-charts`       | `packages/react/charts`       | `@oge-ui/react-charts`       | **React, commercial.** `<OgeChart>`, `<OgePieChart>`, `<OgePolarChart>`, `<OgeRangeSelector>`, `<OgeChartsConfigProvider>` and the `/export-image` entry over `@oge-ui/charts-engine` — the same view models the Angular charts draw, so `chart.scss` styles both. Inline JSX options go through a structural `useStable` so a hover render never rebuilds a 50k-point scene; wheel zoom uses a non-passive native listener (React's is passive). Not in the MIT `@oge-ui/react` umbrella.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `react-scheduler`    | `packages/react/scheduler`    | `@oge-ui/react-scheduler`    | **React, commercial.** `<OgeScheduler>` + `<OgeSchedulerConfigProvider>` over `@oge-ui/scheduler-engine`; composes `react-overlay` (popup, modal), `react-inputs` (navigator calendar) and `react-forms` (editor). Never in the MIT `@oge-ui/react` umbrella.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `react-pivot`        | `packages/react/pivot`        | `@oge-ui/react-pivot`        | **React, commercial.** `<OgePivotGrid>` (a `fields` array for the Angular children, a `ref` handle, `<OgePivotMessagesProvider>`, `/export-excel`) over `pivot-engine`'s core, compiling the Angular pivot SCSS verbatim. Depends on `react-grid` only for `useOgeGridStateStorage` — the storage seam the Angular pivot takes from the grid's `OGE_STATE_STORAGE`. Its reactivity adapter tracks dependencies per derived value (props enter as quiet input cells) instead of invalidating everything per render, because the pivot's data-dependent phase is one pass over every row and must not re-run on scroll. Not part of the MIT `@oge-ui/react` umbrella.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `react-gantt`        | `packages/react/gantt`        | `@oge-ui/react-gantt`        | **React, commercial.** `<OgeGantt>` over the same `OgeGanttCore` the Angular Gantt runs; task dialog on `react-overlay`'s modal + `react-forms`; `<OgeGanttConfigProvider>`; export entries take the `ref` handle. Never part of the MIT `@oge-ui/react` umbrella.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `react-oge`          | `packages/react/oge`          | `@oge-ui/react`              | **React umbrella.** Pinned deps on every `react-*` family, `export *` barrel (collisions resolved by explicit named re-exports) and one combined `styles.css`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `react-buttons`      | `packages/react/buttons`      | `@oge-ui/react-buttons`      | **React.** `OgeButton` + `OgeButtonGroup` on `@oge-ui/behavior`'s `OgeButtonPress` — the same machine the Angular button runs — plus `OgeDropDownButton` over `@oge-ui/react-overlay` (full family parity: lazy items, split mode, rememberLastAction, renderContent). Vite lib build (`index.js`/`index.cjs` + rolled-up `index.d.ts`), and `styles.css` compiled from the Angular package's SCSS, so there is no second stylesheet. Config arrives by context (`OgeButtonsConfigProvider`) instead of DI.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `dev-app`            | `apps/dev-app`                | —                            | Docs/demo site (port 4200, Tailwind v4). **One site for every framework** (ADR 0002): a global header switch picks the render layer, `FrameworkService.COVERAGE` is the single source of what exists where, and React demos mount inside Angular pages via `shared/react-host.ts`. React packages' docs live in their own page dirs (`pages/react-buttons/`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `dev-app-e2e`        | `apps/dev-app-e2e`            | —                            | Playwright (chromium) + `@axe-core/playwright`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

All component libs are buildable + publishable (ng-packagr via `@nx/angular:package`, APF partial-Ivy),
`publishConfig.access: public`, Angular `>=21.2.0 <24.0.0` peers, `sideEffects: false`. Versions are
tag-driven (`nx release`); don't hardcode them in docs.

## Platform layering (Angular + React)

The suite is growing a **React render layer beside the Angular one**, over a shared
framework-free substrate — the Kendo pattern (separate native implementations, shared
utilities and themes), with the shared layer pushed deeper, to component _behaviour_, the
way Zag.js does. Full rationale, rejected alternatives and the phase plan:
[`docs/adr/0001-multi-framework-strategy.md`](adr/0001-multi-framework-strategy.md).

Four layers, the first three single-sourced:

| Layer                   | Tag                 | Contains                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@oge-ui/core`          | `platform:agnostic` | Data: DataSource, filtering, grouping, pivot, virtualization arithmetic.                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `@oge-ui/behavior`      | `platform:agnostic` | Interaction + a11y: positioning, focus trap, the overlay Escape stack, scroll lock — and, as each family was split, the input/select/calendar machines, the layout/tabs/navigation cores, the form model + rule evaluator, the upload engine, the overlay tooltip/modal/toast cores and the whole grid engine (state slices, data core, column resolver, virtualizers, keyboard, persistence, deferred children, config + option vocabulary). Every machine takes an `OgeReactivityAdapter` (signals in Angular, a versioned store in React). |
| `@oge-ui/themes`        | `platform:agnostic` | The SCSS. **Not extracted yet** — still in `packages/grid/src/lib/styles/`; shared verbatim when it moves, because the styles are already global `.oge-*` classes.                                                                                                                                                                                                                                                                                                                                                                            |
| `packages/<name>`       | `platform:angular`  | Angular templates + bindings.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `packages/react/<name>` | `platform:react`    | React components. Published as `@oge-ui/react-<name>`; Angular keeps the unprefixed names.                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `tools/<name>`          | `platform:agnostic` | Build-time scripts (docs generators, `ng add` schematics). Framework-free like the rest of the substrate; only their specs are exempt, where @angular-devkit's Observable API forces rxjs.                                                                                                                                                                                                                                                                                                                                                    |

Three rules govern the split:

- **The shared layers are not reactive.** No shared signal library — engines are pure classes
  and view-model-returning functions; each framework owns its own reactivity (Angular
  `signal()`, React `useSyncExternalStore`). A common reactivity primitive would force a
  refactor of every existing Angular component, which is the cost this design exists to avoid.
- **Every project carries a `platform:` tag beside its `scope:` tag**, and the root
  `eslint.config.mjs` enforces the layering: `platform:agnostic` may depend only on
  `platform:agnostic` and bans `@angular/*` / `rxjs*` / `zone.js*` / `react*`; the two render
  layers may each depend on the substrate and never on each other. Nx applies **all** matching
  constraints, so these intersect with the per-package `scope:` rules rather than replacing
  them. (`bannedExternalImports` only classifies packages present in the project graph, so the
  `react` bans stay inert until React is installed — see the ADR's "Known gap".)
- **The extraction bar is the same as the existing one, one level up.** `Cross-package sharing`
  below says extract to `core` only what is non-trivial _and_ framework-free; `behavior` widens
  the second half from "pure data logic" to "pure interaction logic", nothing more. A machine
  that needs `TemplateRef`, DI or a framework lifecycle belongs in the render layer.
- **`core` keeps what it already has; `behavior` is where _new_ interaction logic lands.**
  Several of core's `util/` helpers are interaction logic by topic (`nav-index`, `type-ahead`,
  `toolbar-fit`, `split-sizes`, `slider-math`, `menubar-compact`, `drawer-mode`) and would sit
  in `behavior` if the packages were designed today. They are **deliberately not moving.** Both
  packages are `platform:agnostic`, so a consumer gains nothing from the reshuffle — while the
  move would break every published import path for pure taxonomy. Do not relitigate this;
  the split is by _date_, not by topic.

### React package template (per new React family)

`packages/react/buttons` is the template; the per-family definition of done
lives in [`REACT-PARITY.md`](REACT-PARITY.md).
The rules that exist because the pilot's audit found their absence breaking real
consumers:

- **Stateful machines take a reactivity adapter, never a framework
  primitive.** `packages/behavior/src/lib/reactivity.ts` defines
  `OgeReactivityAdapter` (`cell` + `derived`); a machine that needs state asks
  for one in its constructor. Each Angular package declares its own
  `SIGNAL_ADAPTER` (`signal()`/`computed()`) — `@oge-ui/behavior` may not
  import `@angular/core`, so there is nowhere shared to put it. Scheduling
  stays with the host: a core exposes `sync()` / `noteSnapshot()` and the host
  decides _when_, with `effect()` or `useEffect`. Where a core reads state that
  Angular would track (a DOM measurement pass), the Angular seam wraps the call
  in `untracked()` rather than the core knowing what tracking is.
- **The Figma plugin is generated from the tokens.** `tools/figma-tokens/build.mjs` bundles
  `src/plugin.ts` with the converted collection inlined and writes a deterministic zip, with fixed
  timestamps and no version line, to `apps/dev-app/public/figma/`. `docs-tools:llms` runs it after
  regenerating `tokens.json`, and `llms-check` fails on a stale zip. Figma's sandbox needs ES2017
  and has no network access.
- **React adapters for large data track dependencies.** `react-grid` and
  `react-tree-list` (`createGridRxAdapter`) and `react-pivot` record what each
  derived value read and recompute only when that changed. A global "version
  per write" adapter would recompute every derived value on each write, and a
  scroll is a write: 100 000 rows dropped to 26 fps. Props reach derived values
  through closures no cell sees. The host therefore calls
  `rx.invalidate(props, config, …)` every render, and the adapter invalidates
  only when one of those objects is new. `tools/benchmarks/grid-bench.mjs`
  measures the result, and `/benchmarks` publishes it.
- **The docs app compiles the whole workspace from source, so
  `@oge-ui/behavior` does not tree-shake there.** `tsconfig.base.json` maps
  every package to its source barrel, and a package's `sideEffects: false`
  only reaches a bundler through `node_modules` — so whatever the barrel
  exports lands in `dev-app`'s initial chunk, engine and all. That is why its
  `initial` budget is 1.1 MB and keeps growing with the shared layer; it says
  nothing about what an app installing `@oge-ui/inputs` from npm downloads,
  which is the per-package ESM build with its own `sideEffects: false`. Do not
  "fix" a budget breach by moving shared code out of the barrel — the barrel
  is the React layer's whole import surface (ADR 0001).
- **Published packages must tree-shake statement by statement.**
  `tools/tree-shake-check.mjs` (`@oge/source:tree-shake-check`, in CI and the
  release) bundles one-line imports from `dist/` with esbuild — through Angular's
  `JavaScriptTransformer` with `ngDevMode: false`, as `ng build` does — and with
  Rolldown, and fails when a sibling component survives or a probe passes its
  gzip ceiling. Module scope must stay free of anything a bundler cannot prove
  pure: no property reads of other constants (`X.adaptiveMode` → spell the
  value), no spreads or method calls (`[...].join()`, `Object.freeze()`) without
  `/* @__PURE__ */`, no `static` class fields (they compile to `static {}`
  blocks — use a module constant). React packages get their top-level
  `forwardRef` / `memo` / `createContext` calls annotated at build time by
  `tools/react-package/pure-annotations.mts` (in every React `vite.config.mts`);
  without it one imported component bundled the whole family. The engines build
  for ES2022 (`.swcrc`): lower targets turn spreads into `_extends()` calls and
  Unicode regexes into `RegExp()` calls, both of which pin their module. Add a
  probe when a family gains a component worth guarding.
- **Extract by the narrowest contract the concern needs.** The grid's column
  layout takes a four-field `OgeGridLayoutColumn`, not the host's full resolved
  column — the full column carries per-framework content slots (`TemplateRef`s,
  render props), and a narrow structural contract is what lets both layers pass
  their own type in unchanged.
- **Extract to `behavior` first, rewire Angular in the same change.** The React
  component may not carry logic the Angular one also has — and vice versa. The
  Angular component's existing specs passing unchanged is the proof.
- **StrictMode-safe machine lifetime.** A machine held in a `useRef` is
  destroyed by the effect cleanup and **revived on the effect's mount side**
  (`machine.revive()`): StrictMode runs cleanup → remount with the same
  instance still in the ref, and without the revive the component is
  permanently dead in every Next.js/CRA dev session. A `<StrictMode>`-wrapped
  spec is mandatory.
- **`'use client'` must survive the build.** Rollup strips module-level
  directives; the Vite config re-adds it via `output.banner`. Check the dist,
  not the sources — `npx nx run @oge/source:use-client-check` does, in CI
  (see "SSR and hydration").
- **The dist must be publishable.** The Vite
  config's `publishAssets` plugin copies `package.json`, `README.md`, `LICENSE`
  and `llms.txt` into the dist (Nx 24 no longer copies the manifest).
  Peers are exactly what the code imports (`react` — not `react-dom` unless it
  is actually imported).
- **SSR-safe by default.** `useIsomorphicLayoutEffect` instead of bare
  `useLayoutEffect` (client components still server-render), and first-paint
  attribute parity where the DOM-order effect can be approximated (see the
  group's `initialTabIndex`). Proven per family by
  `apps/ssr-smoke/src/react-hydration.spec.tsx` (Node render → StrictMode
  hydration); wall-clock output is gated on `useClientClock()`.
- **SSR-safe ids: React ids come from `useId()`.** Every DOM id a React
  component renders (ARIA `aria-controls` / `aria-labelledby` targets, panel
  and input ids) is derived from `useId()`, stripped to `[a-zA-Z0-9_-]` so it
  is valid in a selector and in `url(#…)`. Never `performance.now()`,
  `Math.random()`, `Date.now()` or a module-level counter: the server and the
  client compute different values, so hydration mismatches and the ARIA
  references point at nothing — and a counter shared across requests leaks
  render order between users. Keys of internal maps that never reach the DOM
  are exempt. A shared core that mints an id takes it as an option
  (`OgeAnchoredPanelCoreOptions.id`) so the React seam can pass a `useId()`
  one; the hydration spec catches a counter that reaches the markup.
- **Dev warnings in effects, off by default.** Warn from `useEffect`, never the
  render body; `isDevMode()` returns `false` when no `NODE_ENV` signal exists,
  so unshimmed production toolchains do not warn forever.
- **Styles are `@use` lines** pointing at the Angular package's SCSS — and the
  list must stay **complete**. Every SCSS partial of the Angular counterpart
  belongs in the React package's `styles.scss`; adding a component without its
  stylesheet ships an unstyled component that every gate passes (the inputs
  family shipped slider/color-box/calendar/date-box this way for one commit).
  When you add a component, `find packages/<family>/src/lib -name '*.scss'` and
  reconcile.
- **Docs previews inline that stylesheet.** The React demo components carry
  `styleUrl: '…/packages/react/<family>/src/styles.scss'` under
  `ViewEncapsulation.None`, so `dev-app`'s `anyComponentStyle` budget is sized
  for a whole package stylesheet, not an app component's (warning 88 kB since
  W8a took the React layout sheet to 68 kB and W8b `react-inputs` to ~80 kB;
  error 96 kB). Since W8d the React layout sheet is past that budget, so the
  layout demos inline `shared/react-layout-demo-base.scss` or their own
  entry's SCSS instead (see **Carousel, action sheet, list / data view and
  tile layout (W8d)**).
  Writing a rule in the React package is a defect.
- **Anything the first paint is judged on must be derived, not seeded in an
  effect.** Angular seeds state inside change detection and paints with it
  already applied; React's `useEffect` runs _after_ the first paint, so a value
  only an effect provides is absent in that frame. Where a11y depends on it,
  that frame is a real failure — the React tree view painted every row
  `tabindex="-1"` until its roving-focus effect ran, which made the virtualized
  tree a scrollable region with no keyboard access (axe
  `scrollable-region-focusable`) and produced an e2e flake that passed in
  isolation. Compute a `useMemo` fallback for the first paint and keep the
  effect for the state sync.
- **Generic React components need an explicit instantiation in the docs.**
  The demo modules build their trees with `createElement`, which cannot infer a
  component's type parameter from a props object — `createElement(OgeForm, …)`
  widens the model to `object` and every prop fails. Write
  `createElement(OgeForm<Employee>, …)` (a TS instantiation expression) and
  declare the model interface beside the demo. JSX — which is what the snippet
  shows the reader — infers it, so the snippet stays annotation-free.
- **A commercial family's engine lives in `@oge-ui/<family>-engine`, not in
  `behavior`** (ADR 0003 — `behavior` is MIT). The engine is dependency-free
  and declares its own reactivity contract, structurally identical to
  `OgeReactivityAdapter` (`packages/bpmn-engine/src/lib/reactivity.ts`), so
  either layer's adapter fits without an import. A core that handles DOM
  events types them **structurally** (`BpmnPointerInput`, `BpmnKeyInput`:
  the fields it reads plus `preventDefault`/`stopPropagation`) rather than as
  `PointerEvent`: React then passes its synthetic event unchanged, and a
  handler's `stopPropagation()` stops React's own propagation — passing
  `nativeEvent` instead would let a shape's pointer-down bubble into the
  canvas handler. React's `onWheel` is passive, so a zoom gesture that must
  `preventDefault` is a native `{ passive: false }` listener. A core
  constructed during render subscribes only to objects it owns (its command
  stack); document listeners wait for `revive()`, so the instance StrictMode's
  double render throws away leaks nothing.
- **Native `change` commits stay native.** Where the Angular template commits
  on `(change)` (blur/Enter — one undoable command per edit), the React field
  is uncontrolled, synced from the model in a layout effect, with a native
  `change` listener (`packages/react/bpmn/src/lib/native-field.tsx`). React's
  `onChange` is the `input` event and would commit per keystroke.
- **A React family has more than one shared file.** Splitting a family's
  components across parallel authors is only safe if every file more than one
  of them writes is either append-only or owned by a single author. Besides
  `src/index.ts`, the per-family `*-config.tsx` (the context providers) is
  shared by **every** component in the family — a whole-file write of it
  silently deletes the siblings' providers, and the failure surfaces far away
  as `useOgeXConfig is not a function` in specs that look unrelated (the
  navigation family lost five providers to exactly this). Name each shared file
  explicitly when parallelizing, require re-read-then-`Edit`, and keep the
  cross-cutting files — the docs manifest, `FrameworkService.COVERAGE`, the
  routes, `REACT-PARITY.md` — with one owner.

## Licensing (open-core)

Everything is MIT **except `packages/pivot`, `packages/bpmn`,
`packages/scheduler`, `packages/gantt`, `packages/kanban`,
`packages/charts` and the spreadsheet family** (ADR 0005; so far only
`packages/spreadsheet-engine`) — plus their framework-free engine packages
(`packages/<family>-engine`, ADR 0003) and their React render layers
(`packages/react/<family>`) — which are source-available commercial (free for
evaluation/development, paid for production — per-package `LICENSE`,
`"license": "SEE LICENSE IN LICENSE"` in their package.json). The MIT
packages carry a public "will remain MIT" commitment (root README) — never
move an MIT package or an existing MIT feature into the commercial tier.
New enterprise-oriented packages (e.g. charts) may be commercial; copy
bpmn's LICENSE when scaffolding one (pivot's carries a historical 0.5.0
MIT note — don't copy that). The `oge-ui`
umbrella is MIT-only and must **not** depend on or re-export commercial
packages — nor may the MIT `@oge-ui/react` umbrella. The one sanctioned
MIT → commercial edge is **type-level**: `@oge-ui/locales` (MIT, translations)
types its commercial slices with `import type` from the engines' message
interfaces. The build erases those imports, the engines are optional peers of
the package, and its `scope:locales` lint rule lists the engine scopes with
that comment — never import a _value_ from an engine there. The umbrellas
depend on `@oge-ui/locales`, not on any engine; their locale wiring
(`provideOgeLocale` / `<OgeLocaleProvider>`) covers the MIT families only, and
commercial families take `ogeMergeMessages(OGE_DEFAULT_<X>_MESSAGES, pack.<x>)`
through their own provider. A commercial family's
framework-free logic goes into its own `@oge-ui/<family>-engine` (a copy of
the family LICENSE, `platform:agnostic`, rollup like `core`), never into MIT
`behavior`; both render layers of the family depend on it (ADR 0003,
`packages/kanban-engine` is the first). Copy the family's LICENSE into both
the engine and the `react-<family>` package (adapting only the package name in
its header), list both directories in the root `LICENSE`, and rewire the
Angular package onto the engine in the same change. The root `LICENSE` lists the per-directory split.

**License keys (ADR 0004).** OGE UI Pro is sold per developer per year
(Polar as merchant of record since Lemon Squeezy wound down, one bundle for all seven families — the spreadsheet joined at
the same price, ADR 0005). A key is
`OGE1.<payload>.<signature>` — Ed25519 over base64url JSON — verified
**offline** in `@oge-ui/core` (`packages/core/src/lib/license/`) against the
embedded public key; the private key lives outside the repo
(`~/.oge-license/private-key.pem` locally, `OGE_LICENSE_PRIVATE_KEY` on Vercel). The store side —
product shape (one-time purchase with a seat-based price; subscription renewals would not yield a
new dated key), Vercel variables and the go-live steps — is `docs/POLAR-SETUP.md`;
`node tools/license/check-store.mjs` verifies the setup and can run a real claim before deploying.
`api/license/checkout.mjs` opens a Polar checkout for the chosen seats;
`api/license/webhook.mjs` (Polar `order.paid`, Standard Webhooks signature) emails the key through
Resend the moment an order is paid; it and `claim.mjs` share `api/license/_polar.mjs`, so both issue
the same key for the same order. Sandbox orders exist only behind `POLAR_SERVER=sandbox` and a
sandbox token, so production never issues a key for one.
Rules:

- Every root component of a commercial family calls its engine's
  `ogeCheck<Family>License()` on start — Angular in the constructor, React in a
  `useEffect(() => …, [])` as the first hook. A new commercial component (or a
  new secondary entry with one) adds the same call; the hook lives in the
  engine so the check stays in commercial code and MIT `core` only verifies.
- Without a valid key on a production host: one `console.warn` per family and
  a single fixed corner link (`.oge-license-watermark`, inline styles, set
  through CSSOM so a strict `style-src` CSP allows it). The component always
  works in full — never degrade or block functionality. Development hosts
  (`ogeIsLicenseExemptHost`) and jsdom / happy-dom runs get nothing, so unit
  tests never see the notice.
- Perpetual fallback: a key covers releases dated on or before its `expires`.
  The release day is `OGE_RELEASE_DATE` in `release-info.ts`, **generated** by
  `docs-tools:llms` from the dated `## <version> — <YYYY-MM-DD>` CHANGELOG
  heading — dating the changelog entry is part of cutting a release.
- Keys are issued by `api/license/claim.mjs` (Vercel function: order number +
  email → Polar API → signed key) and by hand with
  `node tools/license/issue.mjs`; both share `tools/license/sign.mjs`.

## New package checklist

Scaffold by copying `packages/tree-list`'s config file set and renaming:
`project.json` (prefix `oge`, tags `["scope:<name>"]`, `@nx/angular:package` build, `nx-release-publish`,
`release.version` git-tag block), `package.json`, `ng-package.json` (`dest: ../../dist/packages/<name>`,
`entryFile: src/index.ts`), `tsconfig.json` / `tsconfig.lib.json` / `tsconfig.lib.prod.json`
(`compilationMode: "partial"`) / `tsconfig.spec.json`, `vite.config.mts` (vitest, jsdom,
`setupFiles: ['src/test-setup.ts']`), `eslint.config.mjs`, `src/test-setup.ts` (4 lines, identical everywhere),
`src/index.ts` barrel.

Then register in **four** places:

1. `tsconfig.base.json` → `"@oge-ui/<name>": ["./packages/<name>/src/index.ts"]`
2. `nx.json` → `release.projects` array
3. root `eslint.config.mjs` → `depConstraints`: add `scope:<name>` entry and allow it from `scope:app`.
   `project.json`'s `tags` must carry **both** a `scope:` and a `platform:` tag — see
   **Platform layering** above; a project with no `platform:` tag is unconstrained and silently
   escapes the layering rules.
4. root `README.md` package table (+ `ROADMAP.md` if feature-tracked)
5. `tools/docs-tools/lib/manifest.mjs` → `PACKAGES` entry, and `"assets": ["llms.txt"]` in
   `ng-package.json` (see **Machine-readable docs** below). `nx run docs-tools:llms` warns about any
   package folder missing from the manifest, so this step cannot be forgotten silently.

There is **no test target in project.json** — `@nx/vitest` infers it from `vite.config.mts`.

Every `vite.config.mts` / `vitest.config.mts` resolves workspace imports with
`resolve: { alias: workspaceAliases() }` from `tools/vite/workspace-aliases.mts`, which turns every
`tsconfig.base.json` path into an alias. Do not use Vite's native `resolve.tsconfigPaths`: it only
rewrites files some tsconfig `include`s, so secondary entry points (`packages/grid/foundation/src`, …)
fail to resolve `@oge-ui/*` under vitest. (Nx 24 removed `nxViteTsPaths` and `nxCopyAssetsPlugin`;
ng-packagr and the React `publishAssets` plugin copy package.json/README/LICENSE/llms.txt.)

### Per-component entry points (`@oge-ui/inputs/*`, `@oge-ui/layout/*`, `@oge-ui/buttons/*`)

A family whose components are used independently ships one **secondary entry point per component**
(`packages/<pkg>/<component>/ng-package.json` + `src/`), with the primary `@oge-ui/<pkg>` entry
re-exporting the exact public list from them. Why: every entry point is one FESM module and esbuild
code-splits at module granularity, so when two lazy chunks use different parts of one monolithic
family, the _union_ lands in the eager shared chunk. Measured on a one-grid CLI app: splitting
inputs and layout took the initial JS from 913 KB to 704 KB.

- Library packages import siblings from the component entry (`@oge-ui/inputs/text-box`), never from
  the primary; apps and docs may use either. `rewrite_imports`-style tooling keys off the primary
  index, so keep its `export { … } from '@oge-ui/<pkg>/<entry>'` statements explicit (no `export *`).
- The docs site's **eager shell** (`app.ts`, `shared/*`) imports component entries only. One
  `import { OgeSelectBox } from '@oge-ui/inputs'` in `app.ts` (the version menu) put every inputs
  entry into the initial bundle — 861 KB → 1.29 MB; the `dev-app` budget (error at 1 MB) is the
  guard. Lazy demo pages may use the primary, as consumers do.
  Even one entry is a lot. The select-box entry imports the `@oge-ui/overlay` primary barrel.
  Workspace sources compile as app code, so their component classes (`static ɵcmp = …`) are
  never tree-shaken, which means every overlay component and most of `behavior` rode along.
  G5a's popover and window took the initial bundle to 1.01 MB this way. The header's two
  selects (version, theme) now render inside `@defer (on idle)` with fixed-size placeholders,
  and the initial bundle dropped to 438 KB. Keep every library component out of the eager
  shell's templates unless it is deferred.
- Code shared between sibling entries lives in a base entry (`@oge-ui/inputs/field`,
  `@oge-ui/layout/element-attrs`) and is exported there under a "shared with sibling entry points"
  comment — reachable, but deliberately absent from the primary's public list.
- The entry graph must stay acyclic (ng-packagr builds entries in dependency order); specs may import
  siblings by relative path because they are not part of the build.
- `tsconfig.base.json` maps `@oge-ui/<pkg>/*` → `./packages/<pkg>/*/src/index.ts`; `tsconfig.lib.json`,
  `tsconfig.spec.json` and `vite.config.mts` include `*/src/**` alongside `src/**`. SCSS token paths
  from an entry are three levels deep (`@use '../../../grid/src/lib/styles/tokens'`).

## Cross-package sharing (what gets extracted vs. copied)

Sibling component packages (tabs, layout, …) grow the same shapes. The rule:

- **Extract to `@oge-ui/core` only what is non-trivial _and_ framework-free.** Core cannot import Angular
  (lint-enforced), which is the right filter — it keeps the shared layer to pure logic that can be unit
  tested on its own. Currently: `runAsyncGuard` (`util/async-guard.ts` — the veto pipeline where a boolean
  settles synchronously, a promise reports pending, and throw _and_ reject both mean veto),
  `stepEnabledIndex` / `edgeEnabledIndex` (`util/nav-index.ts` — arrow and Home/End math with wrapping and
  disabled-skipping) and `createTypeAheadBuffer` / `matchByPrefix` (`util/type-ahead.ts`, folding through
  `foldText` so matching is locale- and accent-insensitive) and `normalizeSplitTracks` /
  `resizeSplitAt` / `splitSeparatorRange` (`util/split-sizes.ts` — the splitter's two-unit pane math:
  `fr` shares normalized to 100 next to fixed-pixel tracks, a two-neighbour delta clamped by both
  panes' bounds, and the APG separator value triple) and `fitToolbarItems` (`util/toolbar-fit.ts` —
  which toolbar entries fit and which collapse into the overflow menu, given measured sizes and an
  `'auto' | 'always' | 'never'` policy each; a non-positive container size means "not measured yet"
  and everything stays inline, which is what keeps jsdom specs deterministic).
  Consumed by tabs, layout and navigation.
  Reach for an existing engine before writing one: `packages/navigation`'s tree view needed **no** new data
  code because `lib/tree/` (index, nested flatten, filter modes, tri-state cascade) was already there from
  tree-list. Note the flip side — do not force a kernel helper where it does not fit: the tree's
  `loadChildren` deliberately avoids `runAsyncGuard`, because that models a veto (rejection = "no") and
  would swallow the error a failed fetch has to report.
- **Copy the Angular-shaped conventions**; do not build a shared `@oge-ui/foundation`. These are 4–15 line
  idioms whose types differ per component, so a generic base would trade a little duplication for awkward
  `TemplateRef` generics and a permanent public npm surface for internal plumbing. The three to copy:
  1. **Descriptor merge** — a `computed()` producing `[...fromChildren, ...fromItems]` (children first,
     ButtonGroup precedent), each source filtered by `visible` and given a stable `id` (`key` ?? a per-source
     auto id, distinct prefixes so the two namespaces cannot collide).
  2. **Cancelable pipeline** — build the `-ing` event with `cancel: false`, `emit()` it, re-read `cancel`,
     bail; then guard, then commit, then emit the past-tense event. Guards run _after_ the pre-event.
  3. **Config/messages** — per-package `InjectionToken` + `provideOge<X>Config()` shallow-merging `messages`,
     overlaid per instance by a `[messages]` input in a `mergedMessages` computed.
- A **component-level template slot** queried with `contentChild(X, { descendants: false })` applies to
  `items`-mode entries only; a slot that is really container chrome (e.g. the accordion's toggle icon) may
  fall back for declarative children too — say which in the TSDoc.
- **A render layer's family may build on a sibling's foundation entry.** The
  Angular tree list imports `@oge-ui/grid/foundation`; the React tree list
  imports `@oge-ui/react-grid/foundation` (editing bridge, reactivity adapter,
  filter-builder editor). Such an entry is reachable but deliberately not part
  of the sibling's primary barrel — apps never need it. The data model itself
  still lives in `behavior` (`OgeTreeListCore`), never in a foundation entry.
- **Live announcements go through `OgeLiveAnnouncerCore`; components never create their own live
  regions.** `@oge-ui/behavior`'s `OgeLiveAnnouncerCore` (`lib/a11y/live-announcer.ts`) owns one
  polite and one assertive visually hidden `aria-live` region per document
  (`.oge-live-announcer[data-oge-live-announcer]`, deliberately no `status`/`alert` role — the
  e2e suite and consumers use `getByRole('status')` for page status messages). It touches no DOM
  until the first `announce()` and is inert without a document (SSR); it writes clear-then-set
  after a delay (latest wins inside the window — the debounce bursts need), drops the identical
  message inside a second, and clears after a few seconds so a repeat is heard again;
  `inertModalBackground` skips the regions. The Angular seam is `OgeLiveAnnouncer`
  (`providedIn: 'root'`) in **`@oge-ui/overlay`** — the lowest Angular package every announcing
  family already depends on (grid, tree list, toast, Gantt, uploader, scheduler, kanban), since
  `behavior` cannot import Angular and the suite has no Angular base package; the React seam is
  `useOgeLiveAnnouncer()` in `@oge-ui/react-overlay`. Specs read the shared region
  (`[data-oge-live-announcer="polite"]`) after the write delay, never a component-local element.
  The grid family's rules (what changed → which `OgeGridMessages` `*Announcement` pattern, when a
  filter count is safe to speak) are `OgeGridAnnouncements`, shared by both grids and both tree
  lists, opt-out via `announcements` (input/prop + config). Recorded exceptions: `bpmn` and
  `charts` keep component-local regions because their engines are dependency-free by design;
  `kanban` and `scheduler` regions are pending migration; visible text that is itself live
  (pagination indicator, field subscript, scheduler period title) is content, not an announcer
  region.
- **Compact editors wire their own error semantics.** Grid / tree-list cell editors render
  without a subscript, so `OgeCellEditor` (both layers) renders the error text visually hidden
  beside the control and calls `syncOgeEditorErrorAria` (`@oge-ui/behavior`): `aria-invalid`,
  `aria-errormessage` and an `aria-describedby` entry pointing at it, taken back exactly when
  valid. Ids are a per-instance counter in Angular and `useId()` in React.
- **Drag interactions use `beginPointerGesture`; there is no HTML5 drag and drop in `packages/`.**
  `@oge-ui/behavior`'s `lib/gesture/` is the one pointer machine: `beginPointerGesture` (3px
  threshold, pointer capture, document listeners, capture-phase Escape, blur/`pointercancel`
  cancel, a single `finish`, optional click suppression), the touch rules — `longPress` (a touch
  pointer only arms after a hold without moving past the threshold; moving earlier abandons the
  gesture so the page scrolls), `touch-action: none` on the source while armed (restored after) and
  `prepareTouchDrag()`, the one non-passive document `touchmove` guard that blocks panning only
  while a touch gesture is armed (Chrome decides at `touchstart`, so components with touch drags
  call it once on mount) — plus `createAutoScroller` (edge auto-scroll, the quadratic
  `ogeEdgeScrollVelocity` ramp) and `beginPointerDragDrop` (hit-testing with `elementFromPoint`
  through a consumer `resolve()`, a ghost preview, auto-scroll, re-hit-test after each scroll
  frame). `draggable`, `dragstart`, `dragover` and `drop` never fire for touch, cannot be cancelled
  with Escape and draw a ghost the page cannot style, so a new drag never uses them. The **one
  exception is file drops from the OS** (`upload`'s drop zone, `dataTransferHasFiles`): only HTML5
  DnD carries files. Rules every drag follows:
  - **The pointer drop runs the keyboard command.** `resolve()` maps the hit to what the
    keyboard alternative already takes (a column id, a row key + tree position, an area + insert
    index) and `onDrop` calls the same method (`columns.reorder`, `commitRowMove`, `applyDrop`,
    `grouping.move` via `ogeMoveGroupingTo`, `moveFieldTo`) — pointer, touch and keyboard emit
    identical events, and the specs compare them. The grid family's target resolution is shared in
    `grid-pointer-drag.ts` (`resolveOgeHeaderDropTarget`, `resolveOgeRowDropIndex`,
    `resolveOgeAttributeTarget`, nested-grid-safe `ogeOwnedClosest`, `isOgeDragExcludedTarget`
    for buttons/inputs/the resize separator inside a draggable source).
  - **Touch: handles drag at once, everything else after a long press.** A dedicated handle
    (row drag handle, column resize separator) declares `touch-action: none` in CSS and passes
    `longPress: 0`; a source that must stay scrollable at rest (headers, chips, chooser rows,
    kanban cards and column headers, Gantt bars, scheduler appointments) keeps the house
    `OGE_LONG_PRESS_DELAY` (300 ms).
  - **Engine packages.** `kanban-engine`, `gantt-engine` and `scheduler-engine` depend on
    `behavior` and keep their exported names as thin wrappers (`beginKanbanGesture`,
    `beginGanttGesture`, the scheduler's `beginPointerGesture` — `preventDefault: false`, so a
    press still focuses). `charts-engine` (published dependency: `core` only; `behavior` is an
    optional peer reached solely by `/export-pdf` for the PDF font registry) and `bpmn-engine`
    (no dependencies) are dependency-free by design and keep their local gesture twins: zoom/pan
    and the modeler's canvas tools need neither the long press nor drop hit-testing, and
    taking `behavior` for one function would change their published dependency stance. Keep the
    twins' cancel rules in step with `pointer-gesture.ts`. The charts twin follows only the
    pointer that started it (a second finger never jerks a drag), returns a `cancel()` handle,
    and pairs with `createChartPinchTracker` for two-finger pinch-zoom / pan: the plot feeds it
    every touch `pointerdown`, and the second finger cancels the one-finger gesture.
- **Exports run on one model; the file builders never read a component.** `@oge-ui/behavior`'s
  `lib/grid/grid-export.ts` defines it: `OgeExportColumn` carries the on-screen layout facts
  (`width` px, `alignment`, `pinned`, `bandCaption`), and `OgeExportData.items` is the ordered list
  of lines — `data` rows at their group / tree depth, `group` headers worded like the on-screen
  group row, `groupFooter`s for footer-position summaries (and a tree's per-parent recursive
  summaries, emitted after the parent's subtree) and the `total` row, each summary typed with its
  formatted `text` and `label`. The grids build it with `ogeGridExportItems` /
  `ogeGridExportLoadOptions` (group fields lead the sort so groups come out in screen order;
  totals come from the source when it summarizes itself), the tree lists with
  `OgeTreeListCore.getExportData(columns, messages, { summaryText })`. `/export-excel` and
  `/export-pdf` are pure builders over that model — merged band headers, freeze panes from the
  header rows and left-pinned columns, outline levels with `summaryBelow: false` (headers sit above
  their rows), `SUBTOTAL(9/1/5/4/3, range)` formulas that ignore nested subtotals, the PDF header
  repeated per page and page chrome drawn after layout so the footer knows the page count.
  **PDF text is WinAnsi unless a font is embedded**: jsPDF's built-in Helvetica cannot draw Turkish
  `ğ ş ı İ`, Central European, Greek or Cyrillic letters. Every PDF builder (grid, tree list,
  pivot, Gantt) takes `font: OgePdfFont` and falls back to the one registered with
  `setOgePdfDefaultFont()` (`@oge-ui/behavior`, `lib/export/pdf-font.ts` — jsPDF-agnostic, so the
  barrel pulls no PDF code); missing bold/italic faces map to the regular face so a bold header
  never drops back to Helvetica, and `warnOgePdfUnicode` warns once when such text is exported
  without one. The docs demos register Noto Sans (`public/fonts`, SIL OFL) lazily on the first
  export through `shared/pdf-font.ts`. CSV keeps its UTF-8 BOM and XLSX is Unicode by format.
  Styling
  is one value-level seam, `cellStyle(args)` → `OgeExportCellStyle`, reaching every line; the data
  cell's `customizeCell` stays the value override and gains a mutable `style`. It runs for data
  cells only, so existing customizers that read `row` keep working. A grid feature that changes
  what a cell looks like (conditional formatting) exports by returning the same style from
  `cellStyle` — never by teaching a builder about the feature. The pivot's PDF builder lives in
  `pivot-engine` (commercial) and reuses behavior's page helpers (`createOgePdfDocument`,
  `ogePdfLayout`, `applyOgePdfPageChrome`, `ogePdfCellStyles`).
- **Chart depth runs in the engine; render layers draw generic primitives.** Analytic series
  (`waterfall`, `boxPlot`, `histogram`, `pareto`, `indicator`) are a data-stage derive pass
  (`series-derive.ts`): it rewrites points (`value`, `extra`, `outliers`, `kind`), supplies
  waterfall base/top through the same `stacks` slot the stacked series use, fits trendlines and
  applies `customizePoint` last so hooks see derived values. The scene then emits only generic
  marks per series — `bars` (with `color`/`stroke`/`cls`), `candles`, `markers`, `segments`
  (OHLC ticks, whiskers, medians, connectors, reference levels), `dots`, `extraPaths` (bands,
  trendlines, signal and pareto lines) and `labels` — so a new analytic type needs no render-layer
  change. Data labels are placed by `data-labels.ts` and resolved once per chart
  (`resolveChartLabels`: clip into the plot, then `hide`/`shift`/`none`); they never touch the sr
  table. Colour is never the only channel: `customizePoint`'s `description` and the waterfall kind
  words (`messages.values`) are appended to value texts. Text fills that depend on a mark colour use
  `style` bindings (CSS classes would beat a `fill` attribute). All of these marks are in the
  frame's logical coordinates (argument along x, value along the pane's y), so rotation and panes
  apply to them for free; data labels alone are counter-rotated with `cartesianLabelTransform` and
  anchored with `cartesianDataLabelAnchor` (inside labels stay centered), and the overlap pass
  measures in logical space. Indicators take a pane like any series (`pane: 'rsi'`); the pareto
  implicit 0–100% scale spans the series' own value axis so it stays in its pane. Export: JPEG/PNG share
  `rasterizeChartSvg`; PDF embeds that PNG under real-text headings drawn with
  `resolveOgePdfFont` (so `setOgePdfDefaultFont` applies); `print()` writes the serialized SVG into
  a hidden iframe with a print stylesheet.
- **Pivot ↔ charts binding is plain data.** The commercial pivot packages must not depend on
  `@oge-ui/charts`: `pivot-engine`'s `toChartSeries(result, options)` (and `getChartData()` on both
  grids, generic over the series `type` so `'bar'` stays a literal the charts' series type accepts)
  returns a `{ dataSource, series }` pair shaped like the charts' inputs, and the app wires
  `resultChange` / `onResultChange` to re-read it. Calculated fields are a post-pass over the
  materialized `PivotResult` (`applyPivotCalculatedFields`, reusing core's `applyDisplayModes`),
  member filters a pre-pass over the rows (`applyPivotMemberFilters`) — neither touches the MIT
  aggregation engine in `core`.
- **Tree-list remote filtering has a server contract, not a client fallback.** With
  `remoteOperations.filtering` (full load mode) `ogeTreeDataSource` passes `filter` / `searchText`
  through and `source.distinct(field, { filter })` serves the header-filter values; the source
  must answer with every match **plus all of its ancestors**, flat. The core then skips its own
  predicate (re-filtering could hide an ancestor the server kept for a reason it alone knows) and
  opens every loaded branch. Lazy trees keep their client-driven discovery (`syncRemoteFilter`).
  Summaries (`summary.totalItems` / `recursiveItems`) aggregate the filter-visible rows at every
  level, collapsed branches included — `OgeTreeListCore.totalSummaries` / `recursiveSummaries`.
- **Keyboard context menus** on grid-like components use `@oge-ui/behavior`'s grid-context-menu helpers
  (`isOgeContextMenuKey`, `ogeContextMenuKeyTarget`, `OgeContextMenuEcho`): handle the Menu key /
  Shift+F10 in `keydown`, anchor at the focused cell (header cells carry `data-colid`, body rows
  `data-rowindex`), and let every pointer handler call `echo.swallow(event)` first. Context-menu event
  payloads carry `source` and the originating `event`.
- **Declarative children + a programmatic twin.** Anything consumers declare as content children must also
  be accepted as plain data (`[columns]="OgeColumnDef[]"` ↔ `<oge-column>`): content queries never see
  children projected through a wrapper component's `<ng-content>`, so without the data form nobody can
  wrap the component. Build the data form into the same signal surface the directive exposes
  (`ogeColumnFromDef`) so there is one read path.
- **Optional heavy dependencies go behind `@defer`.** A template branch that only some consumers reach
  (the grid's form/popup editors → `@oge-ui/forms` and its tabs/upload/navigation cone) renders inside
  `@defer (on immediate)` with a `@placeholder`, and the deferred symbol must not be referenced eagerly
  anywhere else in the file. Measure with a CLI app, not by reading the FESM: esbuild splits at module
  granularity, so a package needed both eagerly and lazily lands whole in the eager shared chunk.

## Component authoring rules

Every component in every lib follows all of these (see `packages/grid/src/lib/pager/pager.ts` for the
smallest complete example):

- Standalone (implicit — no `standalone: true`), `changeDetection: ChangeDetectionStrategy.OnPush`,
  `encapsulation: ViewEncapsulation.None`.
- **Signals only**: `input()`, `input.required()`, `model()` (two-way), `output()`, `computed()`, `signal()`,
  `effect()`, `afterRenderEffect()`, `afterNextRender()`, `viewChild()` / `contentChild()` / `contentChildren()`.
  **Never** decorators (`@Input`, `@Output`, `@ViewChild`, `@HostBinding`, `@HostListener`).
- Host bindings go in the decorator `host` object:
  `host: { class: 'oge-button', '[class.oge-disabled]': 'disabled()' }`.
- New control flow only: `@if` / `@for (…; track …)` / `@switch`. `NgTemplateOutlet` is the only
  `@angular/common` import in use.
- Class names: `Oge<Name>` with **no** `Component`/`Directive` suffix (`OgeGrid`, `OgeColumn`, `OgeButton`).
  Selectors: `oge-<kebab>` elements, `[oge<Camel>]` attribute directives. Renderless config directives
  (e.g. `oge-column`) use element selectors with an inline eslint-disable.
- Members: `readonly` fields, `protected` for template-only, `private` internals. TSDoc (1–3 sentence,
  no `@param`) on every public member; class-level JSDoc carries a runnable HTML snippet.
- Zoneless-ready: no `NgZone` assumptions; callbacks only set signals / emit outputs.
- **Secondary affordances inside an interactive header** — two cases, pick by the parent's role:
  - Inside a **composite-widget role** (`role="tab"`, `option`, `treeitem`, `gridcell` headers…) axe fails a
    focusable child as `nested-interactive`. Render the affordance as an `aria-hidden` `<span>`, resolve its
    clicks from `event.target.closest('.oge-x')` in the parent's handler, and give the parent a keyboard path
    advertised via `aria-keyshortcuts` (see `packages/tabs`' close ✕ / Delete).
  - When the header is a **plain `<button>`** (the APG accordion shape: title in a `<button>` wrapped in a
    heading), the button carries no composite role, so the fix is simply to put the action _outside_ it —
    a real `<button>` sibling in the header row. It is natively Tab-reachable, needs no `aria-keyshortcuts`,
    and the widget's arrow navigation only visits the toggles (see `packages/layout`'s
    `[ogeAccordionHeaderActionsTemplate]`). Prefer this whenever the role allows it.
  - The composite case also covers **state**, not just actions: a tree's checkbox cannot be a real
    `<input>` inside `role="treeitem"`. Put the state on the row itself (`aria-checked`, incl. `mixed`)
    and render an `aria-hidden` glyph — see `packages/navigation`'s `.oge-tree-view-check`.
- **Not every APG pattern uses a roving tabindex.** The accordion pattern deliberately does not: all header
  buttons stay `tabindex="0"` and only Enter/Space/Tab are required. Arrow/Home/End/type-ahead (and
  `Ctrl+PageUp/PageDown`, handled on the host so they work from inside panel content) are an opt-in
  enhancement. The treeview pattern is the opposite — exactly one node in the Tab sequence. Check the
  actual pattern before copying (or omitting) tab-strip focus machinery.
- **Bind `[tabindex]`, not `[attr.tabindex]`, on a roving-tabindex row, and put the `(keydown)` on the same
  element as the `(click)`.** `@angular-eslint`'s `interactive-supports-focus` and
  `click-events-have-key-events` cannot see through `[attr.…]` or an ancestor handler, and will fail an
  otherwise correct widget (see `tab-strip.ts` and `tree-view.ts`).
- **Recursion has two shapes; pick by what repeats.** A standalone component **may list itself in its
  own `imports`** and render its own selector — verified against Angular 22, and what
  `packages/layout`'s splitter uses for nested panes, because each level is a real splitter with its
  own separators, gestures and outputs. When the repetition is only markup, keep it to a
  self-outletting `<ng-template>` instead (`packages/forms`' `#nodeList`, which recurses for nested
  groups without a second component instance). Neither needs `forwardRef`.
- **A composite widget may render a flat DOM.** Where the structure is expressed with `aria-level` /
  `aria-posinset` / `aria-setsize`, the APG does not require nested containers — and a flat list is what
  makes windowed rendering possible at all. `packages/navigation`'s tree renders one `role="treeitem"` per
  visible node with no nested `role="group"`, which is why it can virtualize; core's `flattenTreeData`
  already emits `level`/`posInSet`/`setSize` for exactly this.
- **Every drag has a keyboard and single-pointer twin (WCAG 2.1.1 / 2.5.7)** that runs the _same_
  commit path and fires the _same_ event as the pointer drop, announces the result in a permanent
  polite live region (`.oge-sr-only` + `aria-live`, text from the messages catalog) and keeps the
  focus on the moved item. The decisions are shared, not re-derived per layer: the grid family's
  scheme lives in `@oge-ui/behavior`'s `grid-keyboard-moves.ts` (header `Alt+←/→` resize — 10px,
  `Shift` 1px — and `Ctrl+Shift+←/→` move; `Ctrl+↑/↓` row move; tree `Ctrl+→/←` indent/outdent;
  group chips `Ctrl+←/→` + `Delete`; chooser `Ctrl+↑/↓`), horizontal keys are visual and mirror
  in RTL through `resizedColumnWidth`'s direction rule. Advertise the keys with
  `aria-keyshortcuts`. A resize handle is a focusable `role="separator"` (`tabindex="-1"`,
  `aria-valuenow/min/max` in px, APG window-splitter keys) with `touch-action: none`. The pointer
  side of every drag is `beginPointerDragDrop` (see **Cross-package sharing**), never HTML5 DnD.
- **A header that contains named controls is labelled by its caption** (`aria-labelledby` → the
  caption span, ids from a per-instance prefix — `useId()` in React): name-from-content would
  otherwise fold the separator's and filter button's labels into the column name
  (`City Resize City Filter values`).
- An expanded panel the user may not collapse gets **`aria-disabled="true"`, never the `disabled`
  attribute** — it has to stay focusable (APG accordion).
- Generics where rows are involved: `OgeGrid<T extends object = Record<string, unknown>>`.
- **Two Signal Forms facts a component that hosts editors must know** (both verified against
  `@angular/forms/signals`, not assumed):
  1. When `[formField]` is on an element, the `FormField` directive **writes `disabled` / `readonly`
     / `required` / `min` / `max` itself and overwrites any template binding of the same input**. So
     never bind those alongside `[formField]` — express them in the schema (`disabled()`,
     `readonly()`), or apply form-level disabling with a `<fieldset disabled>` wrapper. Angular
     cannot apply a directive conditionally, which is why `packages/forms`' editor template carries
     its `@switch` twice (one `[formField]` arm, one `[formControl]` arm).
  2. `FieldTree<T>` is **invariant** in `T` (its `FieldState` holds a `WritableSignal<T>`), so Angular
     cannot infer a component generic from an `input<FieldTree<T>>` position — it falls back to
     `any`, and `FieldTree<any>` resolves to the _compat_ field state that no real tree satisfies.
     Accept a **structural alias naming only the members you use** with the value type erased
     (`packages/forms`' `OgeFormFieldTree`), not `FieldTree<any>`.
- Reactive-forms state is **not reactive**: `AbstractControl.invalid` / `.touched` are plain
  properties, so a `computed()` over them never re-runs. Bridge `control.events` into a revision
  signal and read it inside the computed (`packages/forms`' `controlRevision`, and the grid's
  editing model hit the same thing).

- **Development warnings are coded.** Library code never calls `console.*` (the root ESLint
  `no-console` rule enforces it outside `util/dev-warnings.ts` and the license notices). A warning
  is an entry in `@oge-ui/core`'s `OGE_DEV_WARNINGS` (`OGE####`: title, packages, cause, fix — 1xxx
  core, 2xxx overlay/security/export, 3xxx component configuration) plus an
  `ogeDevWarn(code, detail, { once?, level? })` call (re-exported by `@oge-ui/behavior`). The helper
  prefixes the code, appends `https://www.ogeui.com/guides/dev-warnings#<code>` and stays silent in
  production (`ngDevMode`, else `NODE_ENV` `development` / `test`). The guide page and the
  `llms-full.txt` table render the registry; gate effects that exist only to warn on
  `ogeIsDevMode()`.

- **Filters follow the published contract.** `@oge-ui/core`'s `OGE_FILTER_OPERATORS` defines every
  `FilterOperator` (operand shape, meaning, blank-cell rule, reference SQL); `/guides/filter-contract`
  and `llms-full.txt` render it and `@oge-ui/core/filter-vectors.json` carries the test vectors a
  server can run. A new operator is a registry entry, an evaluator case, an OData case, vector cases
  (the spec fails while an operator has none) and labels in every locale pack. Never test for
  "valueless" operators by name — use `ogeFilterOperatorTakesValue`. Expressions a UI builds avoid
  `not` over nullable fields (spell the `isnull` branch out) so SQL / OData servers return the same
  rows; menus offer `isblank` and send `isnull` for typed columns (`ogeWireFilterOperator`).
  A new operator also needs a case in the two server adapters:
  - `packages/server/src/lib/sql.ts` (`Builder.leaf`);
  - `packages/server-dotnet/Oge.Data/OgeQueryable.cs` (`Builder.Leaf`).

  Their tests run the vectors against SQLite, LINQ to Objects and EF Core, so a missing case fails.

- **Server adapters keep every leaf two-valued.** Each condition spells out its null branch
  (`f IS NOT NULL AND …` / `f IS NULL OR …`), so `NOT` stays a true complement in SQL.
- **Count `?` parameters once per use.** In `?`-placeholder dialects a value used twice
  (search patterns, bucket widths) is pushed twice, and each part of a statement is built in the
  order it appears in the text.
- **.NET calendar buckets group by date parts.** They group by `OgeDateKey` (a `record`, so LINQ to
  Objects compares by value) and rebuild the date in the final projection: SQLite's EF provider
  cannot translate `new DateTime(…)` inside `GroupBy`.
- **`Oge.Data` builds and tests with `dotnet`.** The Nx project `server-dotnet` runs
  `nx:run-commands` with `forwardAllArgs: false`, so CI's `--coverage` flags never reach `dotnet`.
  The NuGet package is packed with `nx run server-dotnet:pack` and is not part of `nx release`.

### Public API language

- Outputs are past-tense/noun names **without `on` prefix** (`rowClick`, `selectionChanged`, `contentReady`).
  Cancelable pre-events use `-ing` names and a mutable `cancel: boolean` (`savingChanges`, `rowExpanding`).
- Event payloads: flat exported interfaces `Oge<Name>Event`, raw DOM event under `event`,
  no component/element back-reference.
- Modes are lowercase string unions exported as named types (`'single' | 'multiple'`), **never enums**.
- Complex features use the **boolean-shorthand-or-options-object** idiom:
  `input<boolean | OgeFilterRowOptions>(false)`.
- `undefined` default means "fall back to DI config / enclosing parent".
- Barrels (`src/index.ts`): explicit named exports with inline `type` modifiers, no `export *`
  (core is the historical exception).
- Config/i18n: `InjectionToken` with factory default + `provideOge<X>Config()` shallow-merge provider —
  copy `packages/grid/src/lib/config.ts`. **Every user-facing string (incl. aria labels) lives in a
  messages interface.**
  The root `eslint.config.mjs` enforces the narrowest slice of this mechanically: a capitalised
  literal `aria-label` (`aria-label="Reorder"`, `[attr.aria-label]="'Reorder row'"`, or the JSX
  forms) is a `no-restricted-syntax` error in library templates and TSX (specs and the dev-app,
  whose demos show consumer code, are exempt). A glyph that carries meaning (the grid's `✓` / `✗`
  boolean cells) is rendered `aria-hidden` with a visually hidden `.oge-sr-only` word from the
  catalog beside it.
- **Locale-derived calendar facts go through core's `date-utils.ts`**: `resolveFirstDayOfWeek` and
  `resolveWeekendDays` (both `Intl.Locale#getWeekInfo()` / `weekInfo`, with Sunday-first and
  Saturday + Sunday fallbacks). Never hardcode `day === 0 || day === 6` — expose a
  `weekendDays` input defaulting to the locale (scheduler, Gantt). Specs stub `Intl.Locale` with a
  constructible `function`, because host ICU week data differs between Node builds.
- **Formatters come from the core Intl cache.** Never write `new Intl.NumberFormat` /
  `DateTimeFormat` / `RelativeTimeFormat` / `PluralRules` in a render path: call
  `ogeNumberFormat` / `ogeDateTimeFormat` / `ogeRelativeTimeFormat` / `ogePluralRules`
  (`@oge-ui/core`, `util/intl-cache.ts`) — one instance per locale + options, SSR-safe, an
  unknown locale degrades to the runtime default instead of throwing. Number text a user types
  is read with `ogeParseNumber(text, locale)`. A component that formats data takes a `locale`
  input / prop **and** a config `locale`, resolved instance → config → app locale (Angular
  `LOCALE_ID`, React `ogeDefaultLocale()` = `navigator.language`). The grid family resolves it
  once into `OgeGridResolvedColumn.locale` (`resolveOgeGridColumns({ locale })`), so every
  cell, summary, group caption, header-filter value, filter-row parse, paste and export reads
  `column.locale` instead of threading the grid's. Declarative formats (`OgeValueFormat`:
  `{ type: 'currency' | 'percent' | 'number' | 'decimal' | 'date' | 'time' | 'datetime', … }`)
  are compiled once per locale by `ogeValueFormatter`; the resolved column's `format` stays a
  plain function, so consumers never branch on the format's shape. Unformatted number columns
  keep `String(value)` on purpose (ids, years); specs that format without a locale must pin
  one — this machine runs tr-TR.
- **Plural messages use `ogeFormatMessage`.** A catalog string with a count is an ICU plural
  (`'{count, plural, one {# row} other {# rows}}'`) rendered by core's `ogeFormatMessage(template,
values, locale)` (`=n`, `zero one two few many other`, `#`, `offset:`, `selectordinal`,
  `select`, ICU apostrophe quoting; a malformed template falls back to `{name}` substitution
  and never throws) — never a `count === 1 ? one : other` pair of keys. Pass the count as a
  number so `#` gets the locale's digits. When a pair is retired, keep the old key optional and
  `@deprecated` for one minor: honour it when a catalog still supplies it and call
  `warnOgeDeprecatedMessage(oldKey, newKey)` (dev-mode, once per key). Plain `{name}` patterns
  whose values are free text keep using `formatPattern` — ICU quoting would change how a
  consumer's apostrophes render.
- **Translations live in `@oge-ui/locales`, one entry point per language.** A pack mirrors
  every catalog (`grid`, `inputs`, …, `layout.{accordion,…}`, `navigation.{…}`, the commercial
  slices) as `OgeDeepPartial<…>`, so a key added to a catalog never breaks a pack: it falls back
  to English through `ogeMergeMessages`, which every wiring uses (the family resolvers merge
  `messages` only one level deep — a nested block like `operators` would otherwise be replaced
  whole). **Adding or renaming a catalog key:** keep the English default the source of truth;
  `docs-tools:locales-check` (run by `docs-tools:lint`) fails on keys a pack has that no catalog
  has, on placeholder drift against the English string, on an English ICU plural that no longer
  parses and on plural categories the language does not have — and only _warns_ (coverage
  table) on missing keys, so a parallel catalog change never reds the build. Translate the new
  key in every pack when you can; a new catalog means a new `SLICES` entry in the check, a slice
  in `OgeLocalePack` and a line in `provideOgeLocale` / `<OgeLocaleProvider>` (MIT families) or
  the docs' commercial example. ICU strings in French/Italian packs use the typographic `’`:
  an ASCII `'` next to a brace is ICU quoting. `LOCALE_ID` and the page's `dir` stay the
  application's job (`pack.locale`, `pack.dir`).
- Template slots: structural directive per slot, selector `[oge<Slot>Template]`, exported context interface.
  When the same slot directive is legal both at component level and inside a child config component
  (e.g. `[ogeTabContentTemplate]` in `oge-tab-panel` vs inside an `<oge-tab>`), query the component-level
  one with `contentChild(X, { descendants: false })` — the signal `contentChild` default (`descendants: true`)
  would steal the first child-level template.
  - `ngTemplateContextGuard` — see `packages/grid/src/lib/templates/cell-template.ts`.

## Styling & theming

- **Container queries over window-width callbacks.** When a component's layout depends on how much
  room it has, key it off its own inline size (`container-type: inline-size` on the host + `@container`
  blocks reading custom properties the component sets) — never a `window`-width callback. A form or
  grid nested in a dialog, a drawer or a cell must lay itself out from _its_ width; see
  `packages/forms/src/lib/form/form.scss`.
- Token source of truth: `packages/grid/src/lib/styles/_tokens.scss` (`@mixin core-tokens`) — `--oge-bg`,
  `--oge-text-color`, `--oge-border-color`, `--oge-accent`, `--oge-accent-soft`, `--oge-focus-ring`,
  `--oge-radius`, severity tokens, etc. **Components must reference tokens, never raw values.**
- Other packages `@use` the tokens via a relative path into grid
  (`@use '../../../../grid/src/lib/styles/tokens';` — three `../` from a per-component entry's `src/`) and `@include tokens.core-tokens;` at their host class.
  SCSS reads source, not dist — no Nx graph edge results (accepted limitation).
- **Token defaults never live on a component host.** `core-tokens` hoists them (`@at-root`) to
  `:where(:root, .oge-theme-light, [data-oge-theme='light'], .oge-theme-auto, [data-oge-theme='auto'])`
  — zero specificity, so any consumer declaration wins and tokens cascade into subtrees. (Before 1.1
  every host re-declared the whole set, so a `:root` override silently lost and consumers needed
  `html .oge-button` selectors.) A new shared token goes into `literal-tokens` (raw value) or
  `derived-tokens` (an expression over other tokens) — never into a component's host rule.
  Component-local knobs with size variants (`--oge-card-pad`, `--oge-toolbar-gap`) may stay on the host.
- A `var(--oge-x, <literal>)` fallback for a shared token is a bug: the token is always declared, so the
  literal only misleads (and, when the name is misspelt, silently wins — `themes.spec.ts` style checks
  exist because `--oge-text-muted`, `--oge-border` and `--oge-muted-text-color` once did exactly that).
  `themes.spec.ts` fails on any fallback (literal or `var()`) for a token in `literal-tokens` /
  `derived-tokens`; component-local knobs (`--oge-gantt-row-height`, `--oge-btn-contrast`) may keep one.
- **Pinned columns** (grid, tree list): the viewport carries `oge-pin-shadow-start` / `-end` while
  content is scrolled under the start / end pinned group (`ogeSyncPinnedShadows` from the scroll
  handler and after a render that changes the scroll width; `|scrollLeft|`, so RTL needs no branch),
  and the bordering cells carry `oge-pin-edge-start` / `-end` (`pinnedEdgeOf`) — the separator
  shadow (`--oge-shadow-pinned-color`) is drawn on those cells only, mirrored under `.oge-rtl`.
- All styles are global `.oge-*` classes (ViewEncapsulation.None), BEM-ish dashes.
- Themes: source in `packages/grid/src/lib/styles/themes/{dark,high-contrast,bootstrap,tailwind}.css`
  (`dark-class.css` — the dark palette under `.dark` / `[data-theme='dark']` — and the `dark.scss`
  `theme($selector)` mixin are GENERATED from `dark.css` by `tools/themes/gen-dark-variants.mjs`;
  edit `dark.css`, regenerate, and `themes.spec.ts` fails on a stale copy), shipped as
  **`@oge-ui/core/themes/*`** (core's rollup assets — every package installs core, React ones included)
  and, for pre-1.1 imports, `@oge-ui/grid/themes/*`. They target **scopes, not component hosts**:
  dark is `.oge-theme-dark, [data-oge-theme='dark']` plus the same block under
  `prefers-color-scheme: dark` for `.oge-theme-auto` / `[data-oge-theme='auto']`; high-contrast is
  `.oge-theme-high-contrast, [data-oge-theme='high-contrast']` (its spec also checks AAA text / 3:1 UI
  contrast — the accent on every surface it is drawn on — and a solid `--oge-focus-ring`). It is a
  **light-surface** palette: components without a background (tabs, text buttons, links) paint on
  the page, so it is only AAA on a light page; the docs render light while it is active. The bridges target
  `:root` (bootstrap also `[data-bs-theme]`). A new component needs **no** theme-file entry. Every
  scoped block must re-declare each derived token so a themed subtree re-resolves it —
  `packages/grid/src/lib/styles/themes.spec.ts` enforces that, the zero-specificity emission, and the
  dark/auto blocks being identical.
- **Token data is generated from the stylesheets.** `tools/docs-tools/lib/tokens.mjs` parses
  `literal-tokens` / `derived-tokens` and the first rule of each `themes/*.css` and writes three
  artifacts through `docs-tools:llms`: the docs token reference rows, the ThemeBuilder presets and
  the DTCG `packages/core/tokens.json` (shipped as `@oge-ui/core/tokens.json`). Adding, renaming
  or re-valuing a token — or a new `var(--oge-x)` read in a package, which changes its "used by"
  — therefore means re-running `npx nx run docs-tools:llms`; `llms-check` fails otherwise. The
  category comes from the name (`categoryOf`: `z-`, `radius`, `font-`, `shadow`, a family prefix
  such as `gantt-`, sizes) — a token family with a new prefix gets a line there. A comment directly
  above a declaration becomes its description in the table and in `tokens.json`.
- Scroll containers the suite draws use `--oge-scrollbar-thumb` / `-thumb-hover` / `-track` (the
  `tokens.scrollbar` mixin, or `scrollbar-color: var(--oge-scrollbar-thumb) var(--oge-scrollbar-track)`),
  never `--oge-border-color` — a border-coloured thumb is invisible on a mouse desktop.
- Focus convention: two rings. Pointer/programmatic focus gets the soft ring
  (`@include tokens.focus-ring($color: var(--oge-accent-soft))`); keyboard `:focus-visible` gets the
  strong ring (`@include tokens.focus-ring`; `($inset: true)` inside clipped cells/rows/tabs). The
  mixin is `outline: 2px solid transparent; outline-offset; box-shadow: 0 0 0 3px var(--oge-focus-ring)`:
  forced colors (Windows High Contrast) drop `box-shadow` but repaint the transparent outline, so the
  ring survives there and is invisible everywhere else. **Never write `outline: none` / `outline: 0`** —
  a rule that hides the UA ring uses `outline: 2px solid transparent` on `:focus`/`:focus-visible`, never
  on the base state (under forced colors a base-state transparent outline is drawn all the time).
  Transitions use the motion tokens (see **Motion** below). RTL via logical properties; a script that needs the direction asks
  `ogeResolveDirection` (see "Direction (RTL)" below).
- **Forced colors.** Every stylesheet with state (selected, checked, active, focused, disabled,
  progress, chart/gantt marks) ends with an `@include tokens.forced-colors { … }` block using system
  colours only — `Highlight`/`HighlightText` for selection, `CanvasText` for frames and marks,
  `ButtonText`/`ButtonFace` for buttons, `GrayText` for disabled, `LinkText` for links. Forced colors
  replace backgrounds and drop shadows, so a state carried by a tint or a box-shadow ring needs a real
  border/outline/position cue there (switch: thumb position + filled track; kanban card: a border).
  `forced-color-adjust: none` only where colour itself is the meaning (chart series ↔ legend), and
  then with a `CanvasText` edge.
- **Reduced motion.** Every stylesheet that transitions or animates has an
  `@include tokens.reduced-motion { … }` (or `@media (prefers-reduced-motion: reduce)`) block. Script
  motion asks `prefersReducedMotion()` / `motionScrollBehavior()` from `@oge-ui/behavior` (SSR-safe) —
  never a literal `behavior: 'smooth'`.
- **Motion.** Durations and curves are tokens in `literal-tokens` — never raw values in a
  component stylesheet:
  `--oge-motion-duration-fast` (120ms: hover/press state layers, colour, glyphs),
  `-base` (200ms: thumbs, popups, panels, expand/collapse, small enters), `-slow` (300ms: large
  surfaces travelling a distance) and `-layout` (280ms: FLIP reflows, drop settles); `--oge-motion-easing-standard` (state changes that stay on
  screen — the default), `-emphasized` (surfaces and marks entering: popups, sheets, dialogs,
  check marks, ink), `-decelerate` (fades and reveals), `-accelerate` (exits) and `-spring`
  (layout moves and settles only — state layers keep `standard`); `--oge-motion-stagger` (30ms)
  spaces staggered enters. Elevation: `--oge-shadow-card` → `-card-hover` (a raised surface under
  the pointer) → `--oge-shadow-popup` → `--oge-shadow-drag` (every lifted drag surface);
  `--oge-drop-placeholder-border` / `-bg` paint every landing slot. A consumer
  retimes the whole suite from `:root`. Rules:
  - **Enter-only by default.** An element that appears runs a keyframe (`animation: oge-x-in
var(--oge-motion-duration-…) var(--oge-motion-easing-…)`, keyframe `from { … }` only) or a
    `*-ready` class transition the script already toggles. Exit animations are added only where
    the component already delays removal (drawer, toast, accordion); never hold a node in the DOM
    for an exit — focus return, `inert` and the specs expect synchronous removal.
  - **Closing surfaces exit through a ghost.** Where a surface would otherwise vanish, its close
    step calls `ogeExitGhost` just before the synchronous removal: an `aria-hidden`, `inert`,
    id-free clone fades out (`OGE_EXIT_FADE`, opacity only, `--oge-motion-duration-fast` +
    `-easing-accelerate`) while the real node goes at once. Pass `parent` (the node it lived in)
    so the ghost keeps its theme, direction and stacking context; the ghost keeps the element's
    own `z-index` and its CSS enter animations are finished at once, so it leaves from the
    settled look. `OgeAnchoredPanelCore.close()` does this for every anchored panel (popups,
    dropdown editors, menus, context menus, popovers, tooltips — a panel still transparent
    before its first measure is skipped), and both modal layers call `ogeModalExitGhost(layer,
parent)` after their teardown (it takes the viewport box when a controlled close already
    rendered the layer away). Surfaces with their own exit (toast, drawer) never get a ghost too.
    The box and the clone are taken at the close, but the ghost is appended only once the real
    node has left the document (the framework's next render, seen through a `MutationObserver`
    — still before the paint), so the two never coexist and a strict test locator never
    resolves two matches; a node the owner keeps gets no ghost. An E2E step that reopens a
    surface right after closing it waits for the old one to go first
    (`await expect(page.locator('.oge-menu-item')).toHaveCount(0)`); role queries already skip
    the `aria-hidden` ghost.
  - **Selection indicators slide, the CSS ink stays the truth.** A tab strip's ink is drawn by
    CSS on the selected tab; on a selection change `createOgeIndicatorGlide(list)` FLIPs one
    transient bar from the old tab's ink box to the new one's (`-layout` + `-spring`) while the
    list carries `data-oge-indicator-glide` (the stylesheet hides the real ink and stops its
    border-colour transition, so it reappears at once where the bar lands). The ink edge is
    read from the item's single bordered side, so RTL, vertical strips and end placements need
    no configuration; pills (no single edge), the first render and reduced motion just jump.
    Segmented selections (single-select toggle group and button group) pass `shape: 'box'`: a
    translucent pill (tint + border, painted over the items with `pointer-events: none`) covers
    the whole item box, and the stylesheet hides the real selected fill while it runs.
  - **View changes are keyed panes.** A component whose content swaps wholesale (the calendar's
    month / year / decade) renders it in one pane keyed by the visible view (`calendarViewKey`;
    Angular flips an `@if` branch, React changes the `key`) and puts the direction on a data
    attribute (`calendarViewMotion`) that picks the enter keyframe; the first view has no
    attribute and never animates, and a focus move inside the view keeps the pane.
  - **Content that grows in place opens its row.** Text appearing where it would push the
    layout (the field-chrome error under an empty dynamic subscript) sits in a
    `grid-template-rows: 1fr` box whose enter keyframe starts at `0fr`; a swap that keeps the row
    (an error replacing a hint) only fades.
  - **Nested grids get one animator each.** Where keyed items nest (form groups inside form
    grids — `createOgeFormItemMotion`), run one layout animator per container, measured against
    it and querying only its direct children, so a moving group carries its contents instead of
    every descendant gliding twice. Index-tracked lists (list box, transfer list) key the
    animator by the item an element shows, not by the element.
  - **Geometry stays honest.** A surface that tests, drags or positioning code measure right after
    it appears (floating windows) fades with opacity only; small transforms (`scale` ≥ 0.85,
    `translate` ≤ 4px) are fine on popups, chips, tags and glyphs.
  - Enter keyframes fire on (re)creation, so they suit nodes keyed by identity (`track item.key`,
    React `key`) and appended items; skip them for virtualized rows, which are re-created by
    scrolling.
  - Looping indicators (spinners, shimmer, indeterminate bars) and script-tuned component knobs
    (`--oge-drawer-duration`, `--oge-chart-anim-duration`) keep their own cycle lengths; their
    curves still come from the tokens.
  - **Layout motion is FLIP, through one primitive.** A reorder, drop, insert or removal never
    teleports: `createOgeLayoutAnimator` (`@oge-ui/behavior`) snapshots the keyed elements
    (`capture()`, just before a state write the component makes itself), and after the render
    `play()` glides each moved element from its old box with a WAAPI `transform`
    (`--oge-motion-duration-layout` + `--oge-motion-easing-spring`, a `linear()` spring sampled
    by `ogeSpringEasing`), fades appearing ones in and fades an `ogeExitGhost` clone of leaving
    ones out — the real node is still removed synchronously. Boxes are measured against the root,
    so scrolling is not a move; a capture mid-glide reads the in-flight box, so an interrupted move
    continues instead of jumping. Track changes (columns, gap) and container resizes `reset()` /
    re-record instead of animating. Angular plays from `afterRenderEffect`, React from a layout
    effect keyed on a layout signature (never every render — a play cancels running glides).
    Everything no-ops under reduced motion, without `Element.animate` (SSR, jsdom — specs never
    see an animation) and in a hidden tab; feedback that is not decoration (placeholders, the live
    preview) stays and just jumps. Drag ghosts lift (`--oge-drag-scale`, `--oge-shadow-drag`)
    and `createDragGhost(...).destroy(to)` / `beginPointerDragDrop({ settleTo })` settle them
    onto the drop and glide them back on a cancel. **Every `beginPointerDragDrop` consumer passes
    `settleTo`**, answering the dragged item's element as rendered after the drop — looked up by
    the item's key / `data-*` attribute, never kept from before (the node may be re-created):
    `ogeOwnedElement(container, selector, attribute, value, hostSelector?)` is the lookup (values
    compared literally, nested hosts skipped), `ogeGridRowElement` / `ogeGridHeaderSettleElement` /
    `ogeTransferOptionElement` the family helpers (`beginOgeTreeDrag` settles on its own). Answer `null` where the
    item lands outside the component (a cross-component row drop) — the ghost then just goes. A
    hand-rolled drag preview (kanban) settles through the same `ogeSettleGhost` on a clone kept
    inside the host (it needs the host's tokens), and its exits do not use `ogeExitGhost` for the
    same reason (that clone lives on `document.body`).
  - **Row motion (grid families).** `animateRows` (default `true`, both layers) runs through
    `OgeRowMotionCore` (`@oge-ui/behavior`), not a hand-wired animator: the host calls
    `prepare({ nodes, start })` while the DOM still shows the old rows — Angular from a component
    `effect` (component effects run before their view's template refresh), React from the render
    body (idempotent, so StrictMode's double render is harmless) — and `commit()` once the new rows
    are in (`afterRenderEffect` / a layout effect). `ogeRowMotionDecision` animates only a change of
    the same window: a different `start` (scroll re-creation, a virtual jump), a first render or an
    entirely new key set just records. Only rows intersecting the viewport animate (cap
    `OGE_ROW_MOTION_LIMIT`, 60; "on screen" is the scroll box clipped to the window), rows are
    keyed through `data-rowindex` against the window's keys (no key attribute in the DOM) or, with
    `order: 'dom'`, by DOM position (the tree view's flat list, keyed by node id), and remote
    windowed scrolling passes `null` (off). Rows joining the window (an expand, a detail row) slide
    in — fade + 4px, staggered by `--oge-motion-stagger`, at most six steps; rows leaving it (a
    collapse, a filter) fade out as an `oge-row-ghost`: an inert clone prepended to the rows' **own
    container**, never `<body>`, so it stays under the sticky header and inside the themed subtree.
    Ghosts carry no id, `role`, `data-rowindex`, `data-key` or `data-testid`, so virtualizers, the core and
    specs never count them; a row query that is not keyed that way must skip `.oge-row-ghost`.
    The tree view uses the same core (both layers, no input — reduced motion is the switch).
  - **Height reveals use `tokens.collapse(...)`** (`_tokens.scss`), the `grid-template-rows:
0fr → 1fr` technique: a one-track grid whose only child clips (`min-block-size: 0`), so nothing
    is measured and content may resize while open. Padding goes on a wrapper inside the clipping
    child. States: `closed` (base rule, includes the transition unless `$transition: false`),
    `open` (the modifier), `transition` (just the transition, for a class that gates it — the
    accordion's `-animated`) and `enter` (open, starting closed through `@starting-style`, for a
    node rendered only while open — the grid detail row; its removal is not animated, the row
    ghost covers it). `$clip: block` clips only the height so content may overflow sideways into a
    scrolling parent. Never use `enter` on a row a virtualizer measures right after it renders
    (`.oge-virtual .oge-detail-row` turns the transition off). The mixin drops the transition
    under reduced motion.
  - **Who uses which primitive.** Chip list, list view (non-virtualized) and data view FLIP their
    keyed items with `createOgeLayoutAnimator` (`data-oge-*-key` attributes, `play()` after every
    change of the rendered set — the first render only records) and pass
    `exitParent: () => host.parentElement`: the ghost keeps the theme but never lands inside the
    host, whose own `querySelector`s (and the animator's `query()`) would otherwise find it.
    Chips enter through their CSS keyframe, so their animator runs `enter: false`. A component
    that only appends (timeline) marks the keys new since the last render with an
    `*-entering` class — memoised on `items`, so an unrelated re-render keeps it — instead of
    animating the first render. Grid track sizes on a discrete toggle (splitter collapse /
    expand) go through `createOgeTrackAnimator`: it animates between the _resolved_ pixel
    tracks, so `fr` / `minmax()` templates interpolate, and is cancelled by any drag or keyboard
    resize. Step / panel content fades in by alternating two identical keyframes on the host
    (`*-anim-a` / `*-anim-b`) after the first render — the tab-panel approach. Connector or
    progress fills are a `scaleX` / `scaleY` pseudo-element over the track pseudo (origin
    mirrored under RTL, top in vertical layouts) with `-emphasized`.
  - **Stacked toasts glide on transforms, not FLIP.** With `toastStacked` the cells of a region
    share one grid area; `ogeLayoutToastStack(region)` writes each live cell's
    `--oge-toast-depth` and `--oge-toast-stack-offset` after every render and the stylesheet
    turns them into transitioned transforms (collapsed deck ↔ expanded list), so nothing
    reflows. Expansion is engine state (`setRegionExpanded(position, 'hover' | 'focus', on)`),
    which also pauses every toast in the region; swipe-to-dismiss is `beginOgeToastSwipe` on
    the shared gesture machine (reason `'swipe'`).
  - Each animation is switched off in the file's `@include tokens.reduced-motion` block, and the
    final (non-animated) state is what the visual baselines capture — `animations: 'disabled'`
    must not change a pixel.
- **Target size.** A pointer target under 24×24 (WCAG 2.5.8) gets `@include tokens.hit-area` (a
  transparent `::before`: 24px, 44px under `pointer: coarse`) with its visual size unchanged. Inside an
  `overflow: hidden` parent grow the hit area inward instead (the grid column resize handle). Hover-only
  affordances also show on `:focus-within`, on the selected item and under `@media (hover: none)`.
- Icons are inline SVG with `aria-hidden="true"` — there is no icon font or icon package.
- **State colours: idle is not disabled.** `--oge-border-color` is a hairline for frames and
  dividers; a control whose _off_ state is drawn by its outline alone (unchecked check box, radio
  ring, switch track, tree-view check) outlines it in `--oge-muted-color`, or it all but vanishes.
  Idle-but-enabled text a user acts on (unselected tab, unpressed toggle-group segment, switch
  track text) uses the readable `--oge-input-muted`; `--oge-muted-color` plus opacity is what
  disabled looks like. A rule that rotates the dropdown glyph on open is scoped to chevrons — the
  date editors share `.oge-select-box-open` but draw a calendar / clock (`visual-states.spec.ts`).
- **Visually hidden tables use `table-layout: fixed`.** An auto-layout table never shrinks below
  its content, so a 1px sr-only `<table>` (the charts' data table) still widened the page on phones.
- **Viewport units: never a bare `vh` limit.** On mobile `100vh` is the _largest_ viewport (toolbar
  collapsed), so a `max-height: calc(100vh - …)` dialog runs under the browser chrome and the
  on-screen keyboard. Write the `vh` line as the old-engine fallback and follow it with `dvh` (tracks
  the chrome — modal-like limits) or `svh` (stable — content that must not resize while the toolbar
  slides, e.g. the upload lightbox): `max-height: calc(100vh - 64px); max-height: calc(100dvh - 64px);`.
  Widths may keep `vw` (nothing resizes the viewport horizontally).
- **Safe areas.** Surfaces pinned to a screen edge pad with `env(safe-area-inset-*)` — as a floor,
  `max(<gutter>, env(safe-area-inset-top, 0px))`, so the normal gutter is unchanged where the inset
  is 0 (it always is unless the app opts into `viewport-fit=cover`). Done for the modal layer
  (incl. full-screen), toast regions, drawer panels (only the edges they touch, `:dir(rtl)`-aware)
  and the adaptive sheet's home-indicator edge.
- **No iOS focus zoom.** Text inputs reach 16px under `@media (pointer: coarse)` only
  (`font-size: max(16px, 1em)` on `.oge-input-native`; the sheet search field likewise), so mouse
  desktops keep the token-driven density.
- **Anchored panels follow the visual viewport.** `OgeAnchoredPanelCore` positions against
  `ogeVisibleViewport()` (`visualViewport` offset + size, translated back to layout coordinates for
  `position: fixed`), listens to `visualViewport` `resize`/`scroll` (the keyboard and pinch zoom fire
  no window `resize` on iOS) and writes `--oge-popup-available-height` — the room left on the
  resolved side — which `.oge-popup` caps its `max-height` with (`overflow-y: auto`). SSR-safe: no
  `window`, no listeners. A custom property the stylesheets read and only script writes must be
  set with a literal `setProperty('--oge-x', …)` — `themes.spec.ts` scans for that spelling.

### Adaptive (mobile) mode convention

Every popup-based editor — select box, tag box, autocomplete, tree select, date box, date range
box, color box and the drop-down button — takes `adaptiveMode: 'auto' | 'none'` and
`adaptiveBreakpoint` (px) in both layers, with family-wide defaults in the config
(`provideOgeInputsConfig` / `provideOgeButtonsConfig`, the React providers):

- **Default `'none'`, breakpoint 600.** A minor release must not turn existing apps' drop-downs into
  sheets; apps opt in per editor or globally (`adaptiveMode: 'auto'` in the config), the Kendo
  `adaptiveMode` precedent.
- **One presentation primitive.** `oge-popup` / `<OgePopup>` take `adaptive: 'popup' | 'sheet' |
'fullscreen'`, `adaptiveTitle` (the field label) and `closeLabel` (from the owner's messages);
  lists use `'sheet'` (full-width bottom sheet), calendars `'fullscreen'`. The surface is a titled
  `role="dialog"` + `aria-modal` with a close button; editors project a search field
  (`[ogePopupSheetHeader]` / `sheetHeader`) and a Done action (`[ogePopupSheetFooter]` /
  `sheetFooter`) — Done where picks do not close the popup (tag box, multi tree select, date
  range, which then waits for Done instead of closing on the second pick).
- **The modal half is `@oge-ui/behavior`'s `OgeAdaptiveSheetCore`**: focus moves in _before_ the
  background goes inert (inerting a focused field blurs it with no related target), the shared
  ref-counted scroll lock, `inertModalBackground`, a Tab trap, initial focus on
  `[data-oge-sheet-focus]`, focus restore to the element focused before, `visualViewport` tracking
  (`--oge-sheet-viewport-top/-height`, so the sheet rides above the keyboard) and swipe-down on the
  handle. Escape stays with the anchored panel's overlay stack; backdrop and close button call
  `panel.close('escape')`.
- **Editors' focus contract while adaptive:** the field's blur is ignored while the sheet is open
  (focus is in the sheet, the field is inert), Tab never closes (the sheet traps it), and
  `activedescendant` lists move DOM focus into the sheet's search field or, when not searchable,
  the `tabindex="0"` listbox itself. No history entries are pushed (routers own history).
- The viewport query is `matchMedia` (`ogeAdaptiveViewport()` / `useOgeAdaptiveViewport()`), false on
  the server and in React's first client render — the hydrated markup is always the anchored one.
  This is the one place a _window_ width is right: a bottom sheet is about the screen, not the
  editor's container.
- **Grid family: data hidden by width stays reachable.** `columnHidingMode: 'detail'` (default;
  `'hide'` is the old drop) gives each row a toggle in the expander track that reveals the hidden
  columns' caption / value pairs on a second grid line of the same `.oge-row`, rendered through the
  cell path (format, lookups, boolean words, cell templates / `renderCell`). The hiding pass counts
  the toggle's width only once something is hidden (`detailToggleWidth`), which keeps the
  computation acyclic. The scheduler's `adaptiveView` and the BPMN/pivot chrome key off their
  **own** width (ResizeObserver / container queries), never the window. Do not put
  `container-type` on a host that has `position: fixed` descendants (menus, popups): size
  containment makes it their containing block — the pivot field areas wrap intrinsically
  (`repeat(auto-fit, minmax(min(100%, 150px), 1fr))`) for that reason.

### List editors: remote data, pre-events, templates (select box family)

The dropdown list editors — select box, tag box, autocomplete and the multi-column combo box —
share one vocabulary in both layers, and every decision in it lives in `@oge-ui/behavior`:

- **`dataSource` reuses the grid's contract.** The input type is `OgeListDataSource<TItem>` —
  structurally `Pick<DataSource, 'load'>` plus an optional `byKey(value)` — so every
  `@oge-ui/core` source (`CustomDataSource`, `ArrayDataSource`, `CursorDataSource`,
  `ODataDataSource`) fits unchanged. Do not invent a list-specific loader. The machine is
  `OgeRemoteListCore` (`lib/input/remote-list-core.ts`): `skip`/`take` pages + `searchText`,
  `requireTotalCount: true`, one page in flight, an `AbortController` per request (a new query
  aborts the old one and an aborted request never writes state), pages cached per search text,
  `searchTimeout` debounce, `minSearchLength` gating (`showDataBeforeSearch` decides between
  "load unfiltered" and "load nothing"), and remembered items + `byKey` so a committed value
  stays resolvable while the list shows another search. Without `totalCount` a short page marks
  the end.
- **Paging follows the view, never a timer.** The editor calls `notifyVisibleEnd(index)` with
  `max(virtual window end, keyboard active index)`; a non-virtual list loads on
  `isNearScrollEnd` and, after render, fills a page too short to scroll (guarded on
  `clientHeight > 0`, so jsdom never pages itself to the end). In remote mode the list core
  runs with `serverFiltering` (no client-side text filter) and `maxItemCount` does not apply.
- **`aria-setsize` / `aria-rowcount` report the server total**, or `-1` while open-ended.
- **Cancelable `opening` / `closing`** (`OgeDropDownOpeningEvent` / `OgeDropDownClosingEvent`
  with a `reason`) follow the house pre-event pattern. Owner-initiated closes run the veto
  themselves; closes the panel machine starts (outside pointer-down, Escape) go through the new
  `OgeAnchoredPanelCore` `beforeClose` hook. An editor that handles Escape in its own keydown
  calls `stopPropagation()` so the panel's document listener does not run a second close (and a
  second `closing`) for the same key.
- **Templates are `TemplateRef` inputs in Angular and render props in React**
  (`groupTemplate`/`renderGroup`, `fieldTemplate`/`renderField`, `headerTemplate`/`renderHeader`,
  `footerTemplate`/`renderFooter`, `tagTemplate`/`renderTag`) — the pairs are recorded in
  `check-parity.mjs`. `fieldTemplate` paints over the real input (`aria-hidden`, input text made
  transparent) so focus, typing and the accessible value never move.
- **The tag box's "select all" row is an option in the listbox** (`aria-checked` true / false /
  mixed) reached by ArrowUp from the first option — it must be inside the activedescendant
  navigation, because focus never leaves the input. `ogeSelectAllState` / `ogeToggleAllValues`
  act on the visible, enabled items and respect `maxSelectedItems`; the cap's message is a
  `role="status"` line **above** the listbox (a listbox may not own a status).
- **The multi-column combo box is the APG combobox-with-grid-popup.** `aria-activedescendant`
  names the active `gridcell`; Left/Right/Home/End move cells only once the keyboard is in the
  grid (before that they belong to the caret). The sticky header shares the scroller, so the
  virtualizer gets `maxHeight − headerRow` as its viewport — that keeps window and
  `scrollToIndex` arithmetic exact. Column helpers (`ogeComboCellText`, `ogeComboGridTemplate`,
  …) live in `lib/input/multi-column-core.ts`.
- **`OgeSelectListCore.syncItemsSource()` is a no-op for static → static.** A React owner passes
  a fresh `items` array on every render (inline literals, `items = []` defaults); re-seeding the
  state for each identity bumped the store and re-rendered forever.

### Forms: conditions, compare rule, server errors

- `visibleWhen` / `requiredWhen` / `disabledWhen` on items take an `OgeFormCondition` — a
  predicate over the model or `{ field, equals | notEquals | in }` — evaluated by
  `evaluateOgeFormCondition` (behavior). A hidden or conditionally disabled item is **not
  validated**: React skips it in its evaluator loop, Angular's `schemaFromRules` returns no
  errors for it and adds a Signal Forms `disabled()` rule for `disabledWhen`.
- The declarative `compare` rule lives in the shared evaluator; unlike the other format rules it
  checks an empty field unless `ignoreEmptyValue` (DevExtreme parity), and its message is the
  inputs catalog's `compareError`.
- `setErrors()` / `setFieldErrors()` / `clearErrors()` exist in both layers. The form keeps the
  server map as the source of truth for `errors()` and the summary (ungated — the fields are
  marked touched) and clears a field's entry when its value changes. How the editor _shows_ it
  differs per binding, because Signal Forms owns the editor's invalid state: `formData` mode
  feeds the map into its own schema as a `validate()`; `[fieldTree]` mode hands it to Signal
  Forms as **submission errors** (`submit(tree, { action, ignoreValidators: 'all' })`, which
  Angular clears on the next edit — `clearErrors()` cannot retract those early);
  `[formGroup]` mode sets `{ server }` on the control.
- `src/lib/forms/form-values.ts` holds `readPath` / `writePath` / `isEmptyFormValue` so the item
  model and the rule evaluator can share them without an import cycle.
- **Every suite editor is an `editorType`**, including the W8b / W8e ones (`rating`, `otpInput`,
  `signaturePad`, `listBox`, `transferList`, `mention`, `richText`). `rating` and `signaturePad`
  are bare (in `BARE_EDITORS`: the form draws label, hint and error); the others render their own.
  Heavy editors stay out of a form that does not use them: Angular renders `transferList`,
  `signaturePad`, `mention` and `richText` inside `@defer (on immediate)` (referenced nowhere
  else in `form-editor.ts`), React loads `@oge-ui/react-editor` with `React.lazy` behind a
  `Suspense` placeholder (the inputs family is one bundle there already). A Signal Forms arm never
  binds `max` / `maxLength` — `[formField]` owns them, so they come from the schema.

### Grid interaction depth (ranges, clipboard, formats, spans, drag groups)

The spreadsheet layer of both grids is `@oge-ui/behavior` code; the render layers only wire events
and markup. Conventions a change here must keep:

- **One coordinate system.** Cell ranges (`OgeGridRangeSelectionCore`), spans
  (`computeOgeGridSpans`), the fill handle and paste planning all use the keyboard machine's
  coordinates — flat row index (group / detail rows count) × visible column index. Only data rows
  hold cells: every helper takes an `isDataRow` predicate and skips the rest. A new view (any
  `loadOptions` change) clears the ranges instead of re-mapping them.
- **Every value write is one pipeline.** Paste, fill, Ctrl+D / Ctrl+R and undo / redo call
  `OgeGridEditingCore.applyCellValues()`: validators first (`OgeGridEditorBridge.validateValue`,
  sync or async), then staged changes in batch mode or one `runSave` batch otherwise — the same
  `savingChanges` → `rowUpdating` → `savedChanges` events a committed cell edit fires. Read-only
  and calculated columns are skipped by construction. `OgeGridEditHistory` records committed
  cell / row edits and every apply; an undo is an apply of the `before` values (row inserts and
  removals are not in the history — Discard / Undo-delete cover them).
- **Clipboard goes through the native events.** Copy writes the range TSV in the `copy` event
  (`buildOgeRangeTsv`, formula-guarded like the CSV export — a pasted `=HYPERLINK(…)` is the same
  injection); paste reads the `paste` event outside an open editor. `pasteText()` / the React
  handle's `pasteText` are the programmatic twins. In `selectionMode: 'cell'` a single click
  selects — editing starts on double-click, F2 or Enter.
- **Async validation is a bridge capability.** `OgeGridEditorState.pending` makes a commit wait
  on `whenValidated()`. Angular wraps each `AsyncValidatorFn` so its settling is observable
  (Angular runs the first validation with `emitEvent: false`, so `statusChanges` never reports
  it) and bumps a `controlRevision` signal the template reads; React classifies rules into
  sync / async `WeakSet`s on first call so a server check runs once per typed value, not per
  render. Pending editors are `aria-busy` with a visually hidden `validationPending` text — never
  `role="status"` (the e2e suite owns that role for page status).
- **Formats are tokens and custom properties.** `resolveOgeConditionalFormat` returns classes
  (`oge-cf-tone-*`, `oge-cf-bg-*`, `oge-cf-bar-*`, `oge-cf-scale-from/to-*`) and
  `--oge-cf-bar` / `--oge-cf-bar-start` / `--oge-cf-scale` values; colours live only in
  `_structure.scss`, and forced colours swap bars for a `CanvasText` edge. A custom property set
  from a template binding must also appear in a `.ts` record (`'--oge-span-rows': …`) —
  `themes.spec.ts` scans TS/TSX, not HTML.
- **`rowPrepared` / `cellPrepared` hand out the element** — the one deliberate exception to "no
  element back-reference in payloads", because the hook exists for imperative decoration.
  `OgePreparedTracker` fires once per (element, row object), so re-renders stay silent and
  recycled virtual rows report again.
- **Pinned rows are display rows.** Key entries leave the body (`flatNodes` filters them, the
  unfiltered list is `allFlatNodes`); pinned rows render in the sticky header / `.oge-footer`
  sections with `aria-rowindex` offsets (body rows shift by the pinned-top count) and take no part
  in roving focus, selection or editing. Sticky group rows are an `aria-hidden` overlay positioned
  `top: 100%` inside the sticky header — absolute, so they never shift the body — computed from
  the first visible row (`ogeStickyGroupChain`); the real group rows stay focusable.
- **Spans need real DOM rows.** `spanLayout` is `OGE_NO_SPANS` while virtualized or with column
  virtualization. An owner cell sets `grid-column: span n` and, for row spans,
  `height: calc(n × 100% + borders)` over uniform rows; covered cells of later rows render as
  `aria-hidden` placeholders, covered cells of the owner's own row are omitted. The keyboard's
  `spans` hook steps out of the owner's area and snaps into owners.
- **Cross-component row drag is a registry, not a DOM attribute.** `registerOgeRowDragParticipant`
  (behavior) holds `{ componentId, group, element, resolve, over, drop }`; the dragging grid
  hit-tests with `findOgeRowDragParticipant` (innermost host wins) and the drop runs the target's
  `drop`, which emits `rowDrop`. Cross-component drops move no data — consumers move rows, as with
  DevExtreme's `onAdd`. The component id is the host `id` (React: the `id` prop), else an internal
  id. Tree lists do not register yet.
- **Header filter conditions live in the row-filter map** under `ogeHeaderConditionKey(field)`
  (`hf:<field>`), so they persist through `stateKey`, combine with every other filter and clear
  with `clearFilters()` — no snapshot change. The menu re-reads its draft with
  `parseHeaderConditionExpr` (best effort; an unknown shape stays active and `Clear` removes it).
- **Escapes in generated files.** Some editing tools turn backslash-u escape sequences (the
  no-break space, U+202F) into the literal character when writing a file;
  `no-irregular-whitespace` then fails lint. Check new regexes for literal no-break spaces
  before committing.

### Input masks (`OgeMaskCore`)

Every masked editor — the text box's `mask` inputs and `@oge-ui/inputs/masked-text-box` /
`<OgeMaskedTextBox>` — runs `@oge-ui/behavior`'s `OgeMaskCore`; the render layers only wire
events. Rules a change here must keep:

- **The mask owns the text through `beforeinput`.** Every insert/delete `inputType` is mapped by
  `core.beforeInput()` and the event is `preventDefault()`ed; the host writes `el.value` and the
  caret itself (no flicker, no React restore-controlled-state fight). React listens to the
  **native** `beforeinput` — React's `onBeforeInput` is a keypress polyfill without
  `inputType`, so deletions never reach it.
- **Three paths, one engine.** IME composition cannot be cancelled: `beforeInput` returns `null`
  for `insertCompositionText`, the browser renders the composition natively (React keeps it in a
  `compositionText` state so a re-render does not wipe it), and `compositionend` applies
  `insert()` once at the selection captured on `compositionstart`. Input no `beforeinput`
  announced (autofill, some virtual keyboards) arrives as a plain `input` event and is folded
  back with `reconcile()`.
- **Overwrite, never shift.** Typing fills the slot at the caret and skips literals (a typed
  character equal to the next literal is consumed by it — that is what makes formatted paste
  work); Backspace/Delete empty a slot without moving the rest. A collapsed caret types at the
  first empty slot at the latest, so clicking into the placeholder tail never opens a gap.
  Positions are logical indices, so RTL needs nothing.
- **Values are exact inverses.** `setValue(value, includeLiterals)` is the inverse of
  `value(includeLiterals)` (raw: k-th character → k-th edit slot; with literals: position by
  position), which is why the model → mask sync can compare and skip its own commits. React
  compares against the last **model** value seen, never the core's value — a debounced commit in
  flight must not look like an external write.
- **Completeness is a format error, not a parse error.** `OgeControlBase.formatError` (React:
  `useOgeField({ formatError })`) participates in `effectiveInvalid` but follows
  `errorDisplay` (default after blur), unlike `parseInvalid`, which shows while typing. A bound
  reactive control gets a plain `{ mask: message }` validator via `addValidators` (never
  `NG_VALIDATORS` — the DI cycle again); Signal Forms schemas call `ogeMaskComplete()`, whose
  `kind: 'mask'` error resolves to `messages.maskInvalidError`.
- **A secondary entry cannot inherit a template.** `OgeMaskedTextBox` extends `OgeTextBox` across
  entry points, but a partial-compilation template must be a literal in its own file, so the
  masked twin carries a copy of the text box markup. Change both together.
- **No backslashes in snippet templates.** `demoSource()` copies templates into a TS template
  literal without escaping backslashes, so `mask="\#000"` silently loses its escape in the
  generated component. Bind escaped masks from a class field (`'\\A-000'`) instead.

### Segmented dates, number typing, choice groups and colour parts

- **Segmented date entry and time parts are shared machines.** The date box's `useMaskBehavior`
  runs `@oge-ui/behavior`'s non-reactive `OgeDateSegmentCore`, whose template comes from
  `Intl.DateTimeFormat#formatToParts` (Gregorian, Latin digits) — segment order and separators
  are never hard-coded. The host consumes keys on `keydown` (`core.key(event, selection, rtl,
reference)` → `preventDefault`) and writes `core.text` and `core.activeRange()` into the
  native input **before** bumping its reactive revision, so the value binding sees an unchanged
  string and leaves the selection on the active segment. The `input` event is only the fallback
  (autofill, IME, mobile keyboards): the whole text is parsed and re-masked. Commit rules match
  free typing — blur/Enter commits a complete date, an incomplete one reverts, an impossible one
  is invalid while typing. Plain arrows edit segments, so Alt+ArrowDown opens the picker.
- **Pure helpers both layers call:** the 12h / seconds / AM-PM column vocabulary
  (`time-parts.ts`), the range presets (`ogeDateRangePresets`: lazy `range()` so a page left
  open past midnight stays right, labels from the messages by `id`, a custom `label` wins) and
  `formatNumberWhileTyping` (caret kept by significant-character count; the integer part is
  grouped by `Intl` on a `BigInt`, so lakh grouping and digits beyond 2^53 survive).
- **Wheel stepping is a native `{ passive: false }` listener in both layers** (`wheelStep`, only
  while focused) — React's `onWheel` is passive and cannot stop the page scrolling.
- **`@oge-ui/inputs/color-parts` is the colour editors' base entry**: the surface, hue/alpha
  slider, swatch grid (`oge-color-swatch-grid`, so `oge-color-palette` can be the public
  component) and the hex/RGB(A) input row, with one stylesheet (`color-parts.scss`). The colour
  box, `color-gradient` and `color-palette` entries all import it, which keeps the entry graph
  acyclic and keeps the colour box out of the gradient's chunk. The React `styles.scss` lists
  `color-parts` too. The palette grid follows the APG grid pattern: arrows neither wrap nor
  cross rows (`colorPaletteNavIndex`).
- **Choice groups are inputs entries, not buttons.** `oge-check-box-group` and
  `oge-toggle-group` sit on `OgeControlBase` (label, validation subscript, Signal Forms scalar /
  array `value`, CVA); the toggle group runs the button group's selection and arrow-key
  functions from `behavior` (`applyButtonGroupSelection`, `buttonGroupNavIndex`,
  `buttonGroupRole`) so the two cannot drift — `oge-button-group` stays the action/segmented
  control, and buttons keeps no `@angular/forms` peer. Arrays commit in items order, not click
  order; disabled items keep their state under "select all".
- **Signal Forms `required()` treats `[]` as a value.** Array editors express "at least one"
  as `minLength(path, 1, { message })`; reactive `Validators.required` already rejects `[]`.

### Rating, OTP, signature pad, list box, transfer list and mention (W8b)

- **Each editor is an `@oge-ui/inputs` entry over a `behavior` core** (`rating-core.ts`,
  `otp-core.ts`, `signature-core.ts`, `list-box-core.ts`, `transfer-list-core.ts`,
  `mention-core.ts`, `caret-rect.ts`); their strings join `OgeInputsMessages`, so
  `provideOgeInputsConfig()` / `<OgeInputsConfigProvider>` and the locale packs cover them.
- **A `FormValueControl` with a `max` input types it `number | undefined`.** The contract
  declares `max?: InputSignal<NonNullable<T> | undefined>`, so `input(5)` does not satisfy it;
  the rating declares `input<number | undefined>(5)` and treats `undefined` as the default
  (the range slider instead omits the clause — see **Packages**).
- **Fractional fills are two layers, not a gradient.** A rating item draws the empty glyph
  and, on top, the filled glyph inside a clip box whose inline size is the fill share,
  anchored at `inset-inline-start` — half values and RTL need no extra rule, and an item
  template (rendered once per layer with `filled`) gets fractional fills for free.
- **The OTP value is always a contiguous prefix.** Removing a character closes the gap and
  the caret can never sit past the first empty cell, so `value.length === length` means
  complete and forms see no holes. One Tab stop (the caret cell); the `input` event is the
  source of truth (`otpTypedText` strips the selected character a browser kept, but takes a
  whole code — autofill — as is), keydown only handles Backspace/Delete/navigation.
- **Signature strokes are surface-normalized data, the bitmap is a projection.** Points are
  stored 0…1 with timestamps, so a `ResizeObserver` redraw is exact; PNG export needs a 2D
  context and silently falls back to SVG without one (jsdom, SSR). Our own SVG values embed
  the strokes in `<metadata id="oge-signature">` and round-trip as editable strokes; any
  other external value is an image through `sanitizeResourceUrl`. The keyboard alternative
  (WCAG 2.1.1) is the typed-signature mode — a real labelled input rendered into the export.
- **The list box is the select list without a popup.** `OgeListBoxCore` extends
  `OgeSelectListCore` with `opened: () => true` and adds selection, the APG listbox key map
  and type-ahead; it returns the next value and never commits — the host does. The transfer
  list's buttons, Ctrl/⌘+arrow shortcuts and `beginPointerDragDrop` drop all call one
  cancelable move (`moving` → `moved`, `cause: 'button' | 'keyboard' | 'drag'`) and announce
  through the shared live announcer.
- **Reordering is the list box's, the transfer list composes it.** `allowReordering` (Alt+↑/↓,
  `beginPointerDragDrop`) runs one cancelable `reordering` → `reordered` path whose indices are
  into the whole `items` array (`OgeListBoxCore.reorderKey` / `reorderAt`: a move passes rows a
  search hides, stays inside its group and never moves a disabled option); the component shows
  the new order at once (Angular `linkedSignal`, React a ref keyed by the `items` array) and a new
  `items` resets it. Inside a transfer list the list box leaves the pointer alone — the transfer
  list runs **one** drag that moves over the other pane and reorders over its own list
  (`ogeTransferDropTarget`) by calling the list box's `reorderItem(…, 'drag')`, and draws its own
  drop line (a re-rendering React child would drop a class set from outside). A target reorder
  re-orders the value; a source reorder refills the source slots of the display order.
- **The transfer list's button state is derived, not read from the children.** The list boxes'
  filtered views update after the buttons' bindings in the same render (Angular) or a render
  later (React), so the transfer list tracks each search field's text from its `input` events
  and filters with the list editors' own `ogeSelectSearchFilter` / `ogeSelectSearchStrings`.
  The moves themselves still read the child's visible items at event time.
- **A `<textarea>` cannot be a `combobox`.** ARIA allows no such role on it (axe
  `aria-allowed-role`), so the multi-line mention field stays a textbox carrying
  `aria-autocomplete` / `aria-haspopup` / `aria-controls` / `aria-activedescendant`; only the
  `multiline: false` field is `role="combobox"`. The popup is the anchored panel with a
  virtual `anchorRect` from `ogeCaretRect` (mirror-div measurement, SSR-safe). Mention tokens
  follow edits by a common prefix/suffix diff (`ogeShiftMentions`): a token the edit touched
  drops out.
- **A structural template directive with no inputs defaults its generic to `any`.** Angular
  cannot infer `T` for `let-item`, and an `unknown` default makes `item.name` fail under
  `strictTemplates` (the snippet gate caught it in the list box and the mention); the
  directive carries an eslint-disable with that reason.

### Rich-text editor (W8e)

- **Licence tier: MIT.** The commercial tier is for the heavy analytical
  products (ADR 0003: pivot, scheduler, Gantt, Kanban, BPMN, charts). A
  rich-text editor is a form editor every reference suite's free tier
  competes on, so its engine lives in MIT `behavior` (`lib/editor/`), and
  both umbrellas and the locale wiring include it.
- **The model is the source of truth, never the DOM.** The document is an
  immutable flat list of blocks (`paragraph`, `heading`, `blockquote`,
  `codeBlock`, `listItem` with `list` + `indent`, `rule`) holding inline
  runs with marks; every edit is a pure function in `editor-commands.ts`
  returning the next state (or `null` when it does not apply). Nesting
  (lists, quotes) exists only in the render tree. Positions are
  `{ block, offset }` in UTF-16 units with atoms (images, breaks) one wide;
  Backspace/Delete step by grapheme (`Intl.Segmenter`).
- **No `document.execCommand`.** `beforeinput` / `keydown` / `paste` /
  `copy` / `cut` / `drop` are intercepted and turned into commands; the DOM
  is re-rendered from the model (`renderOgeEditorDom` keeps every top-level
  element whose blocks are identical, so spell-check and an IME session in
  the rest of the document survive) and the caret restored. IME
  compositions cannot be cancelled: they run in the DOM and the caret block
  is read back on `compositionend`; an `input` that slipped past every
  handler triggers a full read-back. Internal drag-moving of a selection is
  disabled (`dragstart` prevented) — cut and paste does the same through the
  model. Specs test the commands on the model and the event wiring with
  dispatched `InputEvent`s; jsdom's Selection is enough for the mapping.
- **One render tree, two outputs.** `ogeEditorRenderGroups` builds the tree
  once; it is serialized to the value _and_ built into the live DOM
  (`createElement`, `setAttribute`, `style.setProperty`), so the value and the
  screen cannot disagree, and no `innerHTML` exists anywhere. The value of an
  empty document is `''`; collapsible spaces are written as `&nbsp;` where
  HTML would drop them; a trailing `<br>` is doubled (HTML gives one no line).
- **Sanitizer = parse into the model + serialize.** `ogeEditorFromHtml`
  walks an inert `DOMParser` document (policy `oge-ui#editor`; without
  `DOMParser` — a server — the editor's own tokenizer, see below) with an allowlist: unknown
  inline tags are unwrapped, `DROP` tags vanish with their content, Office
  namespace tags (`o:p`) and `mso-list:Ignore` markers are skipped, Word list
  paragraphs (`mso-list: lN levelM`) become nested list items, the Google
  Docs `font-weight:normal` wrapper is honoured, and default black / white
  colours are dropped from pastes. Depth is capped (256) to keep hostile
  nesting off the stack.
- **The surface is server-rendered from the model.** `editor-portable-parser.ts`
  is a small HTML tokenizer (void and raw-text elements, implied `</p>` /
  `</li>`, the newline after `<pre>`, character references, `<head>`
  dropped) producing plain objects with just the `Node` members the walker
  reads, so a server with no `DOMParser` reads the value into the same model
  a browser does — `editor-portable-parser.spec.ts` holds it to the browser's
  output on a corpus, and the XSS corpus runs through it too. Angular builds
  the surface on the server with `core.renderTo(element)` (an effect under
  `isPlatformServer`: `createElement` on the server document, never markup);
  on the client `attach` → `renderOgeEditorDom` **adopts** every top-level
  element that `isEqualNode`s what the model builds, so hydration keeps the
  nodes the reader already sees (`ngSkipHydration` was not needed: Angular
  never walks into an element with no template children, and
  `apps/ssr-smoke` proves both the match and the adoption). React renders
  the first surface as React elements from the same render tree
  (`editor-surface.tsx`, no `dangerouslySetInnerHTML`) from a model loaded
  with `parser: 'portable'` during render, so server and hydration agree
  byte for byte; a layout effect then hands the surface off — React drops
  its elements and the machine builds its own, before the first paint — so
  React never reconciles nodes the machine edits (StrictMode-safe).
- **The chrome decisions are shared too** (`editor-toolbar.ts`,
  `editor-shell.ts`): which tools exist and what each is (toggle, button,
  menu, colour, dialog), icons, `aria-keyshortcuts` and tooltip spelling per
  platform, the counter and error lines, the link / image prompt options and
  the link-input normalisation (`ogeui.com` → `https://ogeui.com`, never a
  relative link). Both layers render the views inside the layout toolbar
  through its item template / `renderItem`; tool buttons prevent `mousedown`
  so a pointer never moves focus or the selection out of the text, and the
  overflow menu reports through `itemClick` with `inMenu`.
- **The editor does not extend `OgeControlBase`.** That base injects the
  inputs config and its `messages` input is the inputs catalog; the editor
  carries its own small CVA + `FormValueControl` implementation (same
  constructor-assignment pattern, same `control.events` bridge) over
  `OgeEditorMessages`. `maxLength` counts text; `ogeEditorMaxLength()` is the
  matching `ValidatorFn` (`Validators.maxLength` would count markup).
- **React:** the adapter memoizes derived values per cell version (the
  active state and the serialized value are read several times per render);
  the machine is attached / revived in a layout effect and destroyed on
  cleanup (StrictMode). The prompts need a modal host, so `<OgeEditor>`
  renders its own nested `<OgeModalProvider>` (modals portal to
  `document.body` regardless). The docs' React demos carry the layout
  stylesheet on a separate carrier component because the four sheets the
  editor composes would pass the per-component style budget together.

### Direction (RTL)

- **Direction comes from `ogeResolveDirection`.** Layout mirrors through CSS logical properties;
  everything a _script_ decides — horizontal arrow-key maps, pointer `deltaX` maths, absolutely
  positioned SVG `x`, which side an anchored panel opens on — asks `@oge-ui/behavior`'s
  `lib/a11y/direction.ts`: `ogeResolveDirection(el, explicit?)` → `'ltr' | 'rtl'` (an explicit
  `rtlEnabled` wins; otherwise the computed `direction`, then the nearest `dir` attribute for
  engines that do not resolve inherited `direction`, e.g. jsdom), `ogeIsRtl(el, explicit?)`, and
  `observeDirection(el, cb)` (one `MutationObserver` on `<html>` filtered to `dir`, so a later
  language switch re-mirrors a mounted component; returns the disconnect). All three are SSR-safe.
  **Never write `getComputedStyle(el).direction === 'rtl'` in a component** — the copies that
  existed (anchored panel, toolbar, grid context menu, button group, inputs, splitter, menubar,
  stepper, menu list, tab strip, both grids and tree lists) now call the helper.
- **Pure decisions take an `rtl` boolean.** Key maps and delta maths live in the engines/cores
  (`scheduler-engine` keyboard, `OgeGanttCore`, `kanban-engine` interaction + drag math,
  `pivot-keyboard`, `sliderKeyboardTarget`, `menubarBarKeys` …) and receive the resolved
  direction from the render layer, so both layers mirror identically and the specs test the
  decision without a DOM.
- **`rtlEnabled` only where geometry is computed in script** (grid, tree list, charts,
  scheduler, Gantt, kanban, pivot): `boolean | undefined`; unset follows the page (read after the
  first render, kept current with `observeDirection`), an explicit value wins and is also set as
  `dir` on the host so the logical-property layout follows it. Components whose layout is pure
  CSS take no input — wrap them in `dir`.
- **Geometry stays logical; mirror at the edges.** Pointer input becomes a logical x
  (`rect.right - clientX`, inverted `deltaX`) and positions are written as `inset-inline-start`,
  so the maths is direction-free. Absolutely positioned SVG cannot use logical properties: the
  Gantt draws dependency arrows in logical px inside one `<g transform="matrix(-1 0 0 1 W 0)">`
  (`core.arrowsTransform()`), never a `scaleX(-1)` on the whole canvas (it would mirror text).
  RTL `scrollLeft` is negative in Chromium — read it through `Math.abs`, write it negated.
  Render layers without a direct `behavior` dependency reach the helper through their engine
  (`watchKanbanDirection` in `kanban-engine`, `pivotIsRtl` in `pivot-engine`).
- **Dependency-free engines keep twins.** `charts-engine` (`detectChartRtl` / `observeChartRtl`)
  and `bpmn-engine` (`bpmnIsRtl` / `observeBpmnDirection`) copy the rule instead of importing
  `behavior` (their published dependency stance); keep them in step with `direction.ts`.
- **The BPMN canvas stays LTR.** DI coordinates are absolute, so a diagram is the same diagram
  in an RTL page: the canvas and minimap SVGs declare `direction: ltr` (an inherited `rtl` would
  flip every label's `text-anchor`) and the arrow-key nudges move shapes in diagram space. Only
  the chrome mirrors — rail and properties panel swap sides through the flex row, their separator
  keys and drags invert, and the context pad sits left of the shape (`side: 'left'`).
- **Context menus and drawn exports mirror too.** A hand-drawn popup positions with
  `inset-inline-start` from a logical x (`rect.right - clientX` in RTL), so it opens towards
  the inline-start side of the pointer; its horizontal "back" arrow is a pure decision taking
  `rtl` (`ganttMenuKeyCommand`). Exports that _draw_ a layout (Gantt PNG / PDF) read the
  direction from the export snapshot (`OgeGanttExportData.rtl`, overridable per call) and lay
  out through one horizontal frame (`gantt-engine/lib/engine/export-frame.ts`): the title column
  moves right, time grows leftwards, text is right-aligned but never mirrored. Spreadsheet
  exports set the sheet's `rightToLeft` view; data-only formats (MS Project XML, CSV, iCal)
  stay direction-neutral on purpose.
- **e2e proves the geometry.** `apps/dev-app-e2e/src/rtl.spec.ts` boots each page with
  `<html dir="rtl">` in both layers and asserts mirrored positions and arrow keys; jsdom has no
  layout, so unit specs cover only the decisions and the `dir` plumbing.

### Charts: orientation frame, panes and guides

- **Series geometry is logical; only the frame turns.** `charts-engine`'s scene lays everything
  out in a logical frame — argument along `a`, value along `v` (higher values at smaller `v`) —
  and `chart-frame.ts` maps it to the screen: identity, a 90° rotation for `rotated`
  (`matrix(0 1 -1 0 valLen 0)`), or the mirrored rotation for `rotated` + RTL. Both render
  layers draw the series inside one `<g class="oge-chart-plot-frame" [transform]>`, so every
  series type (and any type added later) rotates without per-type code. Text inside that group
  (series value labels) takes `cartesianLabelTransform()` + the scene's `pointLabelAnchor` /
  `pointLabelBaseline` to stay upright; everything else — axis labels and titles, grid, guides,
  break markers, crosshair lines, the zoom rect, annotations — comes out of the scene in
  screen px and is drawn outside the group. Pointer input goes the other way through
  `frameLogical` (`cartesianHoverAt`, `cartesianPlotArgPx`, `cartesianWheelRange(…, y)`,
  `cartesianPanRange(…, dx, dy)`, `cartesianPinchRange`). A new series-level text must follow
  the label rule; a new overlay must be emitted in screen px.
- **RTL is a frame/scale decision, not CSS.** An unrotated chart mirrors through an inverted
  argument scale and swapped value-axis sides; a rotated chart mirrors through the frame. The
  SVG declares `direction: ltr` so a page-level `dir="rtl"` does not flip `text-anchor` a second
  time. `rtlEnabled` unset reads `detectChartRtl()` (computed `direction`, then the nearest
  `dir`) after the first render — SSR-safe — `observeChartRtl` follows a later `dir` flip and
  `refresh()` re-reads it; an explicit value is
  also set as `dir` on the host so the HTML legend and tooltip follow.
- **Axis labels are measured, not guessed.** Each render layer hands the scene
  `measureLabel = createChartLabelMeasure(svg)` once its svg exists: a hidden `<text>` with the
  axis-label classes is appended to the chart's own svg and read with
  `getComputedTextLength()`, so the chart's CSS font applies (cached per text; a zero width —
  a hidden container — falls back to the estimate and is measured again later). Before the
  first render, in SSR and in jsdom the scene keeps `estimateChartLabelWidth` (7px per
  character), so unit specs stay deterministic. Overlap modes compare the extent _along_ the
  axis: the measured width on a horizontal axis, the line-box height (`chartAxisLabelBox`:
  wrapped lines × 14px) on a rotated chart's vertical one, where labels wider than the side
  band wrap and `stagger` means two columns. A new axis-label path must measure through
  `measureLabel`, never `text.length`.
- **Panes split the logical value axis.** `layoutChartPanes` gives each pane a band; value
  scales are created per pane and shifted with `offsetChartScale`, so every `valueScale.toPx`
  in the series code lands in the right band untouched. `bindChartPaneAxes` resolves series →
  axis → pane (explicit `axis` wins, a series `pane` takes that pane's first axis or a synthetic
  default one) and the scene writes the bound index back into `scene.data.seriesList[i].input.axis`,
  so downstream readers of `input.axis` stay correct. Stacks and bar slots are recomputed per
  pane; each pane has its own clip path (`<clipId>-<pane>`).
- **Guides share one VM.** Top-level `stripLines`, `argumentAxis.strips/constantLines` and
  `valueAxis[].strips/constantLines` all become `OgeChartGuideVm`s (band or line, plot-local
  px, an edge-aware label). Bands draw under the grid, lines and labels over the series.
  `position: 'outside'` labels reserve margin (`chartOutsideLabelMargins`) before the plot is
  sized.
- **The draw-in is CSS, keyed by the engine.** `resolveChartAnimation` folds the
  `boolean | OgeChartAnimationOptions` input with the local SSR-safe `chartPrefersReducedMotion()`
  (the engine cannot use `behavior`'s). Series groups carry `.oge-chart-series-enter` until
  `duration` after the first render with data, with `transform-origin` from
  `cartesianSeriesEnterOrigin` (the value baseline in logical space), and the keyframes scale
  `y` — which grows columns up and rotated bars sideways alike. The timer only runs in the
  browser. The easing presets map to the motion tokens (`easeOut` →
  `--oge-motion-easing-decelerate`, `easeIn` → `-accelerate`, `ease`/`easeInOut` → `-standard`):
  `--oge-chart-anim-easing` is `var(<token>, <raw curve>)`, the raw curve only the SSR fallback.
- **After the draw-in, updates tween in script, keyed by the engine.** `chart-tween.ts` turns a
  scene into a keyed frame (`cartesianTweenFrame` / `pieTweenFrame`: series by name, marks by
  `chartArgumentKey(argument)`, value ticks and grid lines by tick value) and
  `interpolateChartFrames` / `interpolatePieFrames` return `t → frame`: matched marks lerp, new
  ones grow from the value baseline, removed ones shrink to it (kept with a negative
  `pointIndex`, so `track` keys never collide), line/area paths morph through
  `interpolateChartPath` (number-by-number when the structure matches, else flattened and
  resampled — closed outlines edge by edge), a series a legend hides fades out
  (`OgeChartRenderSeries.fade`) and value ticks slide along an affine fit of the old/new axis.
  `cartesianShouldTween` / `pieShouldTween` only accept data or visibility changes at the same
  size — resizes, zoom and pan stay immediate. Both render layers drive one
  `createChartTweenDriver` (rAF; the first frame is emitted synchronously, React runs it from a
  layout effect, so the target never paints first) and draw the frame's `renderSeries` /
  `axisLabels` / `gridLines` / `guides` / `annotations` instead of the scene's while it runs;
  hit-testing, the sr table and `drawn` stay on the scene. A retarget starts from the frame on
  screen, so new data mid-tween never jumps. The JS curve is the token's computed value
  (`chartAnimationEasing` → `chartEasingFunction`, which reads `cubic-bezier()` and `linear()`
  springs). Off with `animation: false`, under reduced motion and above `CHART_TWEEN_MAX_MARKS`.

### Charts: gauges, sparkline and the non-cartesian charts (W8c)

- **One model + layout per chart kind in the engine.** Gauges (`gauge-model`),
  bullet (`bullet-model`), sparkline (`sparkline-model`), funnel
  (`funnel-layout` + `funnel-model`), heatmap, treemap (`treemap-layout` with
  `squarify` / `sliceAndDice`), sunburst, Sankey (`sankey-layout`) and the
  vector map (`geo-model`) each return a plain scene — paths, labels, the
  tooltip VM, the sr-table rows, the aria label and the announcements — and
  the keyboard decisions are pure maps (`visual-keyboard.ts`,
  `chartHierarchyKeyCommand`). The render layers draw the scene and apply
  commands; neither computes geometry or text.
- **Shared Angular base, shared React hook.** `OgeChartVisualBase` (and its
  `…RtlBase`) hold config, messages, the measured size, the page direction,
  the draw-in and `refresh()` / `getSvgElement()` / `print()`; React's
  `useChartVisual` is the twin. Not public API.
- **Colours stay CSS.** Data-driven fills that reference tokens (colour
  scales, treemap depth shades, bullet bands, gauge ranges) are written to
  the inline `style` as `var()` / `color-mix()` so they follow the theme;
  `serializeChartSvg` replaces those inline values with the computed colour,
  so exports stay standalone. Never put a token into a `fill` attribute.
- **Meters, not images, for gauges.** Gauges are `role="meter"` with the svg
  `aria-hidden` and the sr table outside the meter (its children are
  presentational); `aria-valuenow` is clamped into the scale while
  `aria-valuetext` speaks the real value and the labelled range.
- **Indicator motion is a CSS transition.** The needle / marker rotate or
  translate through `style.transform`; the bar is a stroke with
  `pathLength = 1000` and a four-entry `stroke-dasharray`, so CSS
  interpolates it. The first-render sweep paints the scale minimum for one
  frame (`requestAnimationFrame`) and then the value.
- **Sparkline entry.** `@oge-ui/charts/sparkline` must not import the
  primary entry (which re-exports it), so the DI config lives in its own
  `@oge-ui/charts/config` entry; specs guard the sparkline's import list in
  both the engine model and the component.

### Scheduler depth: grouping, availability, history and exports

- **Grouping is a leaf list, not a field.** `scheduler-engine/grouping.ts` resolves `groups`
  (outermost first) into levels and their cartesian leaves; every grouped column, row block and
  timeline row is one leaf carrying the values of _all_ levels. Day/week placement goes through
  `buildDayWeekGroupLayout` (date-major for `groupByDate`, resource-major otherwise, row blocks
  for `groupOrientation: 'vertical'`), so a view never computes a column index itself — hit
  tests (`dayWeekSlotAt`), drag deltas and keyboard moves all ask the layout. Header rows come
  from `buildColumnHeaderRows` / `buildRowHeaderBlocks` with spans, and the resource-header
  template / render prop receives `{ item, resource, level, view }` for every one of them.
- **Every write passes one guard.** `OgeSchedulerCore`'s insert/update path checks blocked
  slots (`availability.ts`: predicate or ranges with RRULE + resource scope) and conflicts
  (`conflicts.ts`: series expanded, a look-back for occurrences starting earlier, same leaf
  when grouped) _before_ the cancelable `-ing` events. A refusal sets the core's `notice` cell
  (rendered as a visible status for 4 s) and announces it; it never throws. New mutating paths
  — paste, drop, undo replay — must go through `insertItem` / `updateItem` with `guarded`.
- **History records applied store changes.** `history.ts` keeps operations (`insert`,
  `update` with before/after items, `remove`), grouped by `transaction()` so a paste or a
  detached occurrence is one step; undo replays the inverses through the normal cancelable
  pipelines, so the `-ing` / `-ed` events fire for an undo exactly as for the original edit. The clipboard (`clipboard.ts`) stores item copies with keys
  dropped and pastes relative to the earliest copy. Shortcuts are decided by `schedulerShortcut`
  and ignored inside editing targets (`isSchedulerEditingTarget`).
- **External drag is a registry, with a keyboard twin.** Mounted schedulers register their host
  in `external-drag.ts`; `beginOgeSchedulerExternalDrag` runs the shared `beginPointerDragDrop`
  and hit-tests the innermost registered host — no HTML5 drag and drop. Picking up from the
  keyboard (`ogeSchedulerDraggableKey`) arms a module-level payload that the next Enter / click
  on any scheduler cell takes. A chip released outside its own rect (`isOgeSchedulerDragOut`,
  which ignores unmeasured rects so jsdom specs stay moves) is a drag-out.
- **Message keys added after 1.1 are optional.** The catalog interfaces mark them `?`, and
  `fillSchedulerMessages()` deep-fills from the English defaults into
  `OgeSchedulerResolvedMessages`, which is what the core and both layers read. A locale pack
  that predates a key keeps type-checking and falls back to English; plural strings are ICU
  messages formatted with `ogeFormatMessage`.
- **Exports are lazy entries over one model.** `getExportData(range?)` returns appointments
  (series unexpanded) plus expanded, chronological rows; `scheduler-engine/export-ical|pdf|excel`
  are pure builders and each layer's `/export-*` entry only adapts its scheduler type and
  downloads. The PDF builder takes the shared `setOgePdfDefaultFont` font. iCalendar writes
  `TZID=<IANA zone>` values (the series zone, else the display zone; floating local time
  without either) and reads `TZID` through core's `ogeFromZoned`; no `VTIMEZONE` is
  emitted, an unknown (Windows) zone name reads as floating time.
- **Remote range loading is a machine of its own.** `range-loader.ts`
  (`SchedulerRangeLoader`) owns one request per visible range (instants), the prefetched
  neighbour periods, the navigation debounce (the first load is immediate), the
  `AbortController` per range (a range neither current nor a neighbour is aborted; an
  aborted answer never writes), an LRU range cache and the loading / error cells. The core
  binds it for an `OgeSchedulerDataSource` (a `load` without `capabilities`) or a filtering
  core `DataSource` with `remoteFiltering` (`schedulerRangeFilter`: overlap **or** any
  recurring series — a server cannot expand RRULEs). Hosts call `core.syncRange()` from an
  effect over the view inputs (Angular) or after every render (React; a no-op for an
  unchanged range). A write through the source's `insert` / `update` / `remove` reloads the
  range; a local write updates the cached range (`replaceCurrent`).
- **Timeline rows are fixed-height and virtualized.** `timelineRowHeight` derives each row's
  height from its lane count, the rows feed core's `OffsetTree` and `timelineVirtualWindow`
  renders the visible window (`virtualScrolling: 'auto'` above 50 rows). Month/year timelines
  run at day scale (`TimelineGridVm.scale === 'day'`), one bar per day span.

### Time zones: zoned date math lives in core

- **One helper set, `Intl`-only.** `@oge-ui/core` `util/time-zone.ts` derives a zone's
  offset from `Intl.DateTimeFormat({ timeZone })` (through the shared formatter cache):
  `ogeTzOffset`, `ogeZonedParts`, `ogeFromZoned` (Temporal's `compatible` / `earlier` /
  `later` disambiguation — skipped wall times move forward, repeated ones take the earlier
  side), `ogeZonedStartOfDay`, `ogeZonedDayMinutes`, `ogeTimeZones`, `ogeTimeZoneLabel`.
  Never compute an offset with `getTimezoneOffset()` or ship a zone table; specs pin
  New York, Istanbul (historic DST), Lord Howe (half-hour DST) and Kathmandu (+5:45).
- **Engines compute in a wall-clock frame.** The scheduler and the Gantt were written in
  local wall time; with a display `timeZone` their model dates are **wall clocks** of that
  zone (`ogeToWallClock`: a `Date` whose local fields read as the zone's clocks) and every
  write converts back (`ogeFromWallClock`). So slot generation, day boundaries (23- and
  25-hour days are still midnight → midnight), drag snapping, work hours and calendars need
  no zone code; only the edges do — normalization (`normalizeAppointment`,
  `buildGanttTasks`), serialization (`serializeSchedulerDate`, `ganttTaskPatch`), the core's
  inputs (`viewDate()`, `viewMin/Max()`, `viewDisabledSlots()`, "now") and the public
  events (`cellDate`, `rangeSelected`, `getStartViewDate()` are instants). New date paths
  must go through those edges. All-day values are calendar days and never shift. The frame's
  one limit: a wall time the _runtime's_ own zone skips cannot be held by a local `Date`.
- **Recurrence runs on the series' own clocks.** The zone is `DTSTART;TZID=` in the rule,
  else the appointment's `startTimeZone`, else the display zone (`schedulerRecurrenceZone`).
  A different zone expands there (window padded a day) and converts each occurrence back;
  `parseRecurrenceRule(text, { timeZone })` converts `Z` / `TZID` stamps into the frame and
  EXDATE stamps of a detached occurrence are written in the series zone
  (`occurrenceSeriesStart`).
- **The editor has its own frame.** With `showTimeZoneEditor` the editor model carries
  `timeZoneFrame`: its dates are wall clocks of the item's start / end zones and the pickers
  edit those zones; `editorZones()` names the frames on save.

### Gantt depth: scheduling engine, task list, resources and MS Project

- **One scheduling engine, pure.** `gantt-engine/engine/schedule.ts` owns every date decision:
  `scheduleGanttProject` (topological forward pass — lag/lead on all four link types via
  `applyGanttLag`, working days on a calendar, constraint floors/pins/caps — then an ALAP
  backward pass), `detectGanttConflicts` (link, constraint and deadline violations of the
  _current_ dates) and `computeGanttSlack` (total/free slack; `criticalPathKeys` is its zero set).
  Links touching a summary are drawn but never scheduled; manually scheduled tasks are inputs,
  never outputs. Unlinked ASAP tasks keep their start unless `projectStart` is set — so turning
  `autoScheduling` on never collapses a plan to one date. `autoScheduleForward` (push-only) stays
  exported for 1.x callers; the core no longer uses it.
- **Conflicts are derived, the event is host-scheduled.** `core.conflicts()` re-derives from the
  store; hosts call `core.syncConflicts()` from an effect (Angular) or after each render (React),
  which emits `schedulingConflict` only when the conflict signature changes — including when it
  empties.
- **Bulk edits are one undo step.** `core.batch()` takes one snapshot and defers auto-scheduling to
  the end; bulk delete/indent/outdent, predecessor-cell diffs and `setBaseline()` run through it.
  New multi-item mutations must too.
- **The task list is a view over the store.** Sort reorders siblings via `buildGanttTasks`'
  `order`, filters pass `include` (matches + ancestors, collapse ignored while filtering); WBS
  numbers always follow the store order. Column order/width are core cells, not inputs (events
  report them). Headers become one roving tab stop only when sorting/resizing/reordering is on;
  the resize grip is an `aria-hidden` span with Alt+Arrow as its keyboard twin, reordering's twin
  is Ctrl+Shift+Arrow (house `grid-keyboard-moves` scheme). The pane head is pinned to the chart
  scale's height (49px) so rows and lanes stay aligned with or without the filter row.
- **Inline editing commits on Enter / Tab / blur, never per keystroke.** The editor value lives in
  `core.editingCell`; the React editor is an uncontrolled input synced in a layout effect. The
  editor's keydown stops propagation — the row map would otherwise delete the task on Backspace.
- **Resource view rows are synthetic.** `buildResourceViewRows` emits group rows (key prefix
  `GANTT_RESOURCE_ROW_PREFIX`, `source: null`) and assignment copies under composite keys whose
  `source` is the real item; `core.realKeyOf()` maps a row back for selection, critical path and
  conflicts. Every mutation path guards `source == null`; arrows are hidden in that view.
- **Message keys added in G3b are optional**, deep-filled from English by `fillGanttMessages` into
  `OgeGanttResolvedMessages` (what `core.msg()` returns) — the scheduler's rule.
- **MS Project XML has its own tokenizer.** `engine/msproject.ts` parses MSPDI without `DOMParser`
  (no new Trusted Types sink, DTDs skipped, only predefined/numeric entities), maps midnight dates
  to 08:00–17:00 and back so a round trip is lossless, and returns plain data in the default field
  names. Resource ids come back as MSPDI UIDs. `/export-msproject` is a lazy entry in all three
  packages although it has no peer.

### Kanban depth: filters, selection, transfers and history

- **The visible board is one pipeline.** Both layers derive it the same way:
  normalize → toolbar search (`filterCards`) → `applyKanbanFilters` over the
  compiled `filter` input/prop and the chip bar's `filterValue`
  (`compileKanbanFilter`: a predicate or an expression — any-of inside a field,
  all-of across fields) → `groupBoard` → `sortKanbanLanes(columnSort)`. Counts
  (column WIP, `kanbanCellCounts` / `kanbanLaneCounts` for the per-swimlane
  limits), the chip choices and `getExportData()` read the **unfiltered**
  cards — WIP is a data fact. `sortKanbanLanes` returns untouched lanes by
  identity, so memoized views and drag geometry stay stable when nothing sorts.
- **Selection is a key list plus an anchor.** `kanbanSelectCard` decides
  Ctrl / Shift / plain clicks (Shift ranges stay inside the anchor's cell),
  `kanbanSelectionShortcut` the keys (Ctrl+A cell, Ctrl+Space, Shift+↑/↓,
  Escape). `selectedCardKey` stays the primary card for backward
  compatibility; `selectedCardKeys` is the set. A plain pointer-down on an
  already-selected card must **not** reset the selection, or a multi-card
  drag could never start — the click decides instead.
- **Multi-card moves insert before one anchor.** `kanbanMultiMoveAnchor` picks
  the first non-moving card at the drop index (counted without the dragged
  card, like the hit-test), and each carried card is moved through the
  ordinary `cardMoving` pipeline before that anchor (`kanbanAnchorIndex`), in
  board order — so `orderExpr` midpoints, array reordering and the per-card
  events all stay the single-card code path.
- **Cross-board drag is a registry, not HTML5 DnD.** Mounted boards register
  a `KanbanBoardPeer` (`board-registry.ts`); a drag that leaves its own host
  hit-tests the peers of its `dragGroup` (`kanbanPeerAt`, unmeasured hosts
  never match so jsdom stays local), the peer measures itself and previews the
  placeholder, and the drop calls `peer.receive()` — the target's cancelable
  `cardTransferring`, then `cardTransferred` on **both** boards (source removes
  `sourceCards`, target adds `cards`). The card menu's "Move to {board}" is the
  keyboard and single-pointer twin. Transfers are deliberately outside the
  undo history: a step that spans two boards cannot be undone by one of them.
- **History records what the pipelines applied** (`KanbanHistory`: insert /
  remove with the store index, update before/after, move from/to places),
  grouped by `transaction()` for multi-card moves and bulk deletes. Undo
  replays the inverses through the same pipelines (capability gates bypassed
  only for the replay), locating items **by key**, so hosts that re-bind
  `dataSource` from the events keep a working history. The board's host
  keydown handles Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z outside editing targets.
- **Message keys added in G3b are optional** and resolved with
  `fillKanbanMessages()` into `OgeKanbanResolvedMessages` (same rule as the
  scheduler); counts use ICU plurals through `formatKanbanCount`
  (`ogeFormatMessage`). Exports: `buildKanbanExportRows` → `buildKanbanCsv`
  (core's guarded `buildCsv`) and the lazy `@oge-ui/kanban-engine/export-excel`
  builder that both `/export-excel` entries wrap.

### Overlay, navigation, layout and buttons depth (G5a)

- **Surfaces under capturing ancestors (top layer).** A `transform`, `filter`, `backdrop-filter`,
  containment or size container on an ancestor captures `position: fixed`: viewport coordinates land
  in the wrong place and the ancestor's `overflow` clips the surface. `ogePromoteToTopLayer`
  (`behavior/lib/overlay/top-layer.ts`) moves such a surface to the browser's top layer
  (`popover="manual"`) **without moving it in the DOM**, so focus traps, `contains()` checks and
  inherited theme tokens keep working. `OgeAnchoredPanelCore` calls it on the first measure (popup,
  menu, popover, tooltip, context menu in both layers), the modals on open. Floating windows (`OgeWindowCore`) promote on their first placement and again whenever
  they come to the front: the top layer stacks by promotion order, not by `z-index`. It is conditional on
  purpose: ordinary pages keep z-index stacking. Once one surface is promoted every later one follows,
  because anything outside the top layer paints beneath it — toasts are the known exception. Promoted
  surfaces skip the exit ghost, which would land back in the captured parent. A new `fixed` surface
  rendered inline must call it too and include `top-layer.reset` in its stylesheet.
- **Part styling: classes, attributes and component tokens.** A surface that renders a part the
  consumer cannot reach with `class` on the host (a panel in the top layer or `<body>`, a backdrop,
  a body) takes `<part>Class` (`OgeClassValue`: string, array or `{ name: boolean }`) and
  `<part>Attributes` (`OgeHtmlAttributes`) — `panelClass` / `backdropClass` / `bodyClass` /
  `bodyStyle` / `panelAttributes` on the modal (and its service options), `panelClass` /
  `panelAttributes` on the popover and `OgePopup`, prefixed on directives
  (`contextMenuPanelClass`), and the family's own prefix where one exists (`dropdownClass`). Same
  names in both layers; React keeps `className` for the outermost element. Classes go through
  `ogeClassNames` and join the component's own; attribute bags go through
  `ogeSafeAttributes(bag, OGE_PART_OWNED_ATTRIBUTES.<part>)` (behavior `security/safe-attributes.ts`),
  which drops invalid names, `on*` handlers, `srcdoc`, `style`, `class`, unsafe URLs and the
  attributes the part binds itself, with one dev warning per key. Angular applies the bag with
  `ogeApplyAttributes` (re-applied to every new element of an `@if`-rendered part); React spreads it
  before its own props. Any new free-form attribute input — including the layout `htmlAttributes` —
  must use the same filter. **Component tokens** (`--oge-modal-radius`, `--oge-popover-bg`,
  `--oge-button-radius`…) are read as `var(<name>, <suite token or value>)` and never declared, so an
  unset one follows the suite-wide token in every theme and scope; each is listed in
  `_tokens.scss`'s `@mixin component-tokens` (never `@include`d), and the docs generator fails when a
  listed token is not read with exactly that fallback.
- **One Escape per layer: `claimOverlayEscape`.** Every surface on the overlay stack listens for
  Escape on `document` and gates the close on `claimOverlayEscape(event, surface)`
  (`behavior/lib/overlay/overlay-stack.ts`), never on `isTopOverlay` alone: all listeners on one node
  run whatever `stopPropagation()` does, so the surface below the one that just closed would find
  itself on top in the same key press and close too. The claim is per event (a `WeakSet`), so
  listener registration order stops mattering — an application overlay that registered its handler
  at startup and `pushOverlay`s later behaves like an OGE one. A surface that ignores Escape
  (`closeOnEscape: false`) still claims it, so nothing beneath closes instead. Page-level shortcuts
  check `isOverlayEscapeClaimed(event)`.
- **Popover and callout arrow.** `OgePopoverCore` (`behavior/lib/overlay/popover-core.ts`)
  owns trigger timing (hover dwell + grace into the panel), open / close reasons, focus and the
  ARIA decisions. Both layers keep the anchored panel's own closes inside the pipeline
  (`beforeClose: core.beforePanelClose` always returns `false` and re-enters through `close()`),
  so Escape and outside clicks fire the same cancelable `closing`. A portaled non-modal panel keeps
  its focus order "as if inline": Tab on the trigger enters the panel, Tab from its last stop goes
  to `nextTabbableAfter(trigger)`, and focus leaving closes it. Trigger ARIA is written
  imperatively (`syncPopoverTriggerAria`) onto the trigger's focusable control, never onto a
  wrapper host, and `aria-expanded` is left off text fields. The arrow is anchored-panel data
  (`arrow` option → `position().arrow`, `resolvePopupArrow`), drawn as a rotated square from
  `popup/_callout-arrow.scss` with physical sides (the geometry is measured, so RTL is already
  resolved); under forced colors it draws a `CanvasText` chevron, because forced colors repaint
  transparent borders.
- **One popover, many targets.** `show(target)` / `toggle(target)` take an event or an element
  (`ogePopoverTargetElement`: the event's `currentTarget`). An open popover given another target
  re-anchors instead of closing, and focus returns to the target it was shown for. React resolves a
  native event — React delegates to the root, so its `currentTarget` is the root container, and
  `<OgeButton onClick>` passes the native event — to the closest interactive element around its
  `target`. `closeOnFocusOut: false` keeps a panel open while an editor's own popup holds focus;
  `padding` sets `--oge-popover-body-padding` on the panel. Angular projected `<ng-content>` is
  instantiated with the host even while closed, so heavy bodies go in `<ng-template
ogePopoverContent>` (created per open); React children already render only while open.
- **Multi-select summaries.** `ogeTagBoxSummary(count, displayMode, countThreshold)` decides what a
  closed tag box shows: `chips`, a `text` line or the `selectedCount` message (`count` mode, past
  the threshold). A text or count summary joins the field's `aria-describedby`, carries the full
  label list as `title`, and Backspace only removes visible chips. Tree select's `count` mode uses
  the same message — never a bare number.
- **Item context menus follow the grid's model.** `itemContextMenu` (TreeView) and
  `rowContextMenu` emit a mutable `items` array: filled, the component opens its own point-anchored
  menu and returns focus to the item on close; empty, the browser menu stays. Keyboard requests
  (Menu key, Shift+F10) anchor at `ogeContextMenuAnchorPoint(row)` and mark `OgeContextMenuEcho`;
  `source` comes from `ogeContextMenuSourceOf(event)` — `'touch'` for a long-press.
- **Tooltips stay non-interactive.** Template / render-prop content and the click / focus /
  manual `showMode`s route through `OgeTooltipCore`; nothing in the bubble is focusable and it
  never joins the Escape stack. Interactive content belongs in a popover. The bubble _is_ a pointer
  target (WCAG 1.4.13 "hoverable"): render layers route its `pointerenter` / `pointerleave` to
  `bubblePointerEnter()` / `bubblePointerLeave()`, which cancel / re-arm the hide grace, and while
  open the core listens for Escape on `document` (dismissible without moving pointer or focus; the
  key is not consumed). A new bubble — like the grid overflow hint — wires both.
- **Tab strips scroll themselves, never with `scrollIntoView`.** Keeping the selected tab visible
  goes through `scrollTabIntoStrip(scroller, tab)` (behavior): `scrollIntoView` also scrolls every
  ancestor (a strip below the fold scrolled the page on load) and Chromium moves the sequential
  focus starting point to its target, so the page's first Tab skipped the docs skip link. The
  same applies to any init-time "reveal" in a new component.
- **Context menus resolve a target before they open.** `ogeResolveContextMenuOpen`
  (`context-menu-core.ts`) maps a pointer, keyboard or `open(x, y)` request to the delegated
  `closest(target)` inside the host, then runs the cancelable `opening` (whose `items` the handler
  may replace per target). A cancelled opening still suppresses the browser menu; an ignored
  request (outside every target) leaves it alone.

- **Dialog helpers are a core plus markup.** `behavior/lib/overlay/dialog-helpers.ts`
  (`resolveOgeDialog`, `OgeDialogCore`) resolves options, the initial focus (prompt → the
  field, `danger` confirm → Cancel, otherwise OK), the Enter / Escape defaults and the prompt
  validation flow (only the latest async run counts). The render layers open the dialogs through
  their modal service with `dialogRole` / `ariaDescribedBy` / `autoFocus` and draw only the
  markup. A core built outside render (React `confirm()`) is held in a versioned store read with
  `useSyncExternalStore`. The modal input is `dialogRole`, not `role`, because a static `role`
  attribute would also stamp the host element.
- **Non-modal windows never join the overlay Escape stack.** `oge-window` / `<OgeWindow>`
  (`OgeWindowCore`) keep their own z-order in `window-stack.ts`, which both layers share, so
  windows of either layer stack together. A window handles Escape locally, and only when focus
  is inside it and `overlayStackSize() === 0`, so a popup opened inside it closes first. Window
  geometry is physical viewport px (like BPMN DI); only the placements are logical
  (`start` / `end` through `ogeIsRtl`). An element that stays `visibility: hidden` until it is
  placed is focused one render after the placing render. `--oge-z-window` (900) sits below
  popups (1000) and modals (1100).
- **Menus own no check state.** `OgeMenuItem.type` (`checkbox` | `radio` | `header`) picks the
  role, and the menu reports the next state in the item-click event's `checked`. The owner
  updates its items, usually with `applyMenuItemCheck` (immutable, any depth; a radio unchecks
  the rest of its `group`). Rows that set only `checked` and no `type` keep their historical
  `menuitemcheckbox` rendering. Space keeps check and radio rows open (APG); `keepOpen` keeps
  any row open. The list keeps its active row across a re-render with the same rows
  (`menuRetainedActiveIndex`). Header rows are `role="presentation"` captions that label a
  `role="group"`, and every navigation helper skips them through `isMenuItemNavigable`
  (`behavior/lib/menu/menu-item-state.ts`).
- **Overflow that must stay measurable stays rendered.** The menubar's `overflowMode: 'more'`
  keeps overflowed entries in the DOM, absolutely positioned with `visibility: hidden`. That
  takes them out of the accessibility tree and the tab order while `fitToolbarItems` can still
  read their natural width (`resolveMenubarOverflow`). The synthetic More entry
  (`OGE_MENUBAR_MORE_KEY`) is a normal roving-tabindex stop.
- **Toggle buttons.** `resolveButtonSelectionState` (`behavior/lib/button/button-toggle.ts`)
  lets a `single` / `multiple` button group always own the selection. Outside one, including a
  `selectionMode: 'none'` toolbar group, `toggle` renders `aria-pressed`. The buttons family has
  no `-ing` events, so the toggle has none either.
- **Cross-tree moves are a registry.** Mounted trees with `allowDragging` register an
  `OgeTreeDragPeer` (`behavior/lib/navigation/tree-view-transfer.ts`) under
  `ogeTreeDragGroupOf(dragGroup, treeId)`; an ungrouped tree's group is private.
  - Pointer drags (`beginOgeTreeDrag` on `beginPointerDragDrop`) hit-test the innermost peer
    host.
  - Ctrl+X / Ctrl+V is a per-group clipboard.
  - Both paths run `ogeTreeCommitMove`: the target's `itemReordering` → `itemReordered`, then
    the source's `itemTransferred`, then an announcement.
  - Trees move no data; the app applies the move.
- **Tree items may hold a transient editor.** Label editing puts an `<input>` inside
  `role="treeitem"`. That is legal because treeitem has no presentational children, so axe's
  `nested-interactive` does not apply. The editor's keydown stops propagation, and it commits on
  Enter / blur, never per keystroke. "Load more" rows are `OgeTreeViewNode`s with `more` set:
  their keys use the reserved `OGE_TREE_LOAD_MORE_PREFIX`, they carry no posinset / setsize, and
  the real children keep `aria-setsize` equal to the true total.
- **Drawer items are a tabbable list, not a composite widget.** They are real links / buttons,
  each in the Tab order, with `aria-current="page"` on the active one; arrow keys are a
  convenience. The swipe is touch-only, on `beginPointerGesture` with `touchLock: false` plus CSS
  `touch-action: pan-y` / `pan-x`, so a cross-axis scroll still works. It is opt-in
  (`swipeEnabled`), because a minor release must not change existing apps.
- **The panel bar is an APG disclosure, not a treeview.** A `role="tree"` may own only tree
  items, but panel bar groups hold free content. So every header is a `<button>` in the Tab
  sequence and arrow keys are an opt-in layer. Stand-alone toggles (expansion panel, panel bar
  groups) run `runOgeExpansionToggle` (pre-event → guard → commit). The expansion panel's
  past-tense events are `opened` / `closed` because its model is named `expanded`.
- **Loading overlays mark the covered container busy, never `<body>`, and never use `inert`.**
  `ogeAcquireLoadPanelTarget` ref-counts `aria-busy` and restores the previous value. Making the
  target inert would blur a focused field and drop focus to `<body>`, so pointer input is blocked
  by the shade instead. A full-screen panel without a target marks nothing busy: `aria-busy` on
  `<body>` would mute the shared live regions its own message goes to. A React component that
  calls `createPortal` declares `react-dom` as a peer (`@oge-ui/react-layout`).

### BPMN depth: validation, extension points and Camunda (G5b)

- **Rules are data plus a pure check over the immutable model** (`lint.ts`:
  `OgeBpmnLintRule { id, severity, check(model, context) }`). The same
  `lintBpmnDiagram()` runs live in the editor core (`lintIssues` derived, the
  host's effect calls `syncLint()` so `lintChanged` emits only on a real
  change), behind `validate()` and headless on a server. `lintRules` merges by
  id — a full rule adds or replaces, `{ id, severity }` re-grades, `'off'`
  removes — and a throwing rule is skipped, never fatal. Badges are
  `aria-hidden`; the problem text is appended to the element's accessible
  name (WCAG: the information is not in the badge only). The problems panel is
  a `role="region"` of real buttons: click / Enter selects and centers.
- **Every extension point is data plus callbacks.** The properties panel is a
  list of providers (`OgeBpmnPropertiesProvider.getGroups(context)`) whose
  entries carry a `set(value)` returning an engine command, so every field —
  built-in or custom — commits one undoable step through `onPanelCommand`.
  The G5b built-ins (event details, "Move to…", documentation) are themselves
  providers (`OGE_BPMN_DEFAULT_PROPERTIES_PROVIDERS`), merged with the input
  by id. Custom entries are an Angular `ng-template[ogeBpmnPropertiesEntry]`
  and a React `renderPropertiesEntry` render prop — recorded as a parity pair.
  Palette / context-pad entries and `renderers` take icons and shapes as
  `OgeBpmnSvgNode` trees (`bpmnSvg` builders, `sanitizeBpmnSvg` allowlist:
  presentational tags and attributes only, no `href`, `on*`, `style` or
  external `url()`); Angular draws them through `<svg:*>` templates with an
  attribute directive, React through `createElement` with the engine's
  attribute → prop map. There is no markup-string path — keep it that way.
  Custom hotkeys never shadow the canvas's built-in keys (`bpmnHotkey`).
- **Extension elements are an editable tree, not a string.** The reader turns
  an attribute-less `<bpmn:extensionElements>` into `BpmnXmlElement[]`
  (qualified names, `#text` / `#comment` for mixed content, `xmlns:*` added on
  the element when the prefix is not declared on `<definitions>`), and the
  writer serializes it deterministically — Camunda files still round-trip
  byte-identically after the first write. Edits declare `xmlns:zeebe` /
  `xmlns:camunda` on `<definitions>` (`declareBpmnNamespace`). The writer
  drops element and attribute names that are not QNames, so a hostile JSON
  envelope cannot break out of a tag. `documentation`, event-definition
  payloads (`BpmnEventDetails`) and the definitions-level messages / signals /
  errors / escalations (`rootElements`) are first-class model fields; the
  derived `{eventId}_def` id is not stored, an imported one is (and stripped
  from pasted copies so ids stay unique).
- **Camunda / Zeebe and element templates share one binding vocabulary**
  (`OgeBpmnPropertyBinding`, `bpmnBindingValue` / `setBpmnBindingCommand`).
  The Camunda preset (`OGE_BPMN_CAMUNDA_PROVIDERS`) is opt-in — the default
  panel stays vendor-neutral. List edits keep empty rows (a just-added row
  must survive until it is filled) and leave complex Camunda 7 parameters
  (`camunda:list` / `map` / `script`) untouched.
- **Re-parenting: the pointer drop runs the keyboard command's half.**
  `bpmnContainerAt` resolves the innermost expanded sub-process, else the
  pool, under the dragged element's center (the move set excluded); the drop
  composes `moveElementsCommand` + `reparentElementsCommand` into one undo
  step, and the panel's "Move to…" select is `moveToContainerCommand`
  (position inside the target, then re-parent). Sequence flows that would
  cross pools or scopes are removed; lanes stay geometric. Pools never
  re-parent, a drop outside every pool keeps the current container. The
  release commits exactly the target the last move resolved (the one
  `dropContainerId` highlights) — no second hit test at pointerup — and only
  if the model is still the one that move saw; otherwise it commits nothing.
  An e2e that drives the properties panel after a selection change must wait
  for the panel to show the new element: entries are reused by id, so the
  same `<select>` briefly still describes the previous one.
- **PNG export rasterizes in the render packages** (`bpmn-png.ts` in both
  layers, a canvas and an `Image` of the SVG export) — the engine stays
  DOM-free and dependency-free; jsdom / SSR resolve `null`.
- **New strings are optional blocks** (`lint`, `extensions`, `camunda`)
  filled key by key from English by `fillBpmnMessages()`; the core's `msg()`
  is the resolved catalog.

### Layout and feedback components (W8a)

Seven small components, each its own secondary entry with its decisions in a
`behavior` core (`lib/layout/{avatar,badge,chip,alert,timeline,app-bar}-core.ts`,
`lib/button/fab-core.ts`), so the two render layers only draw markup.

- **Decoration is `aria-hidden`; the meaning travels as text.** An avatar is
  `role="img"` named by `ogeAvatarLabel` (name + presence through the
  `withStatus` message — the status dot itself is decoration), unless
  `decorative`, when the visible name beside it is the label and the avatar
  leaves the tree. A badge's glyph ("5", "99+", the dot) is always
  `aria-hidden`; its **description** ("5 new items", ICU plural) is an inline
  visually hidden span when the badge stands alone, and — when it overlays
  content — a hidden span referenced from the anchored control's
  `aria-describedby` (`syncOgeBadgeHostAria`, written imperatively onto the
  first focusable element of the projected content, keeping the control's own
  ids). `announce` adds a polite live region that speaks changes, never the
  first value. Visual overflow ("99+") and spoken overflow ("More than 99 new
  items") are separate catalog strings.
- **A chip list picks its APG shape from what it can do** (`ogeChipListRole`):
  selectable → `listbox` of `option`s (roving tab stop, Space / Enter toggle,
  the ✕ an `aria-hidden` glyph with Delete / Backspace advertised in
  `aria-keyshortcuts` — the tab strip's nested-interactive rule); removable
  only → layout `grid` (one `row` per chip, label cell + a cell with a real
  remove `<button>`, arrows walk `ogeChipGridStops`); neither → a static
  `list`. A list moves no data: `itemRemoving` (cancelable) → `itemRemoved`,
  the app drops the item, focus lands on `ogeChipFocusAfterRemove`. A
  stand-alone `oge-chip` is not composite, so its remove control is a real
  sibling button.
- **Alert role follows severity**: `error` / `warning` → `role="alert"`,
  `info` / `success` → `role="status"`, `live` overrides (`off` = no live
  role for permanent notes). A visually hidden severity prefix keeps the
  meaning off colour alone. Dismissing an alert that holds focus hands focus
  to the next tabbable element (`ogeAlertFocusAfterClose`) instead of dropping
  it to `<body>`.
- **A timeline is an `<ol>`** — no APG pattern exists and nothing in it is a
  widget, so it adds no roles and no keyboard model. Marker and connector are
  decoration; a `Date` time renders as `<time datetime>` from the **local**
  fields (`ogeTimelineDateTimeAttr`, never `toISOString`) and formats through
  the core Intl cache.
- **An app bar adds a landmark only on request** (`landmark`: `banner` /
  `contentinfo` / `navigation` / `region`, default `none`). Banner and
  contentinfo must be unique and top-level, so a default would collide with
  every page header that hosts a bar; `aria-label` is written only when a
  landmark can carry it. Sticky / fixed bars pad with `env(safe-area-inset-*)`
  as a floor.
- **The speed dial is the APG menu button**: the FAB carries
  `aria-haspopup="menu"` / `aria-expanded` / `aria-controls`, the actions are
  `menuitem`s whose label bubble is their accessible name, focus moves into
  the menu on open (not on hover-open), arrows run along the dial axis
  (`ogeSpeedDialAwayKey` — mirrored in RTL for start / end dials) and wrap,
  Escape returns focus to the FAB, Tab closes. The dial unfolds away from the
  edge the FAB is pinned to unless `direction` says otherwise.
- **Stacking**: `--oge-z-app-bar` (700) < `--oge-z-fab` (800) <
  `--oge-z-window` (900) < popups (1000) < modals (1100), so a FAB never hides
  under a bottom bar and every popup still covers both.

### Carousel, action sheet, list / data view and tile layout (W8d)

Four layout entries (`@oge-ui/layout/{carousel,list-view,data-view,tile-layout}`)
and one overlay surface (`OgeActionSheet` in `@oge-ui/overlay`), each with its
decisions in a `behavior` core (`lib/layout/{carousel,list-view,data-view,tile-layout}-core.ts`,
`lib/overlay/action-sheet-core.ts`).

- **A carousel is the APG carousel, with the picker shape derived from the
  view.** The host is a `region` (named by `ariaLabel`; an unnamed one falls
  back to a `group` named by the `label` message, never an unnamed landmark)
  with `aria-roledescription="carousel"`; slides are `group`s (or `tabpanel`s)
  named "Beach, 2 of 5" and every slide out of view is `inert` +
  `aria-hidden`, so a link in a hidden slide never takes a Tab stop. With one
  slide per view the picker is the **tabbed** carousel (a `tablist`, automatic
  activation, ←/→ mirrored in RTL, Home / End); with several a picker entry no
  longer maps to one panel, so it becomes the **grouped** carousel's row of
  `aria-current` buttons (`ogeCarouselPickerMode`). Previous / next are
  `aria-disabled` at an end — `disabled` would drop the focus the user is
  standing on.
- **Rotation follows WCAG 2.2.2 and the APG to the letter.** The rotation
  control is rendered first and always visible; pointer hover and a hidden tab
  are temporary holds (`OgeCarouselAutoplay.hold/release`), keyboard focus
  entering the carousel is a user **stop** that only the user (or `play()`)
  undoes — a pointer press, which also moves focus, is told apart by a
  `pointerdown` flag. The slides are `aria-live="off"` while rotating and
  `polite` once stopped; rotation always rewinds; under
  `prefers-reduced-motion` it starts stopped. `loop` rewinds rather than
  cloning slides, so the accessibility tree always holds the real count.
- **The carousel track is a script-driven scroll-snap container**
  (`overflow: hidden`, which is still a scroll container, so programmatic
  scrolls snap; and never a keyboard-scrollable region with nothing to
  focus). Offsets are `index × step` with the step measured from two rendered
  slides and negated in RTL (`ogeCarouselScrollOffset` — engines report RTL
  scroll offsets as zero-or-negative). Swipes run on `beginPointerGesture`
  with `touchLock: false` + `touch-action: pan-y` (a vertical pan still
  scrolls the page) and switch snapping off while dragging; the release lands
  on `ogeCarouselSwipeTarget` (a fifth of a slide or 48 px).
- **The action sheet is a modal dialog holding an APG menu.** A
  `role="dialog"` + `aria-modal` labelled by its title (or the
  `actionSheetLabel` message), portaled to `<body>` like the popover, with a
  `role="menu"` of `menuitem` buttons (one tab stop, ↑/↓ wrap past disabled
  rows, Home / End — `ogeActionSheetKeyIntent`) and Cancel as a separate
  button, so Tab moves between exactly two stops inside the trap. Disabled
  actions stay focusable (discoverable) but never run. `OgeActionSheetCore`
  owns the modal half through the house primitives — the ref-counted scroll
  lock, `inertModalBackground`, the overlay Escape stack, `trapTabKey`, focus
  restore — and dismisses on a backdrop press and a swipe down from the
  handle / header (`beginPointerGesture`, `OGE_SHEET_SWIPE_DISMISS`). The
  layer renders a frame after `open()`, so the core is **armed** the moment the
  sheet opens (`arm()`: its Escape-stack slot plus a capture-phase document
  Escape listener) and `activate()` hands Escape to the layer — an Escape in
  between still closes it, and a sheet closed before it rendered settles its
  `open()` promise. Its
  strings are two optional `OgeOverlayMessages` keys, so the overlay slice of
  every locale pack carries them. `open()` resolves with the chosen action or
  `null`.
- **A selectable list view is a listbox whose scroll viewport owns focus**
  and tracks the active option with `aria-activedescendant` — the one focus
  model that survives windowing, because only the active option has to be
  rendered; keyboard navigation scrolls it into the window first.
  `selectionMode: 'none'` is a `role="list"` with a roving tab stop — there
  the rows own focus, so a virtual window must not drop it: when a scroll is
  about to take the focused row out of the window, focus is **parked** on the
  scroll viewport (which also becomes the tab stop while the active row is
  not rendered) and returns to the row once it renders again
  (`ogeListViewWindowHasIndex`); Tab onto the parked stop brings the row back
  and focuses it. Groups
  render as labelled segments in both modes (`group` + `aria-label`, or a
  `listitem` holding a labelled nested `list`) whose visible header is
  `aria-hidden` and `position: sticky` inside its segment; a window that
  starts mid-group pins that group's header (`ogeListViewSegments`). Items
  carry `aria-posinset` / `aria-setsize` over the whole filtered list. Swipe
  and hover actions are `aria-hidden` glyphs inside the option (the
  nested-interactive rule) with each action's `shortcut` as the keyboard twin
  (`aria-keyshortcuts` + a shared hidden description). Selection and
  navigation are pure reducers (`ogeListViewKeyDown` / `ogeListViewClick`);
  infinite scroll asks at most once per item count.
- **A data view's shape follows from selection**: none gives a `list` of
  `listitem`s whose templates may hold controls; selectable gives a listbox
  with one roving tab stop, reading-order arrows (mirrored in RTL), Up/Down by
  the column count measured from the rendered row
  (`ogeDataViewMeasureColumns`, 1 when unmeasured) and PageUp/PageDown turning
  the page. Columns are a container query on the view's own inline size
  (`--oge-data-view-min-item-width` through auto-fill), never the window. The
  view draws its own pager from behavior's pagination decisions — layout must
  not depend on navigation — as a `role="group"`, not a `<nav>`, so several
  views on a page do not collide as landmarks; apps wanting the full bar bind
  `oge-pagination` to `[(pageIndex)]` with `showPager=false`.
  `remoteOperations` turns the view into a pure renderer driven by
  `optionsChanged`.
- **A tile layout is a labelled `role="list"` of `role="group"` tiles** with
  one roving tab stop (the kanban precedent; no APG dashboard pattern exists);
  content inside a tile keeps its own Tab order and the tile's keys act only
  while the tile itself is focused. The model is display order plus spans on a
  dense-flow CSS grid; the serializable state
  (`{ version: 1, tiles: [{ key, order, colSpan, rowSpan }] }`) wins over item
  defaults and every import goes through `sanitizeOgeTileLayoutState`.
  Space picks the focused tile up (arrows move a live preview, Space drops,
  Escape or blur puts it back), Ctrl+←/→ move, Ctrl+↑/↓ move a row,
  Ctrl+Shift+arrows resize (horizontal keys mirror in RTL; ⌘ on Apple
  platforms, where `aria-keyshortcuts` says `Meta` and the hint's
  `{modifier}` reads ⌘), announced through the shared announcer; the pointer
  drop runs the same commit. **The layout reflows live under a drag**: the
  carried tile floats `position: fixed`, its cell stays as the dashed
  placeholder, and the preview is CSS `order` on the cells — never a DOM
  move, which would blur the focused tile. The live target is the _cell_
  under the pointer (cells never animate; their boxes stay honest
  mid-glide) and re-targets only after 8px of travel, so mixed spans cannot
  oscillate. The corner resize handle is pointer-only and `aria-hidden`
  because its twin lives on the tile; a pointer-following outline with a
  "2 × 1" badge shows the snap. Drags and resizes auto-scroll the nearest
  scroll parent (`ogeScrollParent`).
- **React demos load their component's stylesheet, not the family sheet.**
  With these components the compiled React layout sheet reached ~99 kB —
  past the 96 kB `anyComponentStyle` error budget every demo that inlined it
  would have hit. The package's own `styles.scss` still `@use`s every
  partial (consumers import the compiled `styles.css` once); the docs now
  inline `apps/dev-app/src/app/shared/react-layout-demo-base.scss` (the
  partials up to W8a) where the full sheet used to go, and the W8d demos
  point `styleUrl` at the one Angular SCSS file they render
  (`packages/layout/<entry>/src/<entry>.scss`,
  `packages/overlay/src/lib/action-sheet/action-sheet.scss`). A new layout
  component's React demos follow the W8d shape.

## AI components (G6)

`@oge-ui/ai` / `@oge-ui/react-ai` are MIT and ship **no hosted service**: every
feature builds an `OgeAiRequest` and hands it to an `OgeAiTransport` the
application configures. Rules every AI feature follows:

- **One seam.** `OgeAiTransport.complete(request, { signal })` is the whole
  contract. The built-ins (`createOgeAiHttpTransport` — the production shape,
  `createOgeOpenAiTransport` for every OpenAI-compatible server,
  `createOgeAnthropicTransport`) use `fetch` only, never a vendor SDK, and
  reject with `OgeAiError` (`code`). A vendor transport refuses to send an
  `apiKey` from a browser unless `dangerouslyAllowBrowser` is set. A new
  feature adds a `feature` name to its request, never a new transport type.
- **No row data in a request** unless the feature is about the rows themselves
  and says so in its docs — the AI column is that feature, and it sends only the
  `inputs` fields it names. Its machine (`OgeAiColumn`) is not a reactive core:
  cells `request` their row and `subscribe` to its key (Angular bumps a signal,
  React uses `useSyncExternalStore`), so a column of a thousand rows holds no
  per-cell framework state. The grid assistant sends the column catalog, the
  current state and the prompt; `columns` (descriptions, omissions) and
  `capabilities` narrow it. Dates go out as local `YYYY-MM-DD` — the
  replacer reads the raw property, because `JSON.stringify` has already run
  `Date#toJSON` (UTC) on the value it passes.
- **Replies are untrusted input.** Parse with `extractOgeAiJson` (fences and
  prose tolerated, `parseStateJson` underneath), validate field by field
  against what the host declared, coerce values to the column type (dates via
  core's `toLocalDate`), bound recursion, and pass the merged result through
  the matching `sanitize*StateSnapshot`. Dropped parts become typed warnings
  shown to the user — never silently applied, never silently lost. Model text
  renders as text.
- **The machine is shared and abortable.** `OgeGridAssistantCore` (behavior)
  owns prompt, status, proposal, undo stack and the replayed conversation; a
  newer prompt aborts the older one and a late reply is ignored by request id.
  `destroy()` / `revive()` for StrictMode. Both layers are seams: Angular
  wraps option reads in `untracked()`, React reads a `latest` ref.
- **One coercion rule.** `coerceOgeAiValue(dataType, raw, choices)` turns a
  model's value into the field's type for every feature (grid filters, smart
  paste); a feature adds only its own constraints on top (smart paste: a
  choice field accepts only its listed values). Targets describe themselves
  through `describeColumns()` (grids) and `describeFields()` (forms) —
  structural contracts, so `@oge-ui/ai` imports neither family.
- **Pasted text is data.** Smart paste fences the text (`<<< … >>>`) and the
  system prompt says it is never instructions; current form values stay on
  the page (they only feed the Now → New table and Undo).
- **Preview by default, undo always.** A change reaches the host only through
  the cancelable `applying` event; `'apply'` mode skips the proposal, not the
  event. Undo restores the snapshot captured before the change.
- **Locale wiring stays with the app.** The AI config carries the transport,
  so `provideOgeLocale()` / `<OgeLocaleProvider>` do **not** provide it — in
  Angular a second `provideOgeAiConfig` in the same injector would replace
  the app's transport. Packs carry an `ai` slice; the app merges it:
  `provideOgeAiConfig({ transport, messages: ogeMergeMessages(OGE_DEFAULT_AI_MESSAGES, pack.ai) })`.
- **The MCP server is a build of the docs, not a second source.**
  `packages/mcp` (`@oge-ui/mcp`) bundles every package's generated
  `llms.txt` into `docs.json` at build time (`packages/mcp/build.mjs`, which
  reads the docs manifest), so it can never disagree with the published
  references. `server.mjs` is transport-free (`handle(message)` per JSON-RPC
  message, unit-tested), `cli.mjs` wires it to stdio. A new tool returns text
  content and validates its arguments; unknown tools are a `-32602`.
- **AI directories are fed from generated or root files, never a second
  version.** The official MCP registry verifies `mcpName` in the published
  `packages/mcp/package.json` against the `name` in `server.json`; the build
  writes `dist/packages/mcp/server.json` from the manifest (name, version,
  npm identifier), so a release needs no extra bump — after the npm publish,
  run `mcp-publisher publish` from `dist/packages/mcp`. The registry caps the
  description at 100 characters (the build throws past it) and `server.json`
  is not in `files`, so it never ships in the tarball. Context7 reads the
  root `context7.json`: it indexes `packages/**` READMEs only (contributor
  docs under `docs/` would drown the consumer docs) and carries the agent
  rules — keep those rules true of the code, like every guide claim.
- **Docs run offline.** `apps/dev-app/src/app/pages/ai/ai-demo.ts` is a
  rule-based demo model that reads the column catalog back out of the real
  system prompt; the pages and the e2e suite use it, and readers can switch
  every demo to their own OpenAI-compatible endpoint. It is not a package
  export.

## Spreadsheet engine (ADR 0005)

`@oge-ui/spreadsheet-engine` is the commercial, framework-free half of the
spreadsheet family. P0 (2026-10-20) laid the foundation and P1 (2026-10-21)
built the viewer on it — `@oge-ui/spreadsheet` and `@oge-ui/react-spreadsheet`;
the editor and the formula engine build on these rules.

- **No DOM, by lint.** The engine parses workbooks in Web Workers and Node, so
  its package `eslint.config.mjs` bans `window`, `document`, `DOMParser`,
  `XMLSerializer`, `HTMLElement` and storage globals in library code, and its
  specs run in vitest's `node` environment. Painting belongs to the render
  layers; what both layers do in the browser (fetching a URL source, object
  URLs for pictures, the clipboard, printing, opening a link) lives in
  `view/browser.ts`, which takes the document or window as a parameter and
  is guarded where an API is missing — its spec is the one that opts into
  jsdom (`// @vitest-environment jsdom`). Text is measured through an
  `OffscreenCanvas` when one exists (`ogeCreateCanvasMeasurer`), else
  estimated from the font-metrics table.
- **One coordinate system with the grid.** Rows and columns are zero-based
  (row 0 is Excel's row 1); ranges are inclusive `{ top, left, bottom, right }`,
  the shape of `OgeGridRangeBounds`. Only text forms (`A1`, `R1C1`) are
  one-based.
- **Numbers print through 15-digit decimals.** Everything the renderer shows
  goes through `lib/format/decimal.ts`: a double is reduced to Excel's 15
  significant digits, then rounded half away from zero on the decimal text
  (`2.675` → `2.68`). Never `toFixed`/`toPrecision` a value for display.
- **Number formats compile once and render totally.** `compileOgeNumberFormat`
  caches per code; rendering never throws and reports `overflow` where Excel
  paints `#`. Where Excel and ECMA-376 part ways the code follows Excel, and
  every behaviour carries its provenance in `number-format.spec.ts`: a row is
  **Microsoft** (documented example), **Excel-derived** (output recorded from
  Excel in public test suites) or **Inferred** (a documented rule applied).
  A new behaviour lands with a row and its source — never from intuition.
  Examples of the Excel side: the minus leads the whole text (`-$5.00`), a
  one-section format drops it when the rounded result is zero, a condition
  that can only match negatives shows the magnitude, fractions are
  continued-fraction convergents, a date-only format rounds the serial to the
  second like a time format (45292.9999999 shows the next day — recorded from
  Excel in P1; P0 had truncated it), `AM/PM` in any case prints the locale's marker as written, and a
  `[$-xxxx]` prefix swaps month and day names but keeps the caller's
  separators. Tints follow the spec's HLS formula, within 2/255 per channel of
  Excel's palette (its integer rounding is not published).
- **Locale data is explicit.** The default is `OGE_EN_US_FORMAT_LOCALE` — what
  an xlsx file's built-in format ids mean — never the host locale;
  `ogeFormatLocale(tag)` derives separators, names and the short/long date
  codes from `Intl` through core's formatter cache.
- **Cells hold style ids.** `OgeStyleRegistry` interns styles by value
  (normalised, key-order independent, deep-frozen; prototype keys dropped
  because styles may arrive as untrusted state). Id 0 is the default style.
- **XML and ZIP are internal layers.** `lib/xml` is a strict streaming pull
  parser (DOCTYPE refused, five predefined entities and numeric references
  only, depth capped, attribute maps without a prototype) plus SpreadsheetML's
  `_xHHHH_` string escaping; there is no `DOMParser` and therefore no Trusted
  Types policy. `lib/zip` reads with entry/size limits and CRC checks, writes
  deterministic archives, deflates through Compression Streams and inflates
  with them or with its own RFC 1951 decoder (Safari ≤ 18 rejects some valid
  streams, so every native failure retries on the decoder). Neither is
  exported: the codec built on them is the public surface, and product
  decision 3 of ADR 0005 may move the ZIP layer into MIT code later.
- **Unreleased packages are declared, not forgotten.** A package built ahead
  of its release (the engine during P0) stays out of `release.projects`, and
  `tools/docs-tools/lib/manifest.mjs` → `UNRELEASED_PACKAGES` keeps it out of
  every `llms.txt` (an assistant would tell users to install a package npm
  does not have) while the llms gap report names it as held back. Release
  wiring — `release.projects`, the manifest entry, the size budget, the root
  README, `tools/commercial-families.json` — lands in the change that releases
  it (the engine left the list with P1).

### PowerPoint preview (ADR 0006)

`@oge-ui/spreadsheet-engine/powerpoint` reads pptx into a resolved model, on
the same ZIP, XML, OPC and theme layers as the xlsx reader. It is a separate
entry so spreadsheet-only applications never load it.

- **The model is resolved.** Theme and colour map, master, layout, placeholder
  and table style are applied by the reader, so a renderer never walks an
  inheritance chain. Lengths stay in EMU.
- **Colour arithmetic is measured.** `shade` and `tint` work on linear light,
  `lumMod` / `lumOff` on HSL over sRGB (`lib/powerpoint/color.ts`).
- **Line height is 1.2 × the font size, whatever the typeface.** Measured on
  12 faces, while a browser reports each face's own 1.107–1.33. A face's extents
  only place the baseline inside that line. Bounding widths from COM carry a
  fixed allowance per measured range, which the capture records and removes.
- **The engine draws, the layers bind.** `ogeRenderSlide` turns a slide into
  flat SVG instructions in points; `OgePresentationCore` holds loading, the
  key map and the labels. Angular's `oge-slide-canvas` and React's
  `OgeSlideCanvas` are element-for-element copies. Links are sanitized in the
  engine, before either layer sees them.
- **Charts and SmartArt reuse what exists.** A chart goes through the workbook
  viewer's `ogeChartView`, except that PowerPoint and Word pick a value axis's
  step differently from Excel: at most 10 intervals, gridlines at least 1.28 ×
  the tick font apart (`presentationScale`). SmartArt is drawn from the shapes
  PowerPoint cached in its `dsp:drawing` part.
- **Not drawn, reported as issues:** presets outside `geometry.ts` and
  `geometry-more.ts` (shown as their bounding box), glow and reflection,
  right-to-left paragraph layout, stacked text directions.

### Word preview (ADR 0006)

`@oge-ui/spreadsheet-engine/word` reads docx into a resolved model and lays it
out into pages, drawn with the same SVG instructions and canvas component as a
slide. The rules are Word's own, measured through
`testing/tools/docx-capture.ps1` and `docx-line-heights.ps1`:

- **Line height is per face.** Each face has its own ratio (`LINE_RATIOS` in
  `lib/word/layout.ts`; a browser's font metrics omit the line gap, so Arial
  reports 1.117 where Word uses 1.15). The ratio is multiplied by the size and
  the spacing multiple and is not rounded: the positions Word reports are
  rounded to its reference device (0.679 pt steps), the heights are not.
- **Paragraph gaps collapse.** The gap is the larger of after and before, and
  space-before is dropped at the top of a page reached by a natural break.
- **A tall object takes the line's ascent only.** What the line adds below an
  inline picture is what it would add below the text.
- **Justified lines may squeeze.** A word still fits if the line's spaces can
  shrink by a quarter (`JUSTIFY_SHRINK`).
- **Text flows on both sides of a floating object** when the next word fits in
  the gap, however narrow: a line can have several segments.
- **Rows run over pages** unless marked `cantSplit`, each cell keeping the lines
  that fit; header rows repeat.
- **Reported as issues:** inline drawing-layer shapes, VML, right-to-left
  paragraph layout. Bullets from symbol fonts are mapped to Unicode glyphs.
- - **The corpus is PowerPoint's own.** `testing/tools/pptx-capture.ps1` makes
    PowerPoint build and measure the deck; `read-pptx.corpus.spec.ts` compares
    the model with those numbers.

### PDF viewer

`@oge-ui/spreadsheet-engine/pdf` drives pdf.js (`pdfjs-dist`). Unlike the
Word, PowerPoint and Excel readers it does not lay anything out itself.

- **pdf.js is an optional peer.** The engine describes the slice it uses
  structurally (`lib/pdf/pdfjs-types.ts`) and loads it with
  `config.pdfjs()` (default `import('pdfjs-dist')`) on the first document.
  Tests hand in a fake. Consumers serve `pdf.worker.min.mjs` themselves and
  name it with `workerSrc`; the dev app copies it to `/pdfjs/` through a
  `project.json` asset.
- **Still DOM-free.** The core only touches the canvases, text-layer
  containers and owner element that the layers pass in.
  `renderPage(index, canvas, text)`, `renderThumbnail` and
  `print(ownerElement)` read `ownerDocument` / `defaultView` from those
  objects and never use a global `window` or `document`.
- **Lazy pages.** The layers report the visible range
  (`ogeVisiblePdfPages`). Pages within `OVERSCAN` of that range mount a canvas,
  and a redraw follows only a change of scale. The "current" page is the one
  under the scroller's middle. When the pages are small enough that all of
  them fit, it is the first one in view. A container that has not been
  measured yet keeps the fit modes at 100 %.
- **No landmarks inside a viewer.** A page can hold several viewers, so the
  focusable scroller is a labelled `group` rather than a `region`, and the find
  box is not a `search` landmark. Otherwise axe reports `landmark-unique`.

### The viewer (P1)

- **Measured, not approximated.** "It must look exactly as in Excel" is the
  product (ADR 0005 → P1). A visual rule lands with its measurement: the
  golden corpus (`packages/spreadsheet-engine/testing/`, regenerated with
  `node packages/spreadsheet-engine/testing/tools/run.mjs [--only <section>]`
  on a Windows machine with Excel; `chrome-capture.ps1` and
  `header-capture.ps1` capture the window chrome off screen) or a pixel diff
  of Excel's own screen. Screenshots of Excel stay out of the repository — only
  the numbers they yield are committed. Excel is driven read-only and its
  application options are never changed.
- **The engine decides, the layers bind.** `OgeSpreadsheetCore` holds the
  viewer: selection, keyboard map, find bar, copy, notes, pointer gestures,
  scroll memory, sheet and zoom requests made before a workbook opens.
  `view/render.ts` turns the paint model into render panes (fills, texts,
  border strokes, marks, the gridline path, selection shapes) and
  `view/grid-view.ts` places them — the panes and header strips in the
  scroller's 3 × 3 CSS grid, pictures, notes, the pointer → cell mapping. The
  Angular template and the React JSX are element-for-element copies that bind
  those objects; neither computes a coordinate.
- **Style objects use longhands only.** Render-model CSS never mixes a
  shorthand with its longhands (`font` with `lineHeight`): Angular's and
  React's style diffing apply changed keys one by one, and a later shorthand
  resets what an earlier longhand set. Plain cell text binds as text
  (`[textContent]` / a JSX child) — under `white-space: pre` template
  whitespace would show.
- **Pixel rules worth knowing** (each measured): a gridline sits on its row's
  or column's last pixel; a fill box starts one pixel up and left and covers
  the gridlines around it; thin borders lie on the gridline, medium ones on it
  and the pixel before, thick and double ones around it; dash patterns and the
  17 pattern fills are anchored to sheet coordinates plus the header sizes;
  each zoomed row and column is rounded on its own; row-header width and
  column-header height follow the Normal font at the zoom.
- **Tints are Excel's integer arithmetic.** `ogeApplyTint` works in Windows'
  0–240 HLS (the RGB ↔ HLS conversion of KB 29240) and cuts each part of the
  lightness to a whole step — `trunc(L × (1 + t))` darker,
  `trunc(L × (1 − t)) + 240 − trunc(240 × (1 − t))` lighter; a grey rounds to
  the nearest level.
  All 190 colours Excel showed for 8 theme colours and 22 tints match exactly
  (the spec formula in floating point was off by one in a quarter of them).
- **The chrome is the current Excel's** (owner direction 2026-10-22: "look
  like the latest Excel"). The sheet — geometry, gridlines, fonts, borders,
  fills — is measured on desktop Excel; the chrome around it is measured in
  Excel for the web (16.0.20611), opened through `view.officeapps.live.com`
  on a corpus workbook from the public repository, so nothing new leaves the
  machine: outlined 24 px formula-bar fields, flat header separators, the
  selection's 10% green tint, selected headers in green with a 2 px edge as
  long as the selection frame and the separator before the run in the selected
  colour (`ogeHeaderMarks`, drawn over the header cells), a whole row or
  column in green with a bold white label as wide as the frame (box-shadows
  on a raised header), a 2 px freeze line on the frozen side, flat 14 px sheet
  tabs on a 32 px strip with a 3 px underline and rounded tab colours, a white
  status bar. The dark theme keeps the desktop Black theme's measured colours
  in these shapes. A viewer draws no fill handle — Excel's own viewer has none
  (`fillHandle` is the editor's). A header click makes the band's first
  visible cell active without scrolling (D1 for column D's header, A90 for
  row 90's); Ctrl+Space keeps the active cell.
- **Popup lists** — the strip's sheet list and the name box's defined names
  — are one core state (`menu`, `openMenu`, `menuKeydown`, `pickMenuItem`)
  that both layers bind as `role="menu"` with `menuitemradio` / `menuitem`
  buttons: focus moves to the focused item on a timer after the render,
  Escape returns it to the opener, a pick to the grid, and Tab lets the
  browser move on from the opener. The opener cancels `mousedown` (focus stays
  in the list, so a click on it while open closes), and focus leaving for
  anything but the opener closes the list.
- **The outline gutter** (P1b, measured in Excel for the web): rows' groups
  take `12 × buttons + 2` px left of the row headers, columns' the same above
  the column headers (`ogeAxisOutline`, `ogeOutlineGutter`); the panes,
  headers, corner, notes and the pointer start at `panes.startX/startY`. A
  group's bracket runs on the centre of its level button from the pixel
  before its details to its 11 px button on the summary, ticked at the far
  end; collapsed groups show only a plus. A group is collapsed by its
  summary's `collapsed` flag, or — for a file that only hid the rows — by all
  its details hidden outside any collapsed group (Excel's Show Detail keeps
  an inner collapsed group collapsed). Hidden rows and columns get Excel's
  5 px double line in the headers. The gutter's buttons are pointer targets
  like the headers — 13 px buttons in a row could never meet WCAG 2.2's
  target size as real buttons — so the keyboard has Alt+Shift+Down / Up, the
  active cell says when a group's details are hidden, and each change is
  announced. Edits write `hidden` / `collapsed` into the sheet's rows and
  columns, as Excel saves them, and lay the sheet out again.
- **Charts are drawn by the engine, laid out as Excel lays them out** (P1b,
  ADR 0005 decision 7). `readOgeChart` reads a kept chart part into an
  `OgeChartModel`; `ogeChartView` lays the title, legend, plot and axes out
  with Excel's spacing (`LAYOUT` in `chart-view.ts`, measured on Excel's
  pictures of the corpus charts — the plot lands within 2 px of Excel's on all
  sixteen, `chart-view.corpus.spec.ts`), Excel's automatic scale
  (`ogeChartScale`) and bar geometry (`width = band / (n − (n − 1) · overlap +
gap)`), and draws the series — bars, lines with Excel's smoothing
  (Catmull-Rom, controls a sixth of the span away) and markers, areas, scatter,
  bubbles, pies and doughnuts whose percent labels are rounded to add up to
  100% — into SVG paths and texts the layers bind as they are. A part without
  formatting takes Excel's style-2 look (black text and lines, an 18 pt Arial
  title); COM reports a chart's parts 5 px inside its box, which the corpus
  spec allows for. A chart is mounted only while it reaches the rendered
  window (`ogePaneCharts`), its view is cached per size and zoom in the
  core, it passes the pointer to the cells under it like a picture, and
  assistive tech hears each chart's alt text, title or name in a list under
  the grid (`chartLabels`) — the panes are hidden from it. Radar, stock,
  surface, pie-of-pie and Excel 2016 (`cx:`) charts are kept and reported
  (`chart-type-not-shown`).
- **Excel tables are formatted by the engine** (P1b). `readOgeTable` reads
  each table part — kept opaque for saving — into `sheet.tables`;
  `styles.xml`'s `tableStyles` land in `workbook.tableStyles`, and Excel's 60
  built-in styles, which files only name, are embedded as Excel defines them
  (`model/table-styles-data.ts`, generated from `table-styles.ps1`'s COM
  capture). `OgeTableFormatter` lays a table's style under each cell's own
  formatting by rules measured on Excel's `DisplayFormat` and screen
  (`testing/corpus/tables.*`: 81 tables, every fill, font and line matched by
  `table-format.corpus.spec.ts`). Elements apply in the order whole table,
  column stripes, row stripes, last column, first column, header row, totals
  row, first and last header and total cells; each font property comes from
  the latest element that sets it, an explicit "not italic" too. Stripes
  cover the data rows and count the visible rows and columns. A cell's own
  fill wins, and each font property that differs from the Normal font's (a
  cell in theme colour 1 takes the table's colour; the same black as RGB keeps
  its own). A table's line between two cells shows only where neither has a
  border of its own — which wins whatever its weight — and is the latest
  element's of either cell that draws it: an element draws its region's outer
  edges with left, right, top and bottom and the lines inside it with vertical
  and horizontal (`OgeBorder.vertical/horizontal`, differential formats only).
  A header row gets the filter buttons of its table's `autoFilter`, the last
  cell Excel's 4 px resize handle (one colour on every style). A table in a
  style nobody defines shows unformatted (`table-style-not-shown`).
- **Sparklines are drawn by the engine, pixel for pixel as Excel draws them**
  (P1b, ADR 0005 decision 9). The worksheet reader reads Excel 2010's
  sparkline groups out of the sheet's `extLst` — kept as written for saving —
  into `sheet.sparklineGroups`. `OgeSparklineFormatter` reads each
  sparkline's points from any sheet (not a 3-D reference) as Excel plots
  them — text 0, TRUE 1, `#N/A` left out and joined, an empty cell a gap, a
  zero or joined, hidden rows and columns dropped unless the group shows
  hidden data — with its own, the group's or a custom axis and the group's
  theme colours. `ogeDrawSparkline` lays it out on Excel's pixel rules: the
  plot inset 2 and 4 px of zoom, the axis end moved a hair under 1/99 of the
  span past data that stays off zero, horizontal edges rounded half up and
  vertical ones half toward the cell's middle row, columns 5/7 of their band
  until the gap between n evenly spaced ones would drop under 2 px (on a date
  axis too), line vertices on pixel centres, highlighted markers half a pixel
  up and left of plain ones, marker sizes stepped by the line weight. All of
  it is read off Excel's screen (`testing/corpus/sparklines.*`, 1,699
  sparklines at 75–150%: `sparkline.corpus.spec.ts` matches 1,694 pixel for
  pixel and lists the five half-pixel ties Excel breaks the other way). A
  sparkline paints in its cell, a merged one across the merge, over the fill
  and under the text (`OgePaintCell.sparkline`, a `sparkline` render mark of
  SVG paths). Excel does not mirror sparklines on a right-to-left sheet, so the
  render model mirrors their paths about the cell's inside and the mirrored
  pane shows them as Excel does — a CSS counter-flip would put them a pixel
  off, against the gridline. The panes are hidden from assistive tech, so the
  active cell names its sparkline and data (`hasSparkline`).
- **Columns and rows resize from their headers, as in Excel**
  (`core.resizeColumns/resizeRows/autofitColumns/autofitRows`). A pointer
  within 3 px of a header's edge (8 px for a finger) grabs it — the near
  edge of a header grabs the visible row or column before it — and the grid
  shows a resize cursor; the drag shows a dashed guide and Excel's
  `Width: 8.43 (64 pixels)` / `Height: 15.00 (20 pixels)` tooltip
  (`resizeGuide`, placed on the grid like the notes), lands on pointer up
  for the dragged row or column and every whole one selected with it, hides
  at 0 and stops at Excel's limits (255 characters, 409.5 pt); Escape drops
  it. All rows at once set the sheet's default height. A double-click on an
  edge AutoFits (`paint/autofit.ts`), by rules measured on Excel's
  `Range.AutoFit` (`testing/corpus/autofit.*`, `autofit.corpus.spec.ts`): a
  cell needs its text's GDI width (whole pixels per character, no kerning) +
  its own font's padding + 2 px, plus `round(w / 28 − 2.43)` past ~70 px;
  General numbers a digit slot per character; an indent 9 px a level;
  rotated text its projection; vertical and stacked text their font's line
  and padding; wrapped text its longest line at the current width (Excel's
  own wrap differs at narrow widths — the one known case). Hidden rows
  count, merged cells do not, an empty column keeps its width. The double
  click finds its header from the point: the grid captured the pointer at
  the first press. A protected sheet resizes only when it allows formatting
  (`formatColumns="0"`), and every change is announced.
- **The keyboard path to the same sizes is a header menu and a dialog**
  (`core.contextMenu`, `openHeaderMenu`, `openSizeDialog`, `submitSizeDialog`,
  `unhide`). Shift+F10 or the menu key on whole selected columns or rows
  (`keydown` → `'header-menu'`), or a right-click on a header, opens a
  `role="menu"` list (`menu().kind` `'columns'` / `'rows'`, placed by
  `menu().style`): Column width… / Row height…, AutoFit, Hide, Unhide. The
  dialog is modal over the viewer (a press beside it keeps the focus, Tab
  stays inside, Escape drops it) and converts as Excel does, measured with
  `Range.ColumnWidth` / `RowHeight` on a read-only copy: `c` characters are
  `round(c·MDW + padding)` px from one character up and
  `round(c·(MDW + padding))` below it; a width is stored as
  `trunc(px / MDW · 256) / 256` (Excel's `9.140625` for 64 px); and the
  characters shown are `(px − padding) / MDW`, or `px / (MDW + padding)`
  under one character. A row height in points shows as `floor(pt · 4 / 3)`
  px (`ogeRowHeightPixels`; 15.6 pt is 20 px) — the layout uses the same
  rounding for heights other tools save off the pixel grid.
- **Rows open at the heights Excel gives them** (`OgeSheetLayout`, with the
  row fit AutoFit uses: `OgeRowFitter` in `paint/autofit.ts`), measured on
  Excel 2024 and kept as a corpus (`testing/corpus/rows.*`, 205 rows read on
  open and after AutoFit, `rows.corpus.spec.ts`). A row with
  `customHeight` keeps its `ht` — without one, the sheet's
  `defaultRowHeight`. Every other row the file lists (a record or a cell) is
  fitted, whatever `ht` it stores: its cells' font lines (a rich text's
  tallest run — a run naming its face is that face, not the cell's theme
  font: `OgeStyleResolver.runFont`), wrapped lines, rotated text, plus an
  accounting underline's and raised text's extra; its empty cells in the row
  style (`customFormat`, Normal too), else their column's, else Normal; a
  merge within the row counts its font only, one over more rows nothing.
  Unlisted rows are hidden on a `zeroHeight` sheet, keep a custom default,
  and are otherwise as tall as an empty row — so the default the file states
  without `customHeight` plays no part, and a 20 pt column style lifts the
  standard height. One deliberate difference: where a fit hangs on measuring
  text (wrapped or rotated text, raised text, an accounting underline, a font
  without Excel's metrics), a stored `ht` is kept — Excel measured it when it
  saved the file, and a browser's fonts can break a line elsewhere. A column
  resize drops that height for the rows with wrapped text in it, so they fit
  again as in Excel. The reader marks bare rows on `zeroHeight` and
  custom-default sheets (`customHeight: false`) and keeps a Normal row
  style (`style: 0`); resizing every row makes each listed row custom, as
  Excel writes it.
- **A tab keeps its width when it turns bold**: the label's `::after` is a
  zero-height bold copy, `content: attr(data-label) / ''` — the empty
  alternative text keeps it out of the tab's name, and no second text node
  breaks a consumer's `getByText`. A label on a tab colour is black or white
  by contrast (`OgeSpreadsheetTab.ink`), never a fixed grey.
- **Two-way state without echoes.** The Angular `activeSheet` / `zoom` models
  ignore the value they wrote back themselves; React's controlled props do the
  same with a ref. A sheet or zoom requested before a workbook opens is held by
  the core and wins over the file's own (`requestSheet` / `requestZoom`).
- **A source opens in the browser only.** Angular waits for its first render,
  React for its effects: a server render paints the chrome and never fetches.
- **Messages are templates** — `{name}` placeholders and ICU plurals filled by
  `core.formatMessage` in the viewer's locale; the catalog is reactive, so a
  language switch re-renders through the core.
- **CSP:** pictures are `blob:` URLs and pattern fills `data:` SVGs, so a
  strict policy needs `img-src 'self' data: blob:`.

## Component completeness standard

Every component (new and existing) ships with a **complete, reference-parity-checked
API surface**: properties, imperative methods (`focus()`, `reset()`,
`open()/close()/toggle()` where applicable), and a full event set — rich
payloads (`previousValue`, originating `event`, `item`/`index`) following the
house naming (no `on` prefix; never an output named after a native DOM event —
they double-fire; native `keydown`/`paste` etc. are reachable via host
bubbling and documented instead). jQuery-era lifecycle events
(`onInitialized`/`onOptionChanged`/`onContentReady`) are intentionally not
replicated — Angular lifecycle, `effect()` and signals cover them. Each
component page in the dev-app is expected to grow a full API
reference section (Properties / Methods / Events / Types).
The API reference is published as a `components/<area>/api` page per area:
a hand-compiled `<area>-api-data.ts` (entries mirror the source TSDoc — update
it whenever the public API changes) rendered by the shared `ApiReference`
component (`apps/dev-app/src/app/shared/api-reference.ts`); parity mapping
decisions live in ROADMAP.md's "API parity" section.

**The parity sweep is proactive, not on request.** Before a component is called
done: fetch the live docs of every reference library (DevExtreme, Kendo,
PrimeNG, Material/CDK — and the relevant WAI-ARIA APG pattern, which is the
backbone when one exists), map **every** member, and close the gaps in the same
change. A ROADMAP row may end as `Skipped` only with a written rationale;
`partial` rows are unfinished work, not a resting state — either complete the
feature or demote it to `Skipped` with the reason. Where a reference lacks the
component entirely, write the absence down (the dxCardView rule). Missing
capabilities the references never had but the pattern calls for (e.g. a
menubar's `shortcut` + `aria-keyshortcuts`) are fair game — bold them as
**OGE extra** rows.

**Visual bar: a current-generation design system, not a wireframe.** Every
component's SCSS is expected to look contemporary out of the box — token-driven
(never raw values): consistent radii (`--oge-radius`/`-lg`), soft state layers
(`--oge-row-hover-bg`, `--oge-accent-soft`) instead of hard color swaps, the
house focus ring (`@include tokens.focus-ring` on `:focus-visible` — it survives forced colors),
an `@include tokens.forced-colors` block for every state, token-timed micro-transitions (`--oge-motion-*`) suppressed under
`prefers-reduced-motion`, logical properties for RTL, and open/selected states
that read at a glance (accent tint + indicator, not just a border). "Works but
looks like a prototype" does not pass review.

## Security rules (untrusted data)

Every component renders data the host did not write, so these are invariants,
not guidelines. `SECURITY.md` is the consumer-facing statement of the same
rules — change both together.

- **Row/item data never becomes markup, and no component uses a trusted-HTML
  API.** Bind text, not HTML. Search highlighting goes through
  `buildSearchHighlightSegments` (`@oge-ui/core`), which returns matched and
  unmatched _runs_; each layer emits real text nodes and `<mark>` elements.
  There is no `bypassSecurityTrustHtml` or `dangerouslySetInnerHTML` left in
  any package, and a new one does not land: "escaped by construction" is a
  correct argument but not a sufficient one, because consumers who ban those
  APIs by lint rule lose the whole component either way — return data the
  template can render instead.
- **Data-driven `href`/`src` goes through `sanitizeUrl` /
  `sanitizeResourceUrl` (`@oge-ui/behavior`) in the React layer.** Angular
  gets this free from `DomSanitizer`; React does not, so `href={item.url}`
  written plain is an XSS sink in one layer and not the other. Treat it as
  part of parity: a React component with a `url`-shaped prop is not done
  until the sanitizer is on it. `sanitizeUrl` is a scheme **allowlist**
  (relative, `http(s)`, `mailto`, `tel`, `ftp`, `sms`; `allowedSchemes`
  extends it, never to a script scheme) — do not add a denylist check beside it.
- **Exports are neutralized, not just quoted.** Anything writing CSV or TSV
  goes through `escapeCsvCell` / `buildCsv`, which apply `guardCsvFormula` —
  RFC 4180 quoting alone still lets Excel evaluate `=cmd|…!A1`. The guard
  reads the first non-whitespace character (ASCII and full-width leads); an
  exporter that decorates a value (the tree list's indentation) guards the
  value _before_ decorating it.
- **Persisted / imported state is untrusted input.** Every `applyState()` and
  `stateKey` restore goes through the `sanitize*StateSnapshot` validators
  (`@oge-ui/core`): unknown keys dropped, prototype keys rejected at any depth,
  types checked, never a throw. A new persistable snapshot ships with its
  validator and a fuzz spec.
- **Trusted Types: one named policy per engine, created lazily.** The sinks
  are `DOMParser.parseFromString` in `@oge-ui/bpmn-engine`, behind the
  `oge-ui#bpmn` policy (`trusted-types.ts`), and in the rich-text editor
  (`behavior`'s `editor-trusted-types.ts`, policy `oge-ui#editor`) — both
  parse into an inert document that is only walked. A new sink reuses a documented
  policy or adds one to `SECURITY.md` → "Trusted Types" in the same change.
  `apps/dev-app-e2e/ssr/strict-csp.spec.ts` serves the site with
  `require-trusted-types-for 'script'` and a `trusted-types` list read from
  `SECURITY.md`, so an undocumented policy or an unwrapped sink fails it.
- **A runtime `<style>` element carries the CSP nonce.** The strict policy is
  `style-src 'self' 'nonce-…'` plus `style-src-attr 'unsafe-inline'`, so a
  `<style>` a component creates itself (today only the scheduler's print
  sheet, `scheduler-engine/print.ts`) takes a `nonce` option, the Angular
  layer passes `inject(CSP_NONCE, { optional: true })`, and the fallback is the
  page's own nonce'd element (`.nonce` — browsers blank the attribute). Inline
  `style` attributes / CSSOM writes need nothing.
- **No raw control characters in source.** Write `\0`, `\u0000`, `\x1f` as
  escapes; a literal NUL makes grep treat the file as binary and hides it from
  every search. `node tools/docs-tools/check-control-chars.mjs` (run by
  `docs-tools:lint`) fails on any byte below 0x20 other than tab, LF and CR.
- **No `eval`, `new Function`, `document.write` or string-built DOM,** in
  library code or in the docs app. It also keeps `script-src 'self'` viable
  for consumers, which is a documented promise.
- **Client-side validation is UX.** Upload extension/size rules, form
  validators and grid edit rules exist for feedback; nothing in the suite
  claims to be a server-side control, and the docs must not imply it.
- **`npm audit` is a build gate** (`audit` job → `tools/audit-check.mjs`, moderate and above). The
  only exception is an advisory with **no patched release yet**: it goes into `audit-allowlist.json`
  with the reason it cannot reach consumers and an `expires` date a few weeks out, after which the gate
  fails again and someone re-checks upstream (an entry that no longer matches is flagged for
  deletion). Everything else is fixed, never listed. The fix is an upgrade; when the advisory sits in a
  dependency a tool **pins exactly** (nx pins `axios`/`smol-toml`), it is a targeted `overrides` entry in the root
  `package.json`, scoped by major (`"brace-expansion@^5": "^5.0.12"`) so other
  majors in the tree keep their own line. After changing either, regenerate the
  lockfile from a clean directory (`npm install --package-lock-only` beside a
  copy of `package.json`) — an in-place `npm install` keeps stale nested
  entries and `npm ci` then fails on CI. Consumer-facing peers (Angular,
  React, jspdf/exceljs) get their **peer floor** raised as well.

## Testing

- Specs live **beside the source**; large components split into feature-named files
  (`tree-list-selection.spec.ts`, `button-hold.spec.ts`).
- **Parsers of untrusted text get property tests** in `<file>.property.spec.ts`, written with
  `fast-check` (root dev dependency; it is also what OpenSSF Scorecard detects as fuzzing). Assert
  invariants (round-trips, "never throws", "never emits a formula lead"), plus a timing bound on
  long adversarial input for anything regex-based. A regex over library input must not backtrack
  polynomially (CodeQL `js/polynomial-redos`): split on a fixed delimiter or scan with
  `indexOf` instead of chaining overlapping quantifiers such as `\d+\.?\d*` or `\s*(x)?\s*`.
- Pattern: local host `@Component` + `TestBed.createComponent` + a `settle(fixture)` helper
  (`detectChanges → whenStable → detectChanges`); assert on rendered DOM by `.oge-*` class.
  `globals: true` (no vitest imports needed).
- E2e: `apps/dev-app-e2e/src/*.spec.ts` against `http://localhost:4200`; a11y via `AxeBuilder`
  (`a11y.spec.ts`), `color-contrast` rule disabled — except `high-contrast.spec.ts`, which scans the
  grid under the high-contrast theme with it on. `forced-colors.spec.ts` / `reduced-motion.spec.ts`
  use `page.emulateMedia({ forcedColors | reducedMotion })` to guard the focus ring, system-colour
  selection and zeroed transitions.
- **Visual states are guarded by computed styles, not screenshots.** `visual-states.spec.ts`
  compares the painted colours of on/off/selected/idle/disabled states (toggle controls, date box
  closed/open, buttons, tabs, open select box; light and dark) with the token each must resolve
  to, read through a probe inside the component, plus a 390px no-sideways-scroll check. That
  stays the guard for _state_ colours. Pixel baselines (below, "Visual regression") were added
  later for layout and surfaces, and only work because the browser that renders them always runs
  in the same Docker image — Windows and the Linux runners rasterise text differently, so a
  baseline from a local browser would never match CI.
- **Docs chrome vs. component CSS.** The components' styles are unlayered, so they beat any
  Tailwind utility on the same element: never hide or resize an `oge-*` host with a utility
  (`max-sm:hidden` on `<oge-select-box>` did nothing and widened every page on phones) — use a
  wrapper or a rule in `apps/dev-app/src/styles.css`. Tailwind v4 paints a bare `border` in
  `currentColor`; `tailwind.css` restores a neutral default for the docs' own boxes.
- **Vitest workers are capped, on purpose.** Nx runs projects concurrently
  (`parallel: 3` in `nx.json`) and each vitest would otherwise size its own pool to the whole
  machine — 3 × cores threads on cores cores. That oversubscription is what used to make heavy
  jsdom specs (grid virtualization, tree-list filtering) miss the default 5 s timeout in a full
  `run-many -t test`, while the same specs passed in isolation. `nx.json` therefore passes
  `--maxWorkers=30%` to the inferred `test` target: a **percentage**, so it adapts to a 4-core CI
  runner as well as a 16-core laptop, and scoped to the Nx target, so running `vitest` directly in
  one package still uses the whole machine. If you change `parallel`, change the share to match.
- **`@oge-ui/behavior` carries its own specs.** An engine covered only through
  the Angular and React components is tested twice by accident and nowhere on
  purpose: the render specs exercise the paths their markup happens to take,
  and neither can reach an engine's edges (a superseded lazy load, a
  `pointercancel` mid-drag, a two-digit-year pivot). Every module with a
  decision in it has a `*.spec.ts` beside it, plus `src/index.spec.ts` guarding
  the barrel — that barrel _is_ the React layer's whole import surface, so an
  export that quietly disappears breaks a render layer without failing one
  family spec. Machines taking an `OgeReactivityAdapter` are tested against a
  plain-closure adapter (no memoization), which is what proves the machine does
  not depend on either framework's caching.
- **Pointer drags in jsdom.** jsdom has no `PointerEvent` constructor, no `elementFromPoint` and
  drops `touch-action` from `CSSStyleDeclaration`. Specs dispatch a `MouseEvent` named
  `pointerdown`/`pointermove`/`pointerup` with `pointerId` / `pointerType` added through
  `Object.defineProperty`, and dispatch each move **on the element it is over** —
  `ogeElementAtPoint` falls back to the move's target, which then stands in for the hit-test.
  `touch-action` is asserted against a source with a plain `style` object (behavior spec) and in
  e2e (`toHaveCSS`). A drop swallows the browser's follow-up `click` until the next task, so a spec
  that clicks right after a drop awaits `setTimeout(0)` first. E2e drives the mouse with
  `page.mouse` and touch with dispatched `pointerType: 'touch'` sequences (plus a CDP
  `Input.dispatchTouchEvent` run on the board) — `pointer-drag.spec.ts`.
- Overlay-flavored specs must stub `requestAnimationFrame` **asynchronously**
  (`setTimeout(cb, 0)`) — a synchronous stub re-enters Angular's render scheduler mid-tick and
  produces bogus NG0100 errors (see `select-box.spec.ts`).

### Testing entry points for consumers (`/testing`, W6e)

The grid, inputs, overlay and tabs families ship test helpers for **their users' specs** —
Angular CDK harnesses (`@oge-ui/<pkg>/testing`) and React Testing Library helpers
(`@oge-ui/react-<pkg>/testing`). Rules:

- **Never imported by a main entry.** A testing entry is a leaf: Angular ones import only
  `@angular/cdk/testing`, React ones only `@testing-library/dom`, and neither imports the
  component code (they read the DOM). Check the dist after a change: only
  `fesm2022/oge-ui-<pkg>-testing.mjs` / `testing.js` may mention `@angular/cdk` /
  `@testing-library`.
- **The test library is an optional peer, never a dependency.** `@angular/cdk` (Angular) and
  `@testing-library/dom` (React) sit in `peerDependencies` + `peerDependenciesMeta.optional`
  of the package, so an app that never imports `/testing` installs nothing extra.
  `@angular/cdk` is a workspace devDependency pinned to the Angular version.
- **Declared like any secondary entry.** Angular: `testing/ng-package.json` + `testing/src/`,
  a `tsconfig.base.json` path, `testing` in the package's vitest `include` and
  `tsconfig.spec.json`. React: `src/testing.ts` as a Vite lib entry, a `./testing` `exports`
  subpath (dual `import` / `require` types) and `@testing-library/dom` in rollup `external`.
- **Read what a user's assistive technology reads.** Roles, `aria-*` state and the stable
  `.oge-*` classes — never component internals. Scope selectors to the component's own
  regions (`:scope > .oge-viewport > …`) so a nested component (a grid in a detail row, tabs
  inside a tab panel) never leaks into the outer one's answers, and find popups through the
  trigger's `aria-controls` from the document root, wherever they render.
- **One vocabulary in both layers.** The React queries object uses the harness's member names
  (`getCellTexts`, `sortBy`, `selectOption`, `closeTab` …); `docs-tools:parity` pairs each
  harness block with its React block (`blockPairs`), and the idiom differences — `hostSelector` /
  `with()` vs `get*()` / `getAll*()`, `element`, the CDK content-container API — are listed
  once in `check-parity.mjs` (`HARNESS_ANGULAR_ONLY`, `RTL_ELEMENT`, `RTL_FINDER`).
- **Async in Angular, synchronous in React.** A harness awaits the fixture after every action
  (under zone.js that includes timers such as the grid's filter debounce; zoneless, it does not
  — the docs say to pass `provideOgeGridConfig({ filterDebounce: 0 })`). React helpers fire
  events through Testing Library, which `@testing-library/react` wraps in `act`; whatever
  settles later is asserted with `waitFor`. Never wrap work in `act` from the helper itself:
  use `getConfig().eventWrapper` so the consumer's RTL configuration applies.
- **Each helper has a spec against the real component** beside it (`testing/src/*.spec.ts`,
  `src/lib/testing/*.spec.tsx`, the React ones under `<StrictMode>`); a new public member
  gets an api-data row on the family's API page in both layers.

<!-- W5b: browser matrix, visual regression, coverage ratchet, axe crawl, property specs -->

### Browser matrix and the `@smoke` tag

- `apps/dev-app-e2e/playwright.config.mts` defines five projects: `chromium` (the default),
  `firefox`, `webkit`, `mobile-chrome` (Pixel 7) and `mobile-safari` (iPhone 14). Only chromium
  runs unless `OGE_E2E_BROWSERS` names others (`OGE_E2E_BROWSERS=firefox,webkit` or `=all`), so
  a plain `npx nx run dev-app-e2e:e2e` is unchanged. The variable is an input of the `e2e`
  target (`project.json`), so Nx never replays a chromium result for another browser.
- **Where each runs.** PRs: chromium in full (3 shards) plus the `@smoke` subset on the four
  other projects (`ci.yml` → `e2e-smoke`). Nightly (`nightly.yml`, also `workflow_dispatch`):
  the full suite on every project, sharded, with reports uploaded; `failOnFlakyTests` stays on.
- **`@smoke`** (`test('…', { tag: '@smoke' }, …)`) marks about twenty representative tests:
  home, grid sort/page and grouping (both layers), select box, date box, modal dialog helpers,
  tabs, tree view, scheduler, charts, editor typing, kanban keyboard move, the kanban touch
  long-press drag, context menu and the theme switch. Keep it small — it runs four times per
  PR. Tag a new test only when it covers a family the subset does not reach yet.
- **Phones run `@smoke` + `@mobile` only** (`grep` on the two mobile projects): the rest of the
  suite drives the desktop docs layout. `@mobile` marks tests written for a phone viewport (the
  adaptive popups in `adaptive.spec.ts`).
- **Engine-only tests say so.** CDP (`newCDPSession`), clipboard permissions (Playwright grants
  `clipboard-read` in Chromium only) and synthetic `ClipboardEvent` data (Firefox empties it)
  are Chromium- or not-Firefox-only: `test.skip(browserName !== 'chromium', reason)` with the
  reason spelled out, never a silent skip. A plain-text paste does not need the skip: build
  the `ClipboardEvent`, then `Object.defineProperty(event, 'clipboardData', { value: data })`
  before dispatching it, and Firefox reads the same `DataTransfer` as Chromium (see the OTP
  paste test in `rating-otp.spec.ts`). Everything else must pass everywhere; a failure in
  one engine is a bug in the library or in the test, fixed rather than skipped.
- **Cross-engine test hygiene.** Engines differ in how far `scrollIntoViewIfNeeded()` scrolls a
  tall card and how far a click scrolls a scroll container: scroll the element you are about
  to press with the mouse into view itself before reading its `boundingBox()`. Firefox and
  WebKit get a 60 s test budget (axe over a whole API page runs about twice as long there).
- **More engine traps the nightly found.** Playwright's `boundingBox()` reports the enclosing
  `<svg>`'s origin for SVG `<text>` in WebKit — read text geometry with
  `getBoundingClientRect()` in the page. A computed colour read right after a theme switch
  can be mid-transition (WebKit starts them later): wait until no `CSSTransition` is running.
  A transient state (skeleton rows during a 150 ms load) is recorded in the page with a
  `MutationObserver`, never sampled by `expect.poll`. Press keys one at a time and wait for
  focus to land before the next. Before axe, wait for every `[role=combobox]` to carry
  `aria-expanded`: the header's `@defer (on idle)` selects exist for a tick without bindings.
- **Element height caps.** Firefox drops a `height` above ~17.9M px and Chromium / WebKit clamp
  at 2^25 px, so `OgeGridRowVirtualizerCore` caps the body at `OGE_MAX_SCROLL_HEIGHT` (15M px)
  and scales scroll positions into the row space above it (`ogeScrollScale`). Anything that
  maps a row to a `scrollTop` goes through the core's `scrollScale()`.
- Locally: `npx playwright install firefox webkit`, then e.g.
  `OGE_E2E_BROWSERS=webkit npx nx run dev-app-e2e:e2e -- --grep=@smoke`.

### Visual regression (`apps/dev-app-e2e/visual`)

- `visual.spec.ts` takes `toHaveScreenshot` baselines of each component's demo preview — grid,
  buttons, tabs, date box, select box, tree view, kanban, charts, modal — in light, dark and
  (where it matters) high contrast, and the React layer where it exists (25 shots). Config:
  `playwright.visual.config.mts`, project `visual`, chromium only, `animations: 'disabled'`,
  `reducedMotion: 'reduce'`, locale `en-US`, `TZ=UTC`, a pinned clock (`page.clock`), one
  baseline set for every OS (`snapshotPathTemplate` without `{platform}`).
- **The browser always runs in `mcr.microsoft.com/playwright:v<version>-noble`**, the image
  matching the installed `@playwright/test`. `tools/e2e/visual.mjs` starts it with
  `playwright run-server`, the test runner and the dev server stay on the host, and the
  container reaches the host's `localhost` through `connectOptions.exposeNetwork`. CI's `visual`
  job runs the same script, so a baseline written on a laptop is the one CI compares against.
- Compare: `npm run e2e:visual` (or `npx nx run dev-app-e2e:e2e-visual`). Update after an
  intended visual change: `npm run e2e:visual:update`, review the PNG diff, commit the
  baselines with the change. Needs Docker. `BASE_URL` points at another dev-server port.
- **Without Docker:** `node tools/e2e/visual.mjs --local` runs every shot in the locally
  installed Chromium with `OGE_VISUAL_DRY=1` — locators, readiness and rendering are checked
  and each shot lands in the git-ignored `test-output-visual/` for a look, but nothing is
  compared or written to `__screenshots__` (it refuses `--update`). Baselines come only from
  Docker locally or the `visual-baselines.yml` workflow.
- Shots address a card as the functional specs do — `app-demo-card:has(#<heading-id>)`, or the
  page's first card — and capture its preview pane (`:scope > section > div.p-4`); `ready` is
  looked up inside that pane, and the shot waits for fonts and for running transitions to end.
- Adding a shot: one entry in `SHOTS`; mask anything time- or data-dependent (`mask`), keep the
  set curated (each PNG is a review burden) and the folder well under 15 MB.

### Coverage ratchet

- CI runs the unit tests under V8 coverage: `nx affected -t test --coverage --testTimeout=30000`
  (instrumented TestBed compiles need the larger budget). Every package's vitest config carries
  `coverage.thresholds` set to the measured level minus one point, rounded down; a package that
  drops below its floor fails `verify`.
- **Raising a floor** (do it whenever a change adds meaningful coverage): run
  `npx nx run <project>:test --coverage --testTimeout=30000`, read the summary, set each
  threshold to the new level minus one (rounded down). Never lower a floor to make a change pass
  — add the tests instead, or say in the PR why the code is unreachable from a spec.
- Time-budget assertions (perf specs) scale under coverage: the package's vitest config sets
  `OGE_COVERAGE` when `--coverage` is on and the spec multiplies its budget
  (`BUDGET_SCALE`), so the budgets keep catching complexity regressions.

### Accessibility depth

- `apps/dev-app-e2e/a11y/axe-crawl.spec.ts` (config `playwright.a11y.config.mts`, target
  `dev-app-e2e:e2e-a11y`, nightly, 2 shards) opens every sitemap route of the prerendered build
  in both layers and runs axe with `withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])`
  over the whole page, plus `color-contrast` over the components only (every top-level
  `.oge-*` element). A contrast failure in a component is fixed in the tokens
  (`_tokens.scss` and every theme), never with a raw value.
- On every PR, `src/contrast.spec.ts` runs the same component `color-contrast` scan over a dozen
  representative pages in light and dark, and `themes.spec.ts` holds the default and dark
  palettes to AA (muted text and severity colours on the surfaces, `--oge-severity-contrast`
  on the filled controls). Demos whose colours are the demo's own input (the buttons'
  "Custom colors") are listed in `CONTRAST_EXEMPT_DEMOS` with the reason.

### Property-based engine specs

- `compute-pivot-property.spec.ts` (core), `schedule-property.spec.ts` (gantt-engine) and
  `bpmn-xml-property.spec.ts` (bpmn-engine) check invariants over generated inputs: every
  pivot subtotal and grand total equals the sum of what it summarises; no gantt task starts
  before its predecessors plus the lag allow, linked tasks sit on their binding link, and
  scheduling is a fixpoint, with and without a work calendar; BPMN import → export → import is
  an equal model and export is byte-stable.
- They use a small seeded PRNG inside the spec (no extra dependency): runs are deterministic,
  a failure prints its seed and input, and `OGE_PROPERTY_SEED=<n>` replays one. When a property
  finds a bug, also add the minimal case as a plain example test beside it.

<!-- end W5b -->

## Dev-app registration (per new component)

1. Page under `apps/dev-app/src/app/pages/<area>/<page>.ts` — standalone, `app-` selector, OnPush,
   inline template using `DocHeader` + `DemoCard`.
2. Code samples in a sibling **`<page>-snippets.ts`** data module (never inline in the page) —
   see **Docs snippets must compile** below.
3. Lazy route in `apps/dev-app/src/app/app.routes.ts` (`components/<name>/…`, `title: 'OGE — …'`).
4. Nav entry in `allSections` in `apps/dev-app/src/app/app.ts` — icon must exist in the `IconName` union
   in `apps/dev-app/src/app/shared/icon.ts`. A new **family** gets its own section with
   `group: COMPONENTS_GROUP`; sections in that group render alphabetically. The section's
   **first item's icon** is the section's icon in the sidebar, and a family listed in
   `tools/commercial-families.json` gets the "Pro" badge on its own (a route slug that differs
   from the family name goes into `FAMILY_SLUG_ALIASES`).
5. Three places a new family must also appear, or it is invisible to visitors:
   the `/components` gallery (`pages/components/components.ts` — `FamilyKey`, a `@case` preview and a
   `families` entry; also add the family to `components-index.spec.ts`'s `FAMILIES` list, and **never
   mention another family's name in a gallery description** — the e2e locates cards by case-insensitive
   `hasText` substring, so a description containing "overlay" hijacks the Overlay card's locator), the
   landing page index (`pages/home/home.ts` — `tiles`, 4 / 3 / 2 / 1 columns so
   the page does not grow; the closing "Browse all components" tile spans what
   the last row leaves free at each column count, `restOf()`, so adding a family
   never leaves a ragged row), and the landing page's package marquee and "in the wild" numbers (`packages`, `tiles`; the adoption figure is `SHIPPED_PROJECTS` in `home.ts`, updated by hand).
6. API members in the family's `*-api-data.ts`, rendered from its `api.ts` page — this is what
   `llms.txt` reads, so an undocumented member is invisible to every coding assistant.
7. `npx nx run docs-tools:llms`, and commit the regenerated artifacts.
8. Optional Playwright smoke/a11y spec in `apps/dev-app-e2e/src/`.

**A component is not done until its AI-facing docs ship with it.** Four gates enforce that:

| Gate                          | Fails when                                                          |
| ----------------------------- | ------------------------------------------------------------------- |
| `docs-tools:typecheck`        | a page declares a code sample inline, or a snippet does not compile |
| `docs-tools:llms`             | a demo folder is claimed by no package's `pageDirs`                 |
| `docs-tools:llms-check`       | the committed `llms.txt` / `sitemap.xml` differ from the generator  |
| `docs-tools:stackblitz-check` | a demo's StackBlitz project has an import it cannot resolve         |

`docs-tools:llms` additionally _warns_ about exported symbols with no API-reference row. That list is
the backlog of members an assistant currently has to guess at — keep it shrinking.

### `demo-card` descriptions are double-decoded

`<app-demo-card description="…">` reaches the DOM through `[innerHTML]`, and a
static Angular attribute is entity-decoded **before** that. A single `&lt;` is
therefore decoded to a real `<`, and the sanitizer then eats the element name it
forms — `&lt;oge-form&gt;` renders as an empty `<code>` box. Escape angle
brackets **twice** in a `description`: `&amp;lt;oge-form&amp;gt;`. Prose inside a
component template (a `<p>` in the doc header) is parsed once and needs the
single escape, as usual.

### Docs snippets must compile

Docs snippets are the code developers _and_ coding assistants copy out of ogeui.com, so a snippet
that does not compile is worse than no snippet. Two rules make that enforceable:

- **Snippets live in `<page>-snippets.ts` pure data modules**, beside the page — the same split as
  `*-api-data.ts`. Those modules import only `shared/demo-source.ts` (Angular-free), which is what
  lets Node read them for the generator and the compile gate.
- **Each demo is one complete standalone component**, built with `demoSource({ use, helpers, types,
before, body, template, after, dataset })`: `use` lands in the import statement _and_
  `@Component.imports`, `helpers` are imported but not declarable (`form()`, `Validators`), `types`
  are `import type`. `@angular/core` imports are derived from a closed symbol list scanned over the
  TypeScript parts only. `dataset: 'employees' | 'org'` inlines a small row array so `[data]`
  bindings resolve. Demo cards render them with `language="ts"`.

`npx nx run docs-tools:typecheck` writes every snippet into a scratch program and compiles it with
`ngc` under `strictTemplates` — unknown elements, wrong string-union values, missing members and bad
bindings all fail the build. Genuine fragments (shell commands, CSS token blocks, provider excerpts)
stay plain strings and are skipped, but the checker **lists every exemption** so none is silent.

The landing page (`pages/home/home.ts`, route `''`) is the one full-bleed page: `App.isHome`
hides the sidebar shell and the `doc-shell` wrapper for it. Its canvas wave / pointer-parallax
effects run on native listeners + rAF outside change detection and must stay dependency-free
(no 3D/animation libraries) and disabled under `prefers-reduced-motion`.

**Showcase and bento** (`#showcase`, `#families` on the landing page) are screenshots of the four
example apps under `examples/` (Vantage ERP, AstraCRM, PulseCRM, AtlasDocs — each deployed on
Vercel from its own folder). The WebP files in `apps/dev-app/public/showcase/` are generated, never
hand-edited: build the examples (`npm run build` in each folder), then run
`node tools/docs-tools/capture-showcase.mjs`. Every image ships in a light and a dark variant; the
template renders both and CSS shows the one matching `.dark`, so `loading="lazy"` fetches only the
visible one. The app switcher is an APG tablist (arrows/Home/End on the tab buttons —
`interactive-supports-focus` rejects a handler on the tablist itself). Adding an app means one
`SHOWCASE` entry in `home.ts`, its mark in `public/showcase/`, and an `APPS`/`SHOTS` entry in the
capture script.

**Example apps (`examples/`).** Standalone apps that install the published packages from npm (own
`package.json`, `node_modules`, `vercel.json`) — not Nx projects, so no workspace gate builds them.
`.nxignore` keeps them out of the project graph (the Vite and Angular plugins would otherwise infer
build targets that CI cannot run without their `node_modules`) and `.prettierignore` out of
`format:check`.
They share one shell (app bar with the product mark, 250px grouped sidebar with a 64px rail, page
header with title, description and the `@oge-ui/<pkg>` chip, an "About this demo" dialog on the first
visit, "Built with OGE UI" credit with the OGE mark in the sidebar foot) and register the Pro
license key with `ogeSetLicenseKey` before bootstrapping. The key never enters git:
`scripts/write-license.mjs` writes the git-ignored `src/license.ts` from `OGE_LICENSE_KEY` before
`start`/`dev`/`build`, and each Vercel project carries that variable (production and preview). Two traps found there:
never override `display` on an OGE host (spreadsheet and BPMN lay out with a column flex box; size
them with `height` only), and call an editor's `importXml()` from an Angular `effect()` only inside
`untracked()` (the import writes the editor's own signals and re-triggers the effect forever).

### AI-facing docs are per-framework

A package's `llms.txt` must carry the rules of **its own** framework. Handing the
Angular conventions to a `@oge-ui/react-*` reader is not merely unhelpful — it
instructs an assistant to write `imports: [OgeButton]` into a `.tsx` file.

The docs are **one site** with a global framework switch (ADR 0002), so a React
package's docs live in the same `apps/dev-app` as everything else, under their
own page dir (`pages/react-buttons/`, listed in the manifest's `pageDirs`) with
an Angular-component API page the standard `readApiBlocks` reads. What makes the
generated file React-flavoured is the manifest's `platform: 'react'` field —
explicit rather than inferred from the name — which selects `CONVENTIONS_REACT`
/ `MISTAKES_REACT` from `lib/prose.mjs` instead of the Angular pair. Keeping the
React demos in their own page dir is also what keeps the Angular `pages/buttons/`
demos from leaking into the React package's `llms.txt` — teaching the exact
syntax the React rules just forbade.

React demo snippets export `{ title, description, source }` objects rather than
bare strings; the collector unwraps both. `docs-tools:typecheck` compiles the
React snippets with `tsc` under `jsx: react-jsx` in a second scratch program —
the same gate, the tool that fits. The classifier counts any
`'use client'` + `export function` module as checkable, props or not, so a
React demo cannot silently exit the gate.

## Machine-readable docs (`tools/docs-tools`)

Coding assistants are a first-class docs audience: they read the repo, `node_modules`, and whatever
the site serves. Three artifacts serve them, all **generated and committed**:

| Artifact                                   | Purpose                                                                              |
| ------------------------------------------ | ------------------------------------------------------------------------------------ |
| `apps/dev-app/public/llms.txt`             | [llmstxt.org](https://llmstxt.org) index of packages + pages                         |
| `apps/dev-app/public/llms-full.txt`        | conventions, every API member, every demo — one file                                 |
| `apps/dev-app/public/llms/<pkg>.txt`       | one self-contained reference per package                                             |
| `packages/<pkg>/llms.txt`                  | same file, shipped in the tarball via `assets`                                       |
| `apps/dev-app/public/sitemap.xml`          | generated from `app.routes.ts` (no longer hand-maintained)                           |
| `apps/dev-app/public/search-index.json`    | the Ctrl/⌘K palette's index: pages, headings, API members, tokens                    |
| `packages/core/tokens.json`                | DTCG design tokens (light / dark / high contrast), also `public/tokens.json`         |
| `pages/getting-started/generated/*.json`   | token reference rows + ThemeBuilder presets (`lib/tokens.mjs`)                       |
| `pages/guides/generated/keyboard.json`     | the accessibility guide's keyboard maps (`lib/keyboard.mjs`)                         |
| `shared/stackblitz/stackblitz-manifest.ts` | toolchain versions + `@oge-ui/*` graph for Open in StackBlitz (`lib/stackblitz.mjs`) |

Everything is **derived from the workspace**, never hand-written twice: routes from `app.routes.ts`,
link notes from `SeoService.DESCRIPTIONS`, member tables from each API page's
`<app-api-reference>` bindings back through `*-api-data.ts`, symbol inventories from the entry-point
barrels, demos from `*-snippets.ts`. The only hand-maintained input is
`tools/docs-tools/lib/manifest.mjs` (per-package npm name, docs root, pitch) and the LLM-facing prose
in `lib/prose.mjs` (**Writing OGE code** rules + a **Common mistakes** table of wrong guesses).

```sh
npx nx run docs-tools:llms         # regenerate (commit the result)
npx nx run docs-tools:llms-check   # CI gate: committed artifacts match the generator
npx nx run docs-tools:typecheck    # CI gate: every docs snippet compiles (see Testing)
npx nx run docs-tools:stackblitz-check  # CI gate: every demo's StackBlitz project resolves
```

`llms` also prints two "no silent gaps" reports: package folders missing from the manifest, and
exported symbols with no API-reference row. `*-api-data.ts` is hand-compiled from source TSDoc, so
that second report is the only signal that a table has fallen behind its component.

## Prerendered docs site (SEO + AI crawlers)

`dev-app` builds with `outputMode: "static"` (`project.json`) and `main.server.ts`: **every route is
prerendered at build time** to `dist/apps/dev-app/browser/<path>/index.html`, so Google and AI
crawlers get each page's real `<title>`, meta description, canonical URL and content without running
JavaScript. Before this, every URL served the same `index.html` with a canonical pointing at `/`,
and Search Console reported the whole site as "redirected / discovered – not indexed".

- Routes are discovered from `app.routes.ts` (`app.config.server.ts` maps `**` to
  `RenderMode.Prerender`); a new page needs no registration. **Unknown URLs answer 404**: the
  Vercel build runs `tools/docs-tools/not-found-page.mjs`, which writes `404.html` from the client-only
  shell (`index.csr.html`) with `noindex`, no canonical and a not-found title. The catch-all rewrite
  in `vercel.json` (applied only after the filesystem misses) sends every unknown URL to
  `api/not-found.mjs`, which returns that file with a **404 status** (`includeFiles` bundles it). A
  static rewrite always answers 200, and without any rewrite Vercel's Angular preset — detected
  from `@angular/core` even with `"framework": null` — adds its own SPA fallback to the prerendered
  home page. `serve-prerendered.mjs` answers 404 itself and cannot show either trap, so check
  `curl -I` on production after touching routing. In the browser the router's `**` route renders
  `pages/not-found`; its `data: { noindex: true }` makes `SeoService` keep it out of the index too.
  `readRoutes` skips `**`, so it never reaches the sitemap or `llms.txt`. A catch-all rewrite to a
  200 page once made every typo a soft-404 copy of the home page.
- Per-page head tags: route `title` stays short (`OGE — Button Group`) because it also labels the
  sidebar and `llms.txt`; `shared/title.strategy.ts` turns it into the document title
  (`Angular Button Group | OGE UI`), **at most 60 characters** — longer ones step down to
  `Angular & React <page> | OGE UI`, then drop the brand suffix (`title.strategy.spec.ts`). `shared/seo.service.ts` writes canonical, description and
  og/twitter tags on every `NavigationEnd` — on the server too, so they land in the static HTML.
  **Every indexable route has its own 140–160-character description** in `DESCRIPTIONS`
  (exact path first, then the longest whole-segment prefix, home text as the fallback);
  `seo.service.spec.ts` fails on a duplicate or an out-of-range length — a family-level fallback
  once gave 92 of 112 pages the same description. Share images are 1200×630 cards in
  `public/og/` — one per flagship family (`OG_IMAGES`), `default.jpg` for the rest — rendered from
  the live demos by `tools/docs-tools/social-cards.mjs` (which also writes the README hero and the
  GitHub social preview in `docs/assets/`); re-run it after a visible change to those demos. Each page also emits a `BreadcrumbList` JSON-LD
  (Home → Components/Getting Started → Family → Page); routed demo children canonicalise to the
  page they land on.
- Commercial-intent pages (`/pricing`, `/compare/*`) get hand-written document titles from
  `DOCUMENT_TITLES` in `title.strategy.ts` (exact path, ≤ 60 characters, spec-checked) instead of
  the `Page | OGE UI` pattern. Page-owned structured data (`FAQPage`, `Product`) goes through
  `pageJsonLd(id, data)` from `seo.service.ts`, called in the page's injection context: it writes
  the block at once (so the prerendered HTML has it) and removes it on destroy, through the same
  `<`-escaping, Trusted-Types-safe `writeJsonLd` the breadcrumbs use. Never write a
  `<script type="application/ld+json">` any other way. Competitor facts on `/compare/*` live in
  `pages/compare/compare-data.ts` with their vendor source URLs and a `CHECKED_ON` date — refresh
  both together.
- The sitemap's `<lastmod>` is the last commit touching the page file, its snippets and (API
  pages) the api-data beside it; `llms-check` ignores `<lastmod>` so dates never fail CI.
- Redirects the static host must answer itself (legacy grid paths: 301; routed demo parents:
  307, which keeps `?framework=react`) live in `vercel.json` `redirects` — a prerendered Angular
  redirect stub would drop the query string.
- **Browser globals must be guarded** in code that runs during construction or destroy:
  `localStorage`, `document`, `window`, `ResizeObserver` are absent in the prerender worker
  (Angular's server DOM also lacks `dataset`; use `setAttribute`). Prefer `afterNextRender` /
  `DOCUMENT` injection; otherwise `typeof document !== 'undefined'`. One unguarded access fails the
  whole `dev-app:build`, and the first error kills the worker so later routes report
  "Terminating worker thread" — read the _first_ `ERROR` line. `apps/ssr-smoke` renders every
  family in plain Node, so a library-side leak fails there first (see "SSR and hydration").
- **The site hydrates** (`provideClientHydration(withEventReplay())` in `app.config.ts`, production
  builds); the
  hydration crawl (`apps/dev-app-e2e/ssr/hydration.spec.ts`) opens every prerendered route
  and fails on any NG05xx. `app.config.server.ts` post-processes the event-replay script (an
  upstream ordering bug and the CSP hash — see "SSR and hydration").
- Canonical host is **`https://www.ogeui.com`** everywhere (`SITE_ORIGIN`, `SeoService.ORIGIN`,
  `robots.txt`, sitemap, `llms.txt` links, package `homepage`). Vercel serves `www.` as the primary
  domain and 308-redirects the apex to it, so the canonical must name `www.` — a canonical that
  points at a redirecting URL sends Google conflicting signals (2026-10-04: switched from apex).
- Hashed build output (`main-*`, `chunk-*`, `polyfills-*`, `styles-*`) is served
  `max-age=31536000, immutable` by a `vercel.json` header rule; HTML stays revalidated.
- `robots.txt` explicitly allows the AI crawlers (GPTBot, ClaudeBot, PerplexityBot, …) — the
  `llms.txt` pipeline exists for them.
- **IndexNow** pings Bing & co. with every sitemap URL at the end of each _production_ Vercel
  build (`tools/docs-tools/indexnow.mjs`, last step of `buildCommand`; skipped when `VERCEL_ENV`
  is not `production`, never fails the build). Bing's index feeds ChatGPT search and Copilot, so
  this is the AI-visibility lever. The key is public by design and is proven by
  `apps/dev-app/public/<key>.txt` — keep the file name and the script's `KEY` in sync.
- **Security headers live in `vercel.json`** — CSP, HSTS, `frame-ancestors`, Permissions-Policy,
  COOP/CORP — and `/.well-known/security.txt` (RFC 9116) points at `SECURITY.md`. A static host
  cannot mint a per-request nonce, so the CSP admits the one inline snippet the build emits
  (Angular's deferred-stylesheet loader — an inline `<script>` swapping `data-beasties-media` into
  `media` since Angular 22.2) **by hash**, rather than opening `script-src` with `'unsafe-inline'`.
  (`'unsafe-hashes'` is only needed if the build goes back to an `onload=` handler attribute.) That hash is tied to a string Angular
  generates, so `docs-tools:csp-check` (CI, after `dev-app:build`) re-derives it from the built HTML
  and fails when the policy stops covering it — otherwise an Angular upgrade would silently ship an
  unstyled site. New inline script? Hash it and add it there, or move it into a bundled file. The
  event-replay contract is the second hashed script: `event-replay-script.ts` makes it identical
  on every page (a new event type in a demo changes it — add the type to `REPLAYED_EVENTS`). The
  hydration crawl is served with these headers, so a blocked script fails it too.

### Versioned docs

The site on `main` is always the **latest** release (`SITE_VERSION`). An older line stays readable
as a **frozen deployment**: a `docs/v<major>.<minor>` branch cut from that line's last release tag
and served by Vercel on its own subdomain (`v0-13.ogeui.com` ← `docs/v0.13`). It is the site exactly
as it shipped — never a re-render of today's code with old API data.

Archiving a version, once per line:

1. `git worktree add ../oge-docs-vX.Y -b docs/vX.Y <last tag of that line>`; on the branch only:
   `noindex` (`<meta name="robots">` in `index.html` **and** an `X-Robots-Tag` header in
   `vercel.json`, so the archive never competes with latest in search), a sticky banner in
   `app.html` linking to the latest site, and whatever deploy fixes the old tree needs to build
   (lockfile, `vercel.json` route syntax). Commit, push the branch.
2. Vercel → Project → Domains: add `vX-Y.ogeui.com` and assign it to the `docs/vX.Y` branch.
3. On `main`, add `{ label: 'X.Y', origin: 'https://vX-Y.ogeui.com' }` to `ARCHIVED_DOCS`
   (`shared/docs-versions.ts`, newest first). The header's `app-version-menu` lists it and opens
   the same path on that origin.

Archive branches take no feature work; only a fix that keeps the old site building is allowed.

### Docs site: search, changelog, bundle size

**Search (Ctrl/⌘K, `/`, the header button)** lives in `shared/search/`:

- `search-index.json` is **generated and committed** by `docs-tools:llms`
  (`tools/docs-tools/lib/search-index.mjs`) and checked by `llms-check`, like the sitemap — so
  `dev-app:serve`, the prerender, the e2e suites and the Vercel build all read the same file with no
  build-order wiring. It holds every titled route (label, family, SEO description), every
  `<app-demo-card heading>` and `<h2|h3 id>` heading of each route's page file, and every
  `<app-api-reference>` block with its member names per table, anchored at `#<block>-<table>`.
  Changing a demo heading, an api-data row, a route title or an SEO description therefore means
  re-running `llms` — the gate says so.
- **Framework tags**: a page's frameworks come from `FrameworkService`'s coverage table at runtime
  (one source of truth). A heading or API block from a page that branches on the switch is tagged
  `angular`; the `react-*` page modules it imports (followed transitively) are tagged `react`.
  Results in the reader's framework rank first; others carry an "_X_ only" badge, and opening one
  switches the site to that layer.
- The palette is the WAI-ARIA combobox + listbox pattern inside a native modal `<dialog>`, loaded
  by `@defer (when search.requested())` — the initial bundle carries only `SearchService` (open
  state + the global shortcuts) and the header button. Recent picks live in `localStorage`
  (`oge-docs-recent-searches`, every access in try/catch). Rendering is template-only (no
  `innerHTML`), so it holds under the strict-CSP / Trusted Types run.

**`/changelog`** imports the repository's `CHANGELOG.md` as text (the `.md` loader in the
`dev-app` `project.json`) and parses it with `pages/resources/changelog-markdown.ts` — a reader for
the subset the file uses (`##` releases, `###` groups, nested bullets, code / strong / em / links)
into data, then serializes each body itself — every text escaped, a fixed set of tags, links
limited to http(s), mailto and anchors (repo-relative paths become GitHub links) — and binds it
through Angular's sanitizer. Headings stay template elements. (A recursive-template rendering made
the prerendered page 1.6 MB, mostly hydration bookkeeping for ~40 000 comment anchors — bind long
generated prose as one string per section.) Anchors: `#v<version-slug>` (`#v1-1-2`, `#unreleased` — the `v` keeps the id a valid CSS identifier)
and `#<release>-<group-slug>`. Nothing is generated, so editing `CHANGELOG.md` never fails a gate.

**`/bundle-size`** imports `tools/size-budgets.json` (the baseline `size-check` enforces) and
`tools/commercial-families.json` (the ADR 0003 list, also read by `license-boundary-check.mjs`).
Both pages sit in the sidebar's **Resources** section; the sidebar and home-footer version badges
link to `/changelog`.

### Docs site: navigation shell and breakpoints

The shell (`app.html` / `app.ts`, sidebar styles as `.app-sidebar` / `.app-nav-*` in
`tailwind.css`) has three layouts:

| Width           | Sidebar                                      | Header row                                                                    |
| --------------- | -------------------------------------------- | ----------------------------------------------------------------------------- |
| ≥ 80rem (`xl`)  | docked, 250px, fixed with its own scroll     | Docs/Components links, search with shortcut, version, framework, theme, icons |
| 64–80rem (`lg`) | docked; the theme select moves to its footer | search, framework switch, mode, sponsor, GitHub                               |
| < 64rem         | off-canvas drawer behind the menu button     | menu button + brand lead the row; search is icon-only below `sm`              |

- The shell is positioned with **physical** properties (`left`, `border-right`): the RTL demos
  flip `<html dir>`, and a logical `inset-inline-start` once moved the docked sidebar over the
  content. The 250px width is load-bearing for the visual baselines (it sets the demo previews'
  width at 1280px on pages with a TOC).
- **Breakpoint in one place per language**: `DESKTOP_QUERY` in `app.ts` and the `64rem` media
  queries in `tailwind.css` (plus Tailwind's `lg:` in `app.html`). Change them together.
- **SSR-safe drawer.** `isDesktop` is `true` on the server and until `afterNextRender` reads
  `matchMedia`, so the prerendered sidebar is never `inert`; below `lg` the closed drawer is
  hidden by CSS alone (`visibility: hidden` + `translateX(-100%)`), which also takes it out of
  the tab order before hydration. After hydration a closed drawer is `inert` too.
- **Drawer contract** (`docs-navigation.spec.ts`, `@mobile`): the menu button carries
  `aria-controls="app-sidebar"` + `aria-expanded`; opening focuses the drawer's close button,
  sets `inert` on the header, the skip link and `<main>`, and locks the page scroll
  (`html.app-nav-locked`); Tab wraps inside the drawer; Escape (after clearing a non-empty
  filter), the backdrop, the close button, any link click and every navigation to another path close it,
  and an explicit close hands focus back to the menu button. Crossing into `lg` closes it.
- **Sections are disclosures**: a `<button aria-expanded aria-controls>` per section; a
  collapsed panel is `inert` (its links leave the tab order and the accessibility tree) and
  animates `grid-template-rows` (no padding on the collapsing row — padding does not shrink
  with `0fr`). The reader's collapsed set is stored under `oge-docs-nav-collapsed`
  (`localStorage`, every access in try/catch), restored in `afterNextRender` so the prerender
  stays the default; the current page's section is always opened. A non-empty filter shows
  every match regardless of the collapsed set.
- The current page's link gets `aria-current="page"` (`ariaCurrentWhenActive`) and is scrolled
  into view **inside the sidebar's scroll container** after each navigation — by adjusting its
  `scrollTop`, never `scrollIntoView()`, which would also scroll the page.
- **Colours**: the docs chrome's tokens, i.e. Tailwind's palette variables, declared once per
  mode as `--app-nav-*` (light, `.dark`, `.oge-theme-high-contrast`); never raw values. Rules
  that read Tailwind variables live in `tailwind.css`, which Tailwind processes — a variable only
  read from `styles.css` may be tree-shaken out of the theme. The block ends with
  `prefers-reduced-motion` and `forced-colors` rules like the components' stylesheets.
- **No sideways scroll at any width ≥ 320px.** Wide content scrolls inside its own box (code
  blocks, API tables — which keep a 38rem minimum inside their labelled region on phones — demo
  previews). A scroll box whose descendants include absolutely positioned elements (sr-only
  labels) must be `position: relative`, or they escape it and widen the page (the token
  reference did, by 500px). `docs-navigation.spec.ts` checks representative pages at 390px and
  the header at 768/1024px; `visual-states.spec.ts` and `ssr/phone-width.spec.ts` cover more.

### Docs site: token reference and theme builder

**`/getting-started/tokens`** imports `pages/getting-started/generated/design-tokens.json` (see
"Styling & theming" → token data): one row per token with its default, dark, high-contrast,
Tailwind and Bootstrap values (a theme cell only when it differs from the default), resolved
swatch colours (`color-mix()` and `var()` evaluated per theme by the generator), a category and the
packages whose SCSS/CSS/TS read it. Rows are grouped per category (`<tbody>` + `scope="rowgroup"`),
filterable by text and category, and anchored at the name without `--` (`#oge-accent`) — the same
anchor the search index's **Tokens** group (`"tokens": { p, t: [name, category, value] }`) opens. A
deep link to a row the filter hides clears the filter. The DTCG file is linked as `/tokens.json`
(the generator writes the same bytes to `public/`).

**`/getting-started/theme-builder`** edits nine key colours (OGE's own `oge-color-box`), radius,
density and font on top of a preset from `generated/theme-presets.json` — every token of each
built-in theme with bridge fallbacks substituted and derived tokens kept as expressions, so an
edited accent re-derives its tints even from Dark. The model (`theme-builder-model.ts`) is pure
and unit-tested: state encoding, WCAG contrast (translucent colours composited), `:root` /
scoped / DTCG exports. Rules the page keeps:

- **The preview is themed through CSSOM**: one constructed `CSSStyleSheet` in
  `document.adoptedStyleSheets` with a single `.app-theme-preview, oge-toast-host` rule written by
  `style.setProperty` — no `<style>` element (the strict-CSP run allows nonce'd ones only) and no
  string concatenation of user values into CSS. Removed on destroy. The toast host is in the
  selector because toasts render into `<body>`.
- **State is shareable and validated**: `?theme=p.dark~a.ff00aa~r.8~d.compact~f.inter` (only
  what differs from the initial state), written with `Location.replaceState` (a router navigation
  would scroll to top on every edit) and mirrored to `localStorage` (`oge-docs-theme-builder`, in
  try/catch). `decodeState` accepts closed sets and strict hex only, so a crafted link yields a
  legal state or nothing. Read in `afterNextRender` — the prerendered page is the default theme.
- The scoped export re-declares the whole derived set (the "every scoped block re-declares derived
  tokens" rule above); the `:root` export lists every token that differs from the default, so a
  theme started from Dark needs no `dark.css`. Font family is not a token — it is exported as
  `font-family` on the scope.
- Under `?framework=react` the page says the preview renders the Angular components and that the
  exported tokens style React identically (one stylesheet); there is no React preview.

### Docs site: guides

`/guides/*` (`pages/guides/`, sidebar section **Guides**, breadcrumb Home → Guides → page) holds the
task-oriented guides: Angular SSR / zoneless, Next.js, Vite / Angular CLI / Nx, testing,
performance, CSP and Trusted Types, headless engines, accessibility, the accessibility
conformance report and the versioning policy. Rules they keep:

- **Every claim is true of the code and names its proof.** A guide states what a spec, a gate or
  the source shows (`strict-csp.spec.ts`, `react-hydration.spec.tsx`, `size-budgets.json`), and
  says plainly what is not covered (harnesses exist for five families only, the editor is not driven under
  the strict run, no recorded screen-reader test). Change the guide in the same change that
  changes the behaviour it describes.
- **Samples are `*-snippets.ts` like every page.** Whole components go through `demoSource()` /
  `reactDemoSource()` and are compiled by `docs-tools:typecheck`; config excerpts, specs and
  shell commands are plain-string fragments the checker lists. `guides` is in `GUIDE_DIRS`, so
  the snippets land in `llms-full.txt` → "Guides" and the routes get their own `llms.txt`
  heading.
- **Tables are data.** `GuideTable` (`pages/guides/guide-table.ts`) renders rows of strings with
  backtick runs as `<code>` — template-only, no `innerHTML` — inside a labelled, focusable scroll
  region (the caption names it, which is also what the e2e spec locates).
- **Keyboard maps are generated.** `lib/keyboard.mjs` collects every API-reference group whose
  title names the keyboard (rows of keys, not properties) into
  `pages/guides/generated/keyboard.json`; `llms-check` fails when an api-data edit leaves it
  stale. A family whose keyboard table lives in prose is not in the generated list — move it
  into an api-data group to have it appear.
- **The conformance report is data with a spec.** `conformance-data.ts` holds the WCAG 2.2 A /
  AA rows (VPAT 2.5 levels); `conformance-data.spec.ts` pins the 31 + 24 criteria and their
  order. It is self-assessed: "Supports" only for built-in behaviour, with the test named in the
  remark where there is one; "Partially Supports" where a part is missing or unverified.
- Numbers come from their source of truth at build time (the performance guide imports
  `tools/size-budgets.json`, the versioning guide `SITE_VERSION`), never retyped.

### Docs site: Open in StackBlitz

Every code block whose active file is a **complete component** — what `demoSource()` /
`reactDemoSource()` render, decided by `shared/stackblitz/demo-framework.ts`, the same structural
rule `docs-tools:typecheck` uses to pick what it compiles — shows an **Open in StackBlitz** button.
Only that detector is in the initial bundle; the rest lives in `shared/stackblitz/` and is a lazy
chunk, preloaded on `pointerenter` / `focus` so the click submits synchronously (an `await` between
click and `form.submit()` can cost the user activation, and Safari then blocks the new tab).

- **Assembly** (`stackblitz-project.ts`, pure and DOM-free): imports are scanned (static, type,
  side-effect, dynamic). Angular → a minimal Angular CLI app: `angular.json` (`@angular/build`
  application + dev-server), `tsconfig*.json` (strict + `strictTemplates`), `src/index.html` with the
  demo's selector, `src/main.ts` (`bootstrapApplication` of the first `@Component`'s exported class
  with `provideZonelessChangeDetection()`, plus `provideRouter([])` / `provideHttpClient()` when
  the demo imports them and the providers of an exported `appConfig`), the demo verbatim as
  `src/app/app.component.ts`. React → Vite + React + TypeScript: `index.html`, `vite.config.ts`,
  `src/main.tsx` rendering the prop-less exported component in `<StrictMode>` after importing
  `<pkg>/styles.css` for every package in the `@oge-ui/*` closure of the demo's imports that ships
  one (dependencies first), the demo verbatim as `src/App.tsx`. Both use StackBlitz's `node`
  (WebContainers) template with a `start` script and a `.stackblitzrc`.
- **Versions come from one place each**: `@oge-ui/*` = `SITE_VERSION` (generated from
  `packages/ui/package.json`); the toolchain (Angular, React, Vite, TypeScript, rxjs, tslib, and
  the optional `exceljs` / `jspdf` / `jspdf-autotable` peers added for `*/export-excel` /
  `*/export-pdf` imports) and the `@oge-ui/*` package graph (deps, commercial, ships
  `styles.css`) from `stackblitz-manifest.ts`, **generated** by `docs-tools:llms`
  (`lib/stackblitz.mjs`) from the root and package manifests and checked by `llms-check`. Never
  hard-code a version in the builder.
- **Licence**: a project whose `@oge-ui/*` closure includes a commercial package (its `license`
  is not MIT — ADR 0003) carries a `**Licence:**` line in its README: free for evaluation and
  development, paid for production.
- **Submission** (`stackblitz-open.ts`): a hidden `<form method="POST" target="_blank">` to
  `https://stackblitz.com/run?file=<demo file>` with `project[title]`, `project[description]`,
  `project[template]`, `project[dependencies]` and one `project[files][<path>]` per file —
  appended, submitted, removed. No SDK dependency, nothing requested before the click. The CSP
  directive `form-action 'self' https://stackblitz.com` (`vercel.json`, and the strict model in
  `serve-prerendered.mjs`) is what admits it; `docs-tools:csp-check` fails if StackBlitz drops
  out of `form-action`.
- **Gate**: `npx nx run docs-tools:stackblitz-check` (CI, next to `parity`) loads the builder with
  jiti and builds every demo's project: the button and the compile gate must agree on every snippet;
  every relative import in every generated `.ts` / `.tsx` must resolve inside the file map (a demo
  that imports a local helper must ship it); every bare import must be in the generated
  `package.json`, every `@oge-ui/*` pinned to the release, every `<pkg>/styles.css` exported; JSON
  files must parse; commercial projects need their licence line. To try one for real:
  `node tools/docs-tools/check-stackblitz.mjs --write <dir> --demo "<file or snippet name>"`, then
  `npm install` and `npm run build` there.

## SSR and hydration

Every SSR claim in this document and on the docs site is backed by a test. When you add a
claim, add (or point at) its proof here; when you add a family, add it to the suites below.

| Claim                                                                                    | Proven by                                                                                                                                                                                                              |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Every Angular family renders on a server with no browser globals                         | `apps/ssr-smoke/src/server-render.spec.ts` — `renderApplication` per family in **plain Node** (no `window`/`document`/`ResizeObserver`), hydration annotations on, silent console                                      |
| Angular components hydrate the server DOM instead of re-rendering it                     | `apps/ssr-smoke/src/hydration.spec.ts` — per family: server render → `provideClientHydration()` in jsdom; every `ngh` consumed, the server's element objects survive, no NG05xx                                        |
| React components render in Node and hydrate with zero warnings under `<StrictMode>`      | `apps/ssr-smoke/src/react-hydration.spec.tsx` — per family: `renderToString` in Node, then a jsdom window, fresh module instances and `hydrateRoot`; the client hydrates seven minutes "later" than the server renders |
| React ids are SSR-safe (`useId()`)                                                       | the same spec (any id drift is an attribute mismatch) plus `packages/react/{navigation,tabs}/src/lib/*ssr-ids.spec.tsx`                                                                                                |
| `'use client'` survives the React build                                                  | `tools/check-use-client.mjs` → `npx nx run @oge/source:use-client-check` (CI verify): every JS file of every React dist leads with the directive                                                                       |
| The docs site hydrates every prerendered page (Angular and `?framework=react`)           | `apps/dev-app-e2e/ssr/hydration.spec.ts` — crawls the routes in the built `sitemap.xml`; fails on NG05xx, React hydration errors, CSP reports or uncaught errors, and on leftover `ngh`                                |
| The production CSP (`vercel.json`) admits everything the build emits                     | `docs-tools:csp-check` (hashes) and the crawl above, which is served **with** those headers                                                                                                                            |
| The suite runs under a strict nonce CSP with Trusted Types (`angular` + `oge-ui#…` only) | `apps/dev-app-e2e/ssr/strict-csp.spec.ts` — grid (CSV/Excel export), BPMN (XML import, HTML badge), overlay modal in both layers, chart JPEG/PDF export; any `securitypolicyviolation` fails                           |

Running them: `npx nx run ssr-smoke:test` (part of `affected -t test`), and
`npx nx run dev-app-e2e:e2e-ssr` (builds the site, then serves `dist/apps/dev-app/browser`
through `tools/docs-tools/serve-prerendered.mjs` on port 4323 — the `vercel.json` redirects,
rewrites and headers, or a strict per-request nonce policy for requests sending
`x-oge-csp: strict`). CI runs the latter as the sharded `e2e-ssr` job.

Hydration is on in **production builds only** (`isDevMode()` in `app.config.ts`). The dev
server backs the interaction e2e suite, whose specs type right after `goto`; hydration re-applies
`[value]` bindings and discards text typed into the server DOM before it finished, so those specs
would race it. The hydration behaviour itself is proven against the production build above.

Why `apps/ssr-smoke` is one project rather than a spec per package: the packages run vitest
under jsdom with a TestBed setup file, where `window` and `document` exist and an unguarded
global passes. The smoke project's environment is plain Node — what a prerender worker or an
SSR server sees — and only the round-trip specs install a DOM, deliberately, after the server
half.

Rules the suites enforce (and the fixes they produced):

- **No module counters in server-rendered ids — including in shared cores.** The anchored-panel
  machine's `oge-popup-<n>` counter reached a server-rendered `aria-controls` (drop-down button,
  scheduler navigator); the React seam now passes a `useId()`-derived `id`. Angular is unaffected
  (hydration re-binds every attribute from the client's values), which is why the counter stays
  the core's default.
- **Wall-clock output stays out of the hydration render (React).** A now-line or today marker
  positioned from `new Date()` lands on another pixel when the page hydrates minutes after it was
  rendered. Gate it on the package's `useClientClock()` (`useSyncExternalStore`: `false` while
  hydrating, `true` from a client-only mount's first render).
- **React SSR apps pass `locale`.** A React family without one follows `navigator.language` in the
  browser and the runtime default on the server — a mismatch for every reader whose locale differs
  from the server's. Angular reads `LOCALE_ID`, the same on both sides.
- **Browser observers come from the element's own window** (`el.ownerDocument.defaultView`), not
  the global: a server DOM has no window, and a process holding a second DOM (a server render next
  to jsdom) must not pass one realm's node to the other's observer.
- **An `<img>` never gets `about:blank`.** `sanitizeResourceUrl` answers an unsafe URL with
  `about:blank` (right for an `href`); an image would load it and trip a strict `img-src`. Drop
  the `src` instead (`itemImageSrc` in `@oge-ui/react-inputs`, the signature pad's check).
- **Bind `[attr.selected]` beside `[selected]` on `<option>`.** The server DOM (domino) has no
  `selected` property, so a property-only binding leaves the prerendered `<select>` on its first
  option; dev-mode SSR also logs NG0303 for it, which `SERVER_DOM_GAPS` in
  `apps/ssr-smoke/src/render.ts` allowlists as an emulation gap.
- **Event replay needs the docs' fold until Angular fixes its ordering.** Angular 22.2 inserts the
  replay bootstrap `<script>` after computing the hydration annotations, so body-relative paths —
  used for content projected into a component and rendered outside its host (`<oge-tab>` inside
  `<oge-tab-panel>`, `<oge-step>` inside `<oge-stepper>`) — are one sibling off and the client fails
  with NG0509, leaving the view unhydrated. `app.config.server.ts` folds the call into the contract
  script (`event-replay-script.ts`, which also normalises the call so the static CSP needs one hash
  for every page); `hydration.spec.ts` pins the upstream bug and fails once it is fixed.

- **A surface built outside the templates is server-rendered from the model too** (rich-text
  editor): build it on the server with the same model → DOM routine the client uses, and let the
  client adopt matching elements rather than rebuild them. `SsrFamily.survives` in
  `apps/ssr-smoke` names the elements that must be the same objects after hydration.
- **In-memory data loads in the first render (React).** `renderToString` cannot await an effect
  or a promise, so the React grid and tree list apply their option props and call
  `OgeGridDataCore.syncNow()` while rendering (quietly — `OgeGridRxAdapter.quietly` writes cells
  without a re-render request): a source with `DataSource.loadSync` (`ArrayDataSource`, the tree
  wrapper over one) answers on the spot, and the mount effect adopts that same source, so nothing
  reloads. Remote sources keep loading after mount. `ReactSsrFamily.reject` lets a family assert
  that rows past the first page are absent. **Initial option state belongs to that first load:**
  an initial `filterValue` / `defaultFilterValue` is written into the filter slice (quietly) when
  the model is built — before anything reads it — not in an effect, which would load unfiltered
  and then reload; the sync effects then find nothing to change, and the mount value is the
  `onFilterValueChange` baseline, never reported as a change.

Known gaps (not mismatches — the hydration matches — but worth closing):

- Local-date layouts (scheduler today cells, Gantt ranges that include today) assume the server
  and the browser share a time zone; pass `timeZone` where they may not.

## `ng add` (`tools/oge-schematics`)

Every publishable package ships an `ng add` schematic. One implementation lives in
`tools/oge-schematics/src/` and `build.mjs` bundles it once per package with esbuild, substituting
the package name through `define`. Packages therefore carry **no schematic source** — only
`"schematics": "./schematics/collection.json"` in `package.json`; `collection.json`, `schema.json`
and the CJS bundle are written straight into `dist/packages/<pkg>/schematics/`.

What it does: registers an optional theme stylesheet (`--theme=dark|high-contrast|tailwind|bootstrap`, inserted
**first** in `styles` so the app's own stylesheet still wins), and writes an OGE usage block into the
consumer's `AGENTS.md` between `<!-- oge-ui:start -->` markers — regenerated from the OGE packages in
their `package.json`, opt out with `--skip-agents-file`. Nothing throws: a workspace it cannot read
(Nx repo, bare library, no `build` target) gets a warning and the manual one-liner.

Two constraints that are easy to break:

- The bundle must be **`index.cjs`**, not `index.js` — ng-packagr stamps `"type": "module"` on the
  dist `package.json`, and the schematics engine loads factories with `require`.
- `schematics` must run **after** the package builds (ng-packagr wipes `dist/packages/<pkg>` first),
  which is why the target `dependsOn` every package `build` and declares
  `dist/packages/*/schematics` as its outputs so a cache hit restores them. A package added to
  `build.mjs`'s `PACKAGES` must also join that `dependsOn` list in `tools/oge-schematics/project.json`:
  spreadsheet was missing, which only surfaced on a CI run where spreadsheet was not otherwise affected.

```sh
npx nx run oge-schematics:typecheck   # tsc over the schematic sources
npx nx run oge-schematics:test        # SchematicTestRunner specs (vitest, node env)
npx nx run oge-schematics:schematics  # build the bundles into dist
```

## Release

`nx release` versioning via git tags (`release.version.currentVersionResolver: "git-tag"`), publishing from
`dist/{projectRoot}`. Keep workspace-internal deps pinned exactly to the current release
(`"@oge-ui/core": "0.6.0"` at the time of writing). `nx release` also generates the root
`CHANGELOG.md` and a GitHub Release per version.

### Packaging gates (CI `verify` and the release workflow)

All read the npm payloads in `dist/<root>` of every project in `nx.json` → `release.projects`
(discovery and publish order: `tools/release/publishable.mjs`), so run them after the builds; the
Nx targets build first.

- `npx nx run @oge/source:package-check` — `publint` + `@arethetypeswrong/cli` (pinned `npx`, no
  devDependency). Angular Package Format packages are checked ESM-only (APF ships no CommonJS);
  React and rollup packages under every resolution mode. A by-design finding goes in
  `tools/package-check-allowlist.json` with a reason — never fixed by weakening the script.
- `npx nx run @oge/source:license-boundary-check` — the ADR 0003 commercial list must match every
  `license` field and `LICENSE` file, and no MIT package may list a commercial one (only
  `@oge-ui/locales`' optional, type-only engine peers are sanctioned) or import one in its built JS.
- `npx nx run @oge/source:size-check` — gzip size per published entry point (entry + its
  package-internal chunks), baseline `tools/size-budgets.json`, fails on > 10 % growth or a new
  entry without a number. Intended growth: `node tools/size-check.mjs --update` and say why in the PR.
  The docs site's `/bundle-size` page renders this baseline at build time (see "Docs site: search,
  changelog, bundle size"), so a re-baseline shows up there with the next deploy.
- `npx nx run @oge/source:api-check` — public-API snapshots of the MIT substrate,
  `@oge-ui/core` and `@oge-ui/behavior` (every `exports` entry with types): API Extractor
  (pinned `npx`, no devDependency) reads the **dist** declarations and the report must equal
  the committed `tools/api-reports/<pkg>[-<entry>].api.md` (line endings normalized, so
  Windows and Linux agree). Its own lint messages are off — the report is the signatures
  (plus API Extractor's `ae-forgotten-export` notes, kept on purpose: a referenced type the
  entry does not export). Intended change: `node tools/api-report.mjs --update`, commit the
  reports and say why in the PR — documenting a member changes its `(undocumented)` marker too.
  The bundled compiler is older than the workspace's TypeScript and says so; declarations
  are plain enough that it does not matter.
- `npx nx run @oge/source:angular-compat-check` — the **oldest-Angular gate**
  (`tools/angular-compat/check.mjs`, own CI job, and the release workflow). Every Angular and engine
  package is `npm pack`ed and installed — without `--legacy-peer-deps`, so the peer ranges must
  admit it — in a throwaway app on the peer ranges' lower bound (`floor`, exactly the `>=` version)
  and on that minor's newest patches (`latest`), pinned in `tools/angular-compat/versions.json` with
  that Angular's TypeScript (5.9 for 21.2). The app imports every component, directive and pipe of
  every entry point (generated from the dist declarations; abstract bases skipped), renders
  `apps/ssr-smoke`'s family hosts plus spreadsheet and AI hosts, builds with strict templates and
  `skipLibCheck` off (TypeScript reads every shipped `.d.ts`), and runs in Chromium: no console
  errors, every family's markup present. What it found when Angular 21 support landed:
  - Angular **21.0** has no `FormField` and 21.0/21.1 no `Field` type in `@angular/forms/signals` —
    hence the 21.2 floor (one floor for the whole suite: the grid depends on the forms package).
  - Angular 21's `FormUiControl` types `min`/`max` as numbers, 22's as the control's value. A
    control whose `min`/`max` are not numbers (`OgeDateBox`, `OgeCalendar`) keeps the
    `FormValueControl` member names without an `implements` clause; a spec binds it through
    `[formField]` instead (Signal Forms binds by member names).
  - The ssr-smoke hosts are only type-checked by `tsc`, not as templates: a host bound
    `[(selectedKeys)]` to a `signal<readonly unknown[]>` and only this AOT build caught it.
    Raising the floor (dropping a minor) is a major-only change; bump `floor` and the peer ranges
    together. `--with angular=…,cli=…,cdk=…` tries other patches without editing the file.
- Commit messages: `commitlint.config.mjs`, checked on pull requests only.

Exports-map shapes the gates enforce: rollup packages (`core`, `behavior`, `locales`, engines) use
`{ "types", "module": "./x.esm.js", "default": "./x.cjs.js" }` per entry — never `"import"` → the
`.esm.js` file, which Node would load as CommonJS in a typeless package. React packages use
`{ "import": { "types": "./x.d.ts", … }, "require": { "types": "./x.d.cts", … } }`; their Vite
config passes `afterBuild: ogeDualTypes` (`tools/react-package/dual-types.mts`) to `vite-plugin-dts`,
which writes explicit `.js` specifiers and the `.d.cts` twins. Every package exports `./package.json`.

### Publishing (`.github/workflows/release.yml`)

Run manually with a version input, or by pushing a `v<x.y.z>` tag; the version must already be
committed (`nx release version`). The job builds, runs the gates, packs every `dist` folder in
dependency order and publishes **that tarball** with `npm publish --provenance --access public`
through npm **trusted publishing** (OIDC, no token), skips versions already on npm (so a failed run
can be re-run), and attaches a CycloneDX SBOM and the tarballs to the GitHub release, together with
a Sigstore-signed SLSA build provenance for them (`actions/attest-build-provenance`, uploaded as
`oge-ui-<version>.sigstore.json`) — verify a download with
`gh attestation verify <tarball> --repo oge-ui/oge-ui`. Every action stays pinned to a commit SHA;
the reusable `slsa-github-generator` workflow is not used because it only runs when referenced by
tag, which costs Scorecard's Pinned-Dependencies check. Release
the suite through this workflow, not by hand: the signed release assets and a successful publish run
are what OpenSSF Scorecard's Signed-Releases and Packaging checks look for. Until the one-time setup
below is done it cannot publish.

One-time setup (maintainer):

1. GitHub → Settings → Environments → create `npm-publish`; add yourself as required reviewer and
   restrict deployment to `main` and tags `v*`.
2. For **each** package on npmjs.com (Package → Settings → Trusted Publisher → GitHub Actions):
   organization/user `oge-ui`, repository `oge-ui`, workflow file `release.yml`, environment
   `npm-publish`. A package must exist on npm before it can get a trusted publisher, so a brand-new
   package's first version is still published by hand (`npm publish dist/packages/<p>`).
3. Optionally, on each package's settings, set publishing access to "Require two-factor
   authentication and disallow tokens" once the workflow has published successfully.
