import type { BpmnDiagram, BpmnNode } from './bpmn-model';
import {
  POOL_HEADER_WIDTH,
  hiddenByCollapsed,
  isBpmnSubProcessType,
} from './bpmn-model';
import {
  activityMarkerPaths,
  collapsedMarkerPath,
  dataObjectPath,
  dataStorePath,
  eventDefinitionFilled,
  eventDefinitionPath,
} from './glyphs';
import { edgeLabelAnchor } from './edge-routing';
import type { Rect } from './geometry';
import { boundsOfRects } from './geometry';
import { escapeXmlAttribute, escapeXmlText } from './bpmn-xml-writer';
import type { OgeBpmnRenderers } from './editor-extensions';
import { bpmnCustomGlyph } from './editor-extensions';
import { bpmnSvgToString } from './svg-node';
import type { BpmnFlowShape, BpmnLineStyle } from './bpmn-model';
import type { OgeBpmnFlowchartLegendLabels } from './flowchart';
import {
  LEGEND_BAND_HEIGHT,
  OGE_FLOWCHART_LEGEND_LABELS,
  bpmnLegendEntries,
  bpmnLegendLayout,
  edgeLabelPosition,
  edgeLineStyle,
  flowLabelBox,
  flowShapePath,
  isLegendVisible,
  lineStyleDashArray,
  phaseColumnRects,
  polylinePointAt,
} from './flowchart';
import { wrapBpmnLabel } from './label-wrap';

/** Options of {@link renderDiagramSvg}. */
export interface BpmnSvgExportOptions {
  /** Padding in diagram units added around the content bounds. Default 20. */
  readonly padding?: number;
  /**
   * Per-type shape overrides (the editor's `renderers`): a renderer's
   * sanitized tree replaces the built-in shape; the label is still drawn.
   */
  readonly renderers?: OgeBpmnRenderers;
  /**
   * Draws the flowchart legend band. Default: the diagram's own legend
   * setting (`flowchart.legend.visible`).
   */
  readonly legend?: boolean;
  /** Legend texts (the editor passes its localized messages). */
  readonly legendLabels?: OgeBpmnFlowchartLegendLabels;
  /** Logos and title printed on the export (the OGE UI mark is on by default). */
  readonly branding?: OgeBpmnExportBranding;
}

/**
 * Branding of an exported SVG/PNG: an optional company logo and title in a
 * header band above the diagram, plus the small OGE UI mark in the bottom
 * right corner (on by default; a courtesy, never a license term).
 */
export interface OgeBpmnExportBranding {
  /** Draws the OGE UI mark in the bottom-right corner. Default true. */
  readonly ogeMark?: boolean;
  /** Text next to the mark. Default `'OGE UI'`. */
  readonly ogeMarkLabel?: string;
  /**
   * Company logo: a `data:image/*` URL (works everywhere, required for
   * self-contained files) or an `http(s)` URL (SVG only — the render layers
   * inline it before rasterizing a PNG). Any other scheme is ignored.
   */
  readonly logoUrl?: string;
  /** Logo box height in diagram units. Default 32. */
  readonly logoHeight?: number;
  /** Logo box width in diagram units (aspect ratio is kept inside). Default 3 × height. */
  readonly logoWidth?: number;
  /** Title printed next to the logo, e.g. the diagram name. */
  readonly title?: string;
}

/** Height of the export header band carrying the company logo and title. */
export const EXPORT_HEADER_HEIGHT = 48;

const SAFE_LOGO_URL =
  /^(data:image\/(png|jpe?g|gif|webp|svg\+xml)(;[a-z0-9=.+-]+)*(;base64)?,|https?:\/\/)/i;

/** True for logo URLs the export accepts (`data:image/*` or `http(s)`). */
export function isSafeBpmnLogoUrl(url: string | undefined): url is string {
  return url !== undefined && SAFE_LOGO_URL.test(url.trim());
}

// The exported artifact leaves the token system, so neutral colors are
// hardcoded: white fills, slate strokes/text, lighter slate for edges.
const FILL = '#fff';
const STROKE = '#334155';
const EDGE = '#64748b';
const PHASE_HEADER_FILL = '#0f5257';
const PHASE_HEADER_TEXT = '#fff';

/**
 * Renders the diagram as a self-contained static `<svg>` string: shapes,
 * edges (with an arrowhead marker) and labels re-rendered from the model with
 * inline fill/stroke attributes, `viewBox` fitted to the content bounds plus
 * padding. No grid, no selection state, no external CSS — the string can be
 * written to a file or embedded as-is.
 */
export function renderDiagramSvg(
  model: BpmnDiagram,
  options?: BpmnSvgExportOptions,
): string {
  const padding = options?.padding ?? 20;
  const rects: Rect[] = Object.values(model.shapeDi).map((di) => di.bounds);
  for (const poolId of Object.keys(model.pools)) {
    for (const column of phaseColumnRects(model, poolId)) {
      rects.push(column.header);
    }
  }
  for (const di of Object.values(model.edgeDi)) {
    for (const p of di.waypoints) {
      rects.push({ x: p.x, y: p.y, width: 0, height: 0 });
    }
  }
  const diagramContent = boundsOfRects(rects) ?? {
    x: 0,
    y: 0,
    width: 100,
    height: 100,
  };
  const legendEntries =
    (options?.legend ?? isLegendVisible(model)) ? bpmnLegendEntries(model) : [];
  const legendLayout =
    legendEntries.length > 0
      ? bpmnLegendLayout(legendEntries, options?.legendLabels)
      : null;
  const legendBottom = model.flowchart?.legend?.position === 'bottom';
  const legendOrigin =
    legendLayout === null
      ? null
      : {
          x: diagramContent.x,
          y: legendBottom
            ? diagramContent.y + diagramContent.height + 12
            : diagramContent.y - 12 - LEGEND_BAND_HEIGHT,
        };
  const content =
    legendLayout === null || legendOrigin === null
      ? diagramContent
      : (boundsOfRects([
          diagramContent,
          {
            x: legendOrigin.x,
            y: legendOrigin.y,
            width: legendLayout.width,
            height: LEGEND_BAND_HEIGHT,
          },
        ]) ?? diagramContent);
  const branding = options?.branding;
  const logoUrl = isSafeBpmnLogoUrl(branding?.logoUrl)
    ? branding.logoUrl.trim()
    : undefined;
  const title = branding?.title?.trim() ? branding.title.trim() : undefined;
  const header =
    logoUrl !== undefined || title !== undefined
      ? {
          x: content.x,
          y: content.y - EXPORT_HEADER_HEIGHT - 8,
          width: content.width,
          height: EXPORT_HEADER_HEIGHT,
        }
      : null;
  const framed =
    header === null ? content : (boundsOfRects([content, header]) ?? content);
  const vb = {
    x: Math.floor(framed.x - padding),
    y: Math.floor(framed.y - padding),
    width: Math.ceil(framed.width + 2 * padding),
    height: Math.ceil(framed.height + 2 * padding),
  };
  const lines: string[] = [];
  lines.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.x} ${vb.y} ${vb.width} ${vb.height}" ` +
      `width="${vb.width}" height="${vb.height}" fill="none" font-family="sans-serif">`,
  );
  lines.push(
    '  <defs><marker id="oge-bpmn-svg-arrow" markerWidth="10" markerHeight="10" refX="9" refY="5" ' +
      'orient="auto-start-reverse" markerUnits="userSpaceOnUse">' +
      `<path d="M0 0 L10 5 L0 10 Z" fill="${EDGE}" /></marker>` +
      '<marker id="oge-bpmn-svg-open-arrow" markerWidth="12" markerHeight="12" refX="10" refY="5" ' +
      'orient="auto-start-reverse" markerUnits="userSpaceOnUse">' +
      `<path d="M1 1 L10 5 L1 9 Z" fill="${FILL}" stroke="${EDGE}" stroke-width="1" /></marker></defs>`,
  );
  const hidden = hiddenByCollapsed(model);
  for (const pool of Object.values(model.pools)) {
    renderPool(lines, model, pool.id);
  }
  for (const pool of Object.values(model.pools)) {
    renderPhases(lines, model, pool.id);
  }
  if (legendLayout !== null && legendOrigin !== null) {
    renderLegend(lines, legendLayout, legendOrigin, options?.legendLabels);
  }
  for (const id of model.order) {
    const edge = model.edges[id];
    const di = model.edgeDi[id];
    if (
      !edge ||
      !di ||
      di.waypoints.length < 2 ||
      hidden.has(edge.sourceRef) ||
      hidden.has(edge.targetRef)
    ) {
      continue;
    }
    const points = di.waypoints.map((p) => `${p.x},${p.y}`).join(' ');
    const styleDash = lineStyleDashArray(edgeLineStyle(edge));
    const dash =
      styleDash !== undefined
        ? ` stroke-dasharray="${styleDash}"`
        : edge.type === 'association'
          ? ' stroke-dasharray="4 4"'
          : edge.type === 'messageFlow'
            ? ' stroke-dasharray="8 5"'
            : edge.type === 'dataAssociation'
              ? ' stroke-dasharray="2 4"'
              : '';
    const marker =
      edge.type === 'association'
        ? ''
        : edge.type === 'messageFlow' || edge.type === 'dataAssociation'
          ? ' marker-end="url(#oge-bpmn-svg-open-arrow)"'
          : ' marker-end="url(#oge-bpmn-svg-arrow)"';
    const stroke =
      di.stroke !== undefined ? escapeXmlAttribute(di.stroke) : EDGE;
    lines.push(
      `  <polyline points="${points}" stroke="${stroke}" stroke-width="1.5"${dash}${marker} />`,
    );
    if (edge.type === 'messageFlow') {
      // BPMN convention: a small open circle marks the message-flow source.
      const start = di.waypoints[0];
      lines.push(
        `  <circle cx="${start.x}" cy="${start.y}" r="4" fill="${FILL}" stroke="${stroke}" stroke-width="1.5" />`,
      );
    }
    if (
      (edge.type === 'sequenceFlow' || edge.type === 'messageFlow') &&
      edge.name
    ) {
      const position = edgeLabelPosition(edge);
      const anchor = di.labelBounds
        ? {
            x: di.labelBounds.x + di.labelBounds.width / 2,
            y: di.labelBounds.y + 17,
          }
        : position !== undefined
          ? polylinePointAt(di.waypoints, position)
          : edgeLabelAnchor(di.waypoints);
      lines.push(
        `  <text x="${anchor.x}" y="${anchor.y - 6}" text-anchor="middle" ` +
          `font-size="11" fill="${STROKE}">${escapeXmlText(edge.name)}</text>`,
      );
    }
  }
  for (const id of model.order) {
    const node = model.nodes[id];
    const di = model.shapeDi[id];
    if (!node || !di || hidden.has(id)) {
      continue;
    }
    const custom = bpmnCustomGlyph(options?.renderers, {
      node,
      width: di.bounds.width,
      height: di.bounds.height,
      fill: di.fill ?? null,
      stroke: di.stroke ?? null,
    });
    if (custom !== null) {
      const b = di.bounds;
      lines.push(
        `  <g transform="translate(${b.x} ${b.y})">${bpmnSvgToString(custom)}</g>`,
      );
      label(lines, node, b.x + b.width / 2, b.y + b.height / 2 + 4, 'middle');
      continue;
    }
    if (node.shape !== undefined) {
      renderFlowNode(
        lines,
        node,
        node.shape,
        di.bounds,
        di.fill !== undefined ? escapeXmlAttribute(di.fill) : FILL,
        di.stroke !== undefined ? escapeXmlAttribute(di.stroke) : STROKE,
      );
      continue;
    }
    renderNode(
      lines,
      node,
      di.bounds,
      di.fill !== undefined ? escapeXmlAttribute(di.fill) : FILL,
      di.stroke !== undefined ? escapeXmlAttribute(di.stroke) : STROKE,
    );
  }
  if (header !== null) {
    renderHeader(lines, header, logoUrl, title, branding);
  }
  if (branding?.ogeMark !== false) {
    renderOgeMark(lines, vb, branding?.ogeMarkLabel ?? 'OGE UI');
  }
  lines.push('</svg>');
  return lines.join('\n') + '\n';
}

/** Renders the company logo and title band above the diagram. */
function renderHeader(
  lines: string[],
  header: Rect,
  logoUrl: string | undefined,
  title: string | undefined,
  branding: OgeBpmnExportBranding | undefined,
): void {
  let x = header.x;
  if (logoUrl !== undefined) {
    const h = Math.min(branding?.logoHeight ?? 32, header.height);
    const w = branding?.logoWidth ?? h * 3;
    lines.push(
      `  <image href="${escapeXmlAttribute(logoUrl)}" x="${x}" y="${header.y + (header.height - h) / 2}" ` +
        `width="${w}" height="${h}" preserveAspectRatio="xMinYMid meet" />`,
    );
    x += w + 12;
  }
  if (title !== undefined) {
    lines.push(
      `  <text x="${x}" y="${header.y + header.height / 2 + 6}" font-size="18" font-weight="700" ` +
        `fill="${PHASE_HEADER_FILL}">${escapeXmlText(title)}</text>`,
    );
  }
  lines.push(
    `  <line x1="${header.x}" y1="${header.y + header.height}" x2="${header.x + header.width}" ` +
      `y2="${header.y + header.height}" stroke="${PHASE_HEADER_FILL}" stroke-width="2" />`,
  );
}

/** Renders the small OGE UI mark inside the bottom-right padding. */
function renderOgeMark(
  lines: string[],
  vb: { x: number; y: number; width: number; height: number },
  label: string,
): void {
  const right = vb.x + vb.width - 6;
  const baseline = vb.y + vb.height - 6;
  const textWidth = label.length * 9 * 0.58;
  const cx = right - textWidth - 9;
  const cy = baseline - 3.5;
  lines.push(
    `  <g aria-label="${escapeXmlAttribute(label)}" opacity="0.7">` +
      `<circle cx="${cx}" cy="${cy}" r="4.5" fill="none" stroke="${EDGE}" stroke-width="1.2" />` +
      `<path d="M${cx} ${cy - 2.2}v2.2h2.2" fill="none" stroke="${EDGE}" stroke-width="1.2" />` +
      `<text x="${right}" y="${baseline}" text-anchor="end" font-size="9" fill="${EDGE}">${escapeXmlText(label)}</text>` +
      '</g>',
  );
}

/**
 * Turns an `http(s)` logo URL into a `data:` URL so a rasterized PNG can
 * draw it (an SVG drawn on a canvas never loads external resources). The
 * server must allow CORS; on any failure resolves undefined (logo omitted).
 * `data:` URLs pass through unchanged.
 */
/** How long `inlineBpmnLogoUrl` waits for a logo before leaving it out. */
export const BPMN_LOGO_FETCH_TIMEOUT_MS = 8000;
/** The largest logo `inlineBpmnLogoUrl` embeds (2 MiB). */
export const BPMN_LOGO_MAX_BYTES = 2 * 1024 * 1024;

export async function inlineBpmnLogoUrl(
  url: string | undefined,
  fetcher: (input: string, init?: RequestInit) => Promise<Response> = (
    input,
    init,
  ) => fetch(input, init),
): Promise<string | undefined> {
  if (!isSafeBpmnLogoUrl(url)) {
    return undefined;
  }
  const trimmed = url.trim();
  if (trimmed.toLowerCase().startsWith('data:')) {
    return trimmed;
  }
  const controller =
    typeof AbortController === 'function' ? new AbortController() : undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<undefined>((resolve) => {
    timer = setTimeout(() => {
      controller?.abort();
      resolve(undefined);
    }, BPMN_LOGO_FETCH_TIMEOUT_MS);
  });
  try {
    return await Promise.race([
      fetchLogoAsDataUrl(trimmed, fetcher, controller?.signal),
      timeout,
    ]);
  } finally {
    clearTimeout(timer);
  }
}

async function fetchLogoAsDataUrl(
  url: string,
  fetcher: (input: string, init?: RequestInit) => Promise<Response>,
  signal: AbortSignal | undefined,
): Promise<string | undefined> {
  try {
    const response = await fetcher(url, signal ? { signal } : undefined);
    if (!response.ok) {
      return undefined;
    }
    const length = Number(response.headers.get('content-length'));
    if (Number.isFinite(length) && length > BPMN_LOGO_MAX_BYTES) {
      return undefined;
    }
    const type = (response.headers.get('content-type') ?? '')
      .split(';')[0]
      .trim();
    if (!/^image\/(png|jpe?g|gif|webp|svg\+xml)$/i.test(type)) {
      return undefined;
    }
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.length > BPMN_LOGO_MAX_BYTES) {
      return undefined;
    }
    let binary = '';
    for (let i = 0; i < bytes.length; i += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    }
    return `data:${type};base64,${btoa(binary)}`;
  } catch {
    return undefined;
  }
}

/** Renders one pool band with its name strip, lanes and dividers. */
function renderPool(lines: string[], model: BpmnDiagram, poolId: string): void {
  const pool = model.pools[poolId];
  const di = model.shapeDi[poolId];
  if (!pool || !di) {
    return;
  }
  const b = di.bounds;
  const fill = di.fill !== undefined ? escapeXmlAttribute(di.fill) : FILL;
  const stroke =
    di.stroke !== undefined ? escapeXmlAttribute(di.stroke) : STROKE;
  lines.push(
    `  <rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" ` +
      `fill="${fill}" stroke="${stroke}" stroke-width="1.5" />`,
  );
  lines.push(
    `  <line x1="${b.x + POOL_HEADER_WIDTH}" y1="${b.y}" x2="${b.x + POOL_HEADER_WIDTH}" ` +
      `y2="${b.y + b.height}" stroke="${stroke}" stroke-width="1.5" />`,
  );
  if (pool.name) {
    const cx = b.x + POOL_HEADER_WIDTH / 2;
    const cy = b.y + b.height / 2;
    lines.push(
      `  <text x="${cx}" y="${cy}" text-anchor="middle" font-size="12" fill="${STROKE}" ` +
        `transform="rotate(-90 ${cx} ${cy})">${escapeXmlText(pool.name)}</text>`,
    );
  }
  for (const lane of pool.lanes) {
    const laneDi = model.shapeDi[lane.id];
    if (!laneDi) {
      continue;
    }
    const lb = laneDi.bounds;
    const laneFill =
      laneDi.fill !== undefined ? escapeXmlAttribute(laneDi.fill) : 'none';
    lines.push(
      `  <rect x="${lb.x}" y="${lb.y}" width="${lb.width}" height="${lb.height}" ` +
        `fill="${laneFill}" stroke="${stroke}" stroke-width="1" />`,
    );
    if (lane.name) {
      const lx = lb.x + 10;
      const ly = lb.y + lb.height / 2;
      lines.push(
        `  <text x="${lx}" y="${ly}" text-anchor="middle" font-size="11" fill="${STROKE}" ` +
          `transform="rotate(-90 ${lx} ${ly})">${escapeXmlText(lane.name)}</text>`,
      );
    }
  }
}

function renderNode(
  lines: string[],
  node: BpmnNode,
  b: Rect,
  fill: string,
  stroke: string,
): void {
  const cx = b.x + b.width / 2;
  const cy = b.y + b.height / 2;
  const type = node.type;
  if (
    type === 'startEvent' ||
    type === 'endEvent' ||
    type === 'intermediateThrowEvent' ||
    type === 'intermediateCatchEvent' ||
    type === 'boundaryEvent'
  ) {
    const width = type === 'endEvent' ? 4 : 1.5;
    const dash =
      type === 'boundaryEvent' &&
      node.type === 'boundaryEvent' &&
      node.cancelActivity === false
        ? ' stroke-dasharray="4 3"'
        : '';
    lines.push(
      `  <circle cx="${cx}" cy="${cy}" r="${b.width / 2}" fill="${fill}" ` +
        `stroke="${stroke}" stroke-width="${width}"${dash} />`,
    );
    if (
      type === 'intermediateThrowEvent' ||
      type === 'intermediateCatchEvent' ||
      type === 'boundaryEvent'
    ) {
      lines.push(
        `  <circle cx="${cx}" cy="${cy}" r="${b.width / 2 - 4}" fill="none" ` +
          `stroke="${stroke}" stroke-width="1.5"${dash} />`,
      );
    }
    if (
      type === 'intermediateThrowEvent' &&
      node.eventDefinition === undefined
    ) {
      lines.push(`  <circle cx="${cx}" cy="${cy}" r="4" fill="${stroke}" />`);
    }
    if (node.eventDefinition !== undefined) {
      const filled = eventDefinitionFilled(type, node.eventDefinition);
      lines.push(
        `  <path d="${eventDefinitionPath(node.eventDefinition, cx, cy)}" ` +
          `fill="${filled ? stroke : 'none'}" stroke="${stroke}" stroke-width="1.5" ` +
          'stroke-linejoin="round" />',
      );
    }
    label(lines, node, cx, b.y + b.height + 14, 'middle');
    return;
  }
  if (type === 'exclusiveGateway' || type === 'parallelGateway') {
    const d = `M${cx} ${b.y} L${b.x + b.width} ${cy} L${cx} ${b.y + b.height} L${b.x} ${cy} Z`;
    lines.push(
      `  <path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" />`,
    );
    const mark =
      type === 'exclusiveGateway'
        ? `M${cx - 8} ${cy - 8} L${cx + 8} ${cy + 8} M${cx + 8} ${cy - 8} L${cx - 8} ${cy + 8}`
        : `M${cx} ${cy - 9} V${cy + 9} M${cx - 9} ${cy} H${cx + 9}`;
    lines.push(
      `  <path d="${mark}" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" />`,
    );
    label(lines, node, cx, b.y + b.height + 14, 'middle');
    return;
  }
  if (type === 'textAnnotation') {
    lines.push(
      `  <path d="M${b.x + 15} ${b.y} H${b.x} V${b.y + b.height} H${b.x + 15}" ` +
        `stroke="${stroke}" stroke-width="1.5" fill="none" />`,
    );
    label(lines, node, b.x + 8, b.y + 16, 'start');
    return;
  }
  if (type === 'dataObject' || type === 'dataStore') {
    const path =
      type === 'dataObject'
        ? dataObjectPath(b.width, b.height)
        : dataStorePath(b.width, b.height);
    lines.push(
      `  <g transform="translate(${b.x} ${b.y})"><path d="${path}" fill="${fill}" ` +
        `stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round" /></g>`,
    );
    label(lines, node, cx, b.y + b.height + 14, 'middle');
    return;
  }
  if (type === 'group') {
    lines.push(
      `  <rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" rx="10" ` +
        `fill="none" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="8 3 1 3" />`,
    );
    label(lines, node, cx, b.y + 16, 'middle');
    return;
  }
  const isContainer = isBpmnSubProcessType(type);
  const containerDash =
    type === 'eventSubProcess' ? ' stroke-dasharray="3 3"' : '';
  // Call activities render with the BPMN thick border.
  const borderWidth = type === 'callActivity' ? 3 : 1.5;
  lines.push(
    `  <rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" rx="10" ` +
      `fill="${fill}" stroke="${stroke}" stroke-width="${borderWidth}"${containerDash} />`,
  );
  if (type === 'transaction') {
    lines.push(
      `  <rect x="${b.x + 3}" y="${b.y + 3}" width="${b.width - 6}" height="${b.height - 6}" rx="7" ` +
        `fill="none" stroke="${stroke}" stroke-width="1.5" />`,
    );
  }
  const collapsed = isContainer && node.collapsed === true;
  // Glyph paths are shape-local; wrap them in a translated group.
  if (collapsed) {
    lines.push(
      `  <g transform="translate(${b.x} ${b.y})"><path d="${collapsedMarkerPath(b.width, b.height)}" ` +
        `fill="none" stroke="${stroke}" stroke-width="1.5" /></g>`,
    );
  }
  if ((node.markers?.length ?? 0) > 0) {
    for (const path of activityMarkerPaths(
      node.markers ?? [],
      b.width,
      b.height,
    )) {
      lines.push(
        `  <g transform="translate(${b.x} ${b.y})"><path d="${path}" fill="none" ` +
          `stroke="${stroke}" stroke-width="1.5" stroke-linecap="round" /></g>`,
      );
    }
  }
  if (isContainer && !collapsed) {
    label(lines, node, b.x + 10, b.y + 18, 'start');
  } else {
    label(lines, node, cx, cy + 4, 'middle');
  }
}

/** Renders the phase column headers and dashed separators of a pool. */
function renderPhases(
  lines: string[],
  model: BpmnDiagram,
  poolId: string,
): void {
  const columns = phaseColumnRects(model, poolId);
  columns.forEach((column, index) => {
    const h = column.header;
    lines.push(
      `  <rect x="${h.x}" y="${h.y}" width="${h.width}" height="${h.height}" ` +
        `fill="${PHASE_HEADER_FILL}" stroke="${STROKE}" stroke-width="1" />`,
    );
    if (column.phase.name.trim() !== '') {
      const wrapped = wrapBpmnLabel(
        column.phase.name,
        h.width - 12,
        Math.max(1, Math.floor(h.height / 14)),
      );
      wrapped.forEach((text, i) => {
        const y = h.y + h.height / 2 - (wrapped.length - 1) * 7 + i * 14 + 4;
        lines.push(
          `  <text x="${h.x + h.width / 2}" y="${y}" text-anchor="middle" font-size="12" ` +
            `font-weight="600" fill="${PHASE_HEADER_TEXT}">${escapeXmlText(text)}</text>`,
        );
      });
    }
    if (index > 0) {
      lines.push(
        `  <line x1="${h.x}" y1="${column.body.y}" x2="${h.x}" y2="${column.body.y + column.body.height}" ` +
          `stroke="${EDGE}" stroke-width="1" stroke-dasharray="4 4" />`,
      );
    }
  });
}

/** Renders the flowchart legend band. */
function renderLegend(
  lines: string[],
  layout: ReturnType<typeof bpmnLegendLayout>,
  origin: { readonly x: number; readonly y: number },
  labels: OgeBpmnFlowchartLegendLabels | undefined,
): void {
  const title = (labels ?? OGE_FLOWCHART_LEGEND_LABELS).title;
  lines.push(
    `  <g transform="translate(${origin.x} ${origin.y})" aria-label="${escapeXmlAttribute(title)}">`,
  );
  lines.push(
    `    <rect x="0" y="0" width="${layout.width}" height="${LEGEND_BAND_HEIGHT}" ` +
      `fill="${FILL}" stroke="${STROKE}" stroke-width="1" />`,
  );
  for (const item of layout.items) {
    const g = item.glyph;
    if (item.entry.kind === 'line') {
      const dash = lineStyleDashArray(item.entry.value as BpmnLineStyle);
      const cy = LEGEND_BAND_HEIGHT / 2;
      lines.push(
        `    <line x1="${g.x}" y1="${cy}" x2="${g.x + g.width}" y2="${cy}" stroke="${EDGE}" ` +
          `stroke-width="1.5"${dash !== undefined ? ` stroke-dasharray="${dash}"` : ''} ` +
          'marker-end="url(#oge-bpmn-svg-arrow)" />',
      );
    } else {
      const shape = item.entry.value as BpmnFlowShape;
      lines.push(
        `    <path transform="translate(${g.x} ${g.y})" d="${flowShapePath(shape, g.width, g.height)}" ` +
          `fill="${shape === 'junction' ? STROKE : FILL}" stroke="${STROKE}" stroke-width="1" />`,
      );
    }
    lines.push(
      `    <text x="${item.textX}" y="${LEGEND_BAND_HEIGHT / 2 + 4}" font-size="11" ` +
        `fill="${STROKE}">${escapeXmlText(item.label)}</text>`,
    );
  }
  lines.push('  </g>');
}

/** Renders a flowchart-shaped node with its label wrapped inside the shape. */
function renderFlowNode(
  lines: string[],
  node: BpmnNode,
  shape: BpmnFlowShape,
  b: Rect,
  fill: string,
  stroke: string,
): void {
  lines.push(
    `  <path transform="translate(${b.x} ${b.y})" d="${flowShapePath(shape, b.width, b.height)}" ` +
      `fill="${shape === 'junction' ? stroke : fill}" stroke="${stroke}" stroke-width="1.5" ` +
      'stroke-linejoin="round" />',
  );
  const text = node.type === 'textAnnotation' ? node.text : (node.name ?? '');
  if (text.trim() === '') {
    return;
  }
  if (shape === 'junction') {
    label(lines, node, b.x + b.width / 2, b.y + b.height + 14, 'middle');
    return;
  }
  const box = flowLabelBox(shape, b);
  const wrapped = wrapBpmnLabel(
    text,
    box.width,
    Math.max(1, Math.floor(box.height / 14)),
  );
  wrapped.forEach((line, i) => {
    const y = box.y + box.height / 2 - (wrapped.length - 1) * 7 + i * 14 + 4;
    lines.push(
      `  <text x="${box.x + box.width / 2}" y="${y}" text-anchor="middle" ` +
        `font-size="12" fill="${STROKE}">${escapeXmlText(line)}</text>`,
    );
  });
}

function label(
  lines: string[],
  node: BpmnNode,
  x: number,
  y: number,
  anchor: 'middle' | 'start',
): void {
  const text = node.type === 'textAnnotation' ? node.text : (node.name ?? '');
  if (text.trim() === '') {
    return;
  }
  lines.push(
    `  <text x="${x}" y="${y}" text-anchor="${escapeXmlAttribute(anchor)}" ` +
      `font-size="12" fill="${STROKE}">${escapeXmlText(text)}</text>`,
  );
}

/** Options of the render layers' `exportPng()`. */
export interface OgeBpmnPngExportOptions {
  /** Device-pixel multiplier of the raster. Default 2. */
  readonly pixelRatio?: number;
  /** Canvas fill behind the diagram (PNG keeps alpha otherwise). Default `#ffffff`. */
  readonly background?: string;
  /** Padding in diagram units around the content. Default 20. */
  readonly padding?: number;
}

/** The pixel size an exported SVG string declares (`width` / `height`). */
export function bpmnSvgSize(svg: string): {
  readonly width: number;
  readonly height: number;
} {
  // cut the opening tag out first: `/<svg[^>]*\swidth=…/` restarts at every
  // `<svg` and rescans to the next `>`, quadratic on many unclosed `<svg`
  const open = svg.indexOf('<svg');
  const close = open === -1 ? -1 : svg.indexOf('>', open);
  const tag = close === -1 ? '' : svg.slice(open, close);
  const width = /\swidth="(\d+(?:\.\d+)?)"/.exec(tag);
  const height = /\sheight="(\d+(?:\.\d+)?)"/.exec(tag);
  return {
    width: width === null ? 300 : Number(width[1]),
    height: height === null ? 150 : Number(height[1]),
  };
}
