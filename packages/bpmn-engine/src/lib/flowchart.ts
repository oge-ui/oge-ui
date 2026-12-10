import type {
  BpmnDiagram,
  BpmnEdge,
  BpmnFlowchartMeta,
  BpmnFlowShape,
  BpmnLegendPosition,
  BpmnLineStyle,
  BpmnNode,
  BpmnNodeType,
  BpmnPhase,
  BpmnPhaseSet,
} from './bpmn-model';
import {
  DEFAULT_SIZES,
  MIN_SIZES,
  POOL_HEADER_WIDTH,
  takenIds,
} from './bpmn-model';
import type { BpmnXmlElement } from './bpmn-xml-element';
import type { Rect } from './geometry';

/** Namespace URI of the OGE flowchart profile attributes and elements. */
export const OGE_FLOWCHART_NAMESPACE =
  'http://ogeui.com/schema/bpmn/flowchart/1.0';

/** Every flowchart shape, in palette order. */
export const BPMN_FLOW_SHAPES: readonly BpmnFlowShape[] = [
  'terminator',
  'process',
  'decision',
  'data',
  'document',
  'manual',
  'junction',
  'note',
];

/** Every flowchart line style. */
export const BPMN_LINE_STYLES: readonly BpmnLineStyle[] = [
  'solid',
  'dashed',
  'dotted',
];

/**
 * The BPMN semantic type a flowchart shape is stored as. Terminators default
 * to a start event; an end terminator is an `endEvent` with the same shape.
 */
export const FLOW_SHAPE_TYPES: Readonly<Record<BpmnFlowShape, BpmnNodeType>> = {
  terminator: 'startEvent',
  process: 'task',
  decision: 'exclusiveGateway',
  data: 'task',
  document: 'task',
  manual: 'task',
  junction: 'exclusiveGateway',
  note: 'textAnnotation',
};

/** Node types each flowchart shape may be stored as (`setFlowShapeCommand` keeps a compatible type). */
export const FLOW_SHAPE_ALLOWED_TYPES: Readonly<
  Record<BpmnFlowShape, readonly BpmnNodeType[]>
> = {
  terminator: ['startEvent', 'endEvent'],
  process: ['task', 'userTask', 'serviceTask', 'scriptTask', 'callActivity'],
  decision: ['exclusiveGateway'],
  data: ['task', 'userTask', 'serviceTask', 'scriptTask'],
  document: ['task', 'userTask', 'serviceTask', 'scriptTask'],
  manual: ['task', 'userTask', 'serviceTask', 'scriptTask'],
  junction: ['exclusiveGateway', 'parallelGateway'],
  note: ['textAnnotation'],
};

/** Default size of a newly placed flowchart shape. */
export const FLOW_SHAPE_SIZES: Readonly<
  Record<BpmnFlowShape, { width: number; height: number }>
> = {
  terminator: { width: 140, height: 40 },
  process: { width: 160, height: 60 },
  decision: { width: 160, height: 90 },
  data: { width: 160, height: 60 },
  document: { width: 160, height: 70 },
  manual: { width: 160, height: 60 },
  junction: { width: 12, height: 12 },
  note: { width: 140, height: 60 },
};

/** Minimum size of a resized flowchart shape (junctions are fixed-size). */
export const FLOW_SHAPE_MIN_SIZES: Readonly<
  Partial<Record<BpmnFlowShape, { width: number; height: number }>>
> = {
  terminator: { width: 80, height: 30 },
  process: { width: 80, height: 40 },
  decision: { width: 80, height: 50 },
  data: { width: 80, height: 40 },
  document: { width: 80, height: 40 },
  manual: { width: 80, height: 40 },
  note: { width: 60, height: 30 },
};

/** Default height of the phase header band above a pool. */
export const PHASE_HEADER_HEIGHT = 40;

/** Default width of a newly added phase column. */
export const PHASE_DEFAULT_WIDTH = 240;

/** Minimum width a phase column can be resized to. */
export const PHASE_MIN_WIDTH = 80;

/** The flowchart shape of a node, or undefined for a standard BPMN node. */
export function flowShapeOf(
  node: BpmnNode | undefined,
): BpmnFlowShape | undefined {
  return node?.shape;
}

/** True when the diagram carries any flowchart data or was authored with the flowchart profile. */
export function isFlowchartDiagram(model: BpmnDiagram): boolean {
  if (model.flowchart !== undefined) {
    return true;
  }
  for (const node of Object.values(model.nodes)) {
    if (node.shape !== undefined) {
      return true;
    }
  }
  for (const edge of Object.values(model.edges)) {
    if (edgeLineStyle(edge) !== undefined) {
      return true;
    }
  }
  return false;
}

/** The flowchart line style of an edge, when set. */
export function edgeLineStyle(edge: BpmnEdge): BpmnLineStyle | undefined {
  return edge.type === 'sequenceFlow' || edge.type === 'association'
    ? edge.lineStyle
    : undefined;
}

/** The flowchart label position of an edge, when set. */
export function edgeLabelPosition(edge: BpmnEdge): number | undefined {
  return edge.type === 'sequenceFlow' || edge.type === 'association'
    ? edge.labelPosition
    : undefined;
}

/** SVG `stroke-dasharray` of a line style (undefined = solid). */
export function lineStyleDashArray(
  style: BpmnLineStyle | undefined,
): string | undefined {
  switch (style) {
    case 'dashed':
      return '8 5';
    case 'dotted':
      return '2 4';
    default:
      return undefined;
  }
}

/** Horizontal skew of a parallelogram of the given size. */
export function flowShapeSkew(width: number, height: number): number {
  return Math.min(20, width * 0.15, height * 0.6);
}

function n(value: number): string {
  return String(Math.round(value * 100) / 100);
}

/**
 * The SVG path of a flowchart shape in local coordinates (0,0 = top-left of
 * the bounds). Shared by both render layers and the static SVG export.
 */
export function flowShapePath(
  shape: BpmnFlowShape,
  width: number,
  height: number,
): string {
  const w = width;
  const h = height;
  switch (shape) {
    case 'terminator': {
      const r = Math.min(h / 2, w / 2);
      return (
        `M${n(r)},0 H${n(w - r)} A${n(r)},${n(r)} 0 0 1 ${n(w - r)},${n(h)} ` +
        `H${n(r)} A${n(r)},${n(r)} 0 0 1 ${n(r)},0 Z`
      );
    }
    case 'decision':
      return `M${n(w / 2)},0 L${n(w)},${n(h / 2)} L${n(w / 2)},${n(h)} L0,${n(h / 2)} Z`;
    case 'data': {
      const s = flowShapeSkew(w, h);
      return `M${n(s)},0 H${n(w)} L${n(w - s)},${n(h)} H0 Z`;
    }
    case 'document': {
      const wave = Math.min(10, h * 0.18);
      const base = h - wave;
      return (
        `M0,0 H${n(w)} V${n(base)} ` +
        `C${n(w * 0.75)},${n(base - wave * 1.6)} ${n(w * 0.25)},${n(base + wave * 1.6)} 0,${n(base)} Z`
      );
    }
    case 'manual': {
      const s = Math.min(16, w * 0.12);
      return `M0,0 H${n(w)} L${n(w - s)},${n(h)} H${n(s)} Z`;
    }
    case 'junction': {
      const r = Math.min(w, h) / 2;
      return (
        `M${n(w / 2 - r)},${n(h / 2)} A${n(r)},${n(r)} 0 1 0 ${n(w / 2 + r)},${n(h / 2)} ` +
        `A${n(r)},${n(r)} 0 1 0 ${n(w / 2 - r)},${n(h / 2)} Z`
      );
    }
    case 'note': {
      const f = Math.min(12, w * 0.15, h * 0.3);
      return `M0,0 H${n(w - f)} L${n(w)},${n(f)} V${n(h)} H0 Z M${n(w - f)},0 V${n(f)} H${n(w)}`;
    }
    case 'process':
    default:
      return `M0,0 H${n(w)} V${n(h)} H0 Z`;
  }
}

/**
 * The rectangle edges dock on for a node. Parallelograms are inset by half
 * their skew so the side midpoints land on the slanted edges; every other
 * shape docks on its bounds (diamond, stadium and circle meet their bounding
 * box exactly at the side midpoints).
 */
export function flowDockRect(
  shape: BpmnFlowShape | undefined,
  bounds: Rect,
): Rect {
  if (shape === 'data') {
    const s = flowShapeSkew(bounds.width, bounds.height) / 2;
    return {
      x: bounds.x + s,
      y: bounds.y,
      width: bounds.width - 2 * s,
      height: bounds.height,
    };
  }
  if (shape === 'document') {
    const wave = Math.min(10, bounds.height * 0.18);
    return {
      x: bounds.x,
      y: bounds.y,
      width: bounds.width,
      height: bounds.height - wave / 2,
    };
  }
  return bounds;
}

/** The text box of a shape's inside label (narrower for diamonds and slanted shapes). */
export function flowLabelBox(shape: BpmnFlowShape, bounds: Rect): Rect {
  switch (shape) {
    case 'decision':
      return {
        x: bounds.x + bounds.width * 0.2,
        y: bounds.y + bounds.height * 0.18,
        width: bounds.width * 0.6,
        height: bounds.height * 0.64,
      };
    case 'data':
    case 'manual': {
      const s =
        shape === 'data'
          ? flowShapeSkew(bounds.width, bounds.height)
          : Math.min(16, bounds.width * 0.12);
      return {
        x: bounds.x + s,
        y: bounds.y + 4,
        width: bounds.width - 2 * s,
        height: bounds.height - 8,
      };
    }
    case 'document': {
      const wave = Math.min(10, bounds.height * 0.18);
      return {
        x: bounds.x + 6,
        y: bounds.y + 4,
        width: bounds.width - 12,
        height: bounds.height - wave - 8,
      };
    }
    case 'terminator':
      return {
        x: bounds.x + bounds.height / 3,
        y: bounds.y + 2,
        width: bounds.width - (2 * bounds.height) / 3,
        height: bounds.height - 4,
      };
    default:
      return {
        x: bounds.x + 6,
        y: bounds.y + 4,
        width: bounds.width - 12,
        height: bounds.height - 8,
      };
  }
}

/** The phase set of a pool, when it has phase columns. */
export function phaseSetOf(
  model: BpmnDiagram,
  poolId: string,
): BpmnPhaseSet | undefined {
  return model.flowchart?.phaseSets.find((set) => set.poolId === poolId);
}

/** Geometry of one phase column: its header band and the full-height body. */
export interface BpmnPhaseColumnRect {
  readonly phase: BpmnPhase;
  readonly poolId: string;
  readonly index: number;
  /** Header band above the pool. */
  readonly header: Rect;
  /** Column body across the pool (all lanes). */
  readonly body: Rect;
}

/**
 * The column rectangles of a pool's phases, left to right, starting right of
 * the pool's name strip. The last column stretches to the pool's right edge
 * when the widths do not fill the pool.
 */
export function phaseColumnRects(
  model: BpmnDiagram,
  poolId: string,
): readonly BpmnPhaseColumnRect[] {
  const set = phaseSetOf(model, poolId);
  const pool = model.shapeDi[poolId]?.bounds;
  if (set === undefined || pool === undefined || set.phases.length === 0) {
    return [];
  }
  const rects: BpmnPhaseColumnRect[] = [];
  let x = pool.x + POOL_HEADER_WIDTH;
  const right = pool.x + pool.width;
  set.phases.forEach((phase, index) => {
    const last = index === set.phases.length - 1;
    const width = last ? Math.max(phase.width, right - x) : phase.width;
    rects.push({
      phase,
      poolId,
      index,
      header: {
        x,
        y: pool.y - set.headerHeight,
        width,
        height: set.headerHeight,
      },
      body: { x, y: pool.y, width, height: pool.height },
    });
    x += width;
  });
  return rects;
}

/** Total width the phase columns of a set need (pool name strip included). */
export function phaseSetWidth(set: BpmnPhaseSet): number {
  return POOL_HEADER_WIDTH + set.phases.reduce((sum, p) => sum + p.width, 0);
}

/** One row of the flowchart legend. */
export interface BpmnLegendEntry {
  readonly kind: 'shape' | 'line';
  /** The shape (for `kind: 'shape'`) or line style (for `kind: 'line'`). */
  readonly value: BpmnFlowShape | BpmnLineStyle;
  /** Terminators split into start/end when both are present. */
  readonly variant?: 'start' | 'end';
}

/** The legend rows of a diagram: every flowchart shape and line style in use, in canonical order. */
export function bpmnLegendEntries(
  model: BpmnDiagram,
): readonly BpmnLegendEntry[] {
  const shapes = new Set<BpmnFlowShape>();
  for (const node of Object.values(model.nodes)) {
    if (node.shape !== undefined) {
      shapes.add(node.shape);
    }
  }
  const lines = new Set<BpmnLineStyle>();
  for (const edge of Object.values(model.edges)) {
    if (edge.type === 'sequenceFlow' || edge.type === 'association') {
      lines.add(edge.lineStyle ?? 'solid');
    }
  }
  const entries: BpmnLegendEntry[] = [];
  for (const shape of BPMN_FLOW_SHAPES) {
    if (shapes.has(shape)) {
      entries.push({ kind: 'shape', value: shape });
    }
  }
  if (shapes.size > 0) {
    for (const style of BPMN_LINE_STYLES) {
      if (lines.has(style)) {
        entries.push({ kind: 'line', value: style });
      }
    }
  }
  return entries;
}

// --- persistence (lift on read, lower on write) ------------------------------

const SHAPE_ATTR = 'shape';
const LINE_STYLE_ATTR = 'lineStyle';
const LABEL_POSITION_ATTR = 'labelPosition';

function isFlowShape(value: string): value is BpmnFlowShape {
  return (BPMN_FLOW_SHAPES as readonly string[]).includes(value);
}

function isLineStyle(value: string): value is BpmnLineStyle {
  return (BPMN_LINE_STYLES as readonly string[]).includes(value);
}

/** Prefixes the document binds to the flowchart namespace on `<definitions>`. */
function flowchartPrefixes(model: BpmnDiagram): readonly string[] {
  const prefixes: string[] = [];
  for (const [name, value] of Object.entries(model.definitionsAttrs)) {
    if (name.startsWith('xmlns:') && value === OGE_FLOWCHART_NAMESPACE) {
      prefixes.push(name.slice('xmlns:'.length));
    }
  }
  return prefixes;
}

function takeAttr(
  attrs: Record<string, string>,
  prefixes: readonly string[],
  local: string,
): string | undefined {
  for (const prefix of prefixes) {
    const key = `${prefix}:${local}`;
    if (attrs[key] !== undefined) {
      return attrs[key];
    }
  }
  return undefined;
}

function dropAttr(
  attrs: Record<string, string>,
  prefixes: readonly string[],
  local: string,
): void {
  for (const prefix of prefixes) {
    delete attrs[`${prefix}:${local}`];
  }
}

function withForeign<
  T extends { readonly foreignAttributes?: Readonly<Record<string, string>> },
>(element: T, attrs: Record<string, string>): T {
  const { foreignAttributes: _drop, ...rest } = element;
  void _drop;
  return (
    Object.keys(attrs).length > 0 ? { ...rest, foreignAttributes: attrs } : rest
  ) as T;
}

function liftNode(node: BpmnNode, prefixes: readonly string[]): BpmnNode {
  if (node.foreignAttributes === undefined) {
    return node;
  }
  const attrs = { ...node.foreignAttributes };
  const raw = takeAttr(attrs, prefixes, SHAPE_ATTR);
  if (raw === undefined || !isFlowShape(raw)) {
    return node;
  }
  const allowed = FLOW_SHAPE_ALLOWED_TYPES[raw];
  if (!allowed.includes(node.type)) {
    return node;
  }
  dropAttr(attrs, prefixes, SHAPE_ATTR);
  return { ...withForeign(node, attrs), shape: raw } as BpmnNode;
}

function liftEdge(edge: BpmnEdge, prefixes: readonly string[]): BpmnEdge {
  if (
    edge.foreignAttributes === undefined ||
    (edge.type !== 'sequenceFlow' && edge.type !== 'association')
  ) {
    return edge;
  }
  const attrs = { ...edge.foreignAttributes };
  const style = takeAttr(attrs, prefixes, LINE_STYLE_ATTR);
  const position = takeAttr(attrs, prefixes, LABEL_POSITION_ATTR);
  let lineStyle: BpmnLineStyle | undefined;
  let labelPosition: number | undefined;
  if (style !== undefined && isLineStyle(style)) {
    lineStyle = style;
    dropAttr(attrs, prefixes, LINE_STYLE_ATTR);
  }
  if (position !== undefined) {
    const value = Number(position);
    if (Number.isFinite(value) && value >= 0 && value <= 1) {
      labelPosition = value;
      dropAttr(attrs, prefixes, LABEL_POSITION_ATTR);
    }
  }
  if (lineStyle === undefined && labelPosition === undefined) {
    return edge;
  }
  return {
    ...withForeign(edge, attrs),
    ...(lineStyle !== undefined ? { lineStyle } : {}),
    ...(labelPosition !== undefined ? { labelPosition } : {}),
  };
}

function localName(name: string): string {
  const colon = name.indexOf(':');
  return colon < 0 ? name : name.slice(colon + 1);
}

function prefixOf(name: string): string | undefined {
  const colon = name.indexOf(':');
  return colon < 0 ? undefined : name.slice(0, colon);
}

function isFlowchartElement(
  element: BpmnXmlElement,
  prefixes: readonly string[],
  local: string,
): boolean {
  if (localName(element.name) !== local) {
    return false;
  }
  const prefix = prefixOf(element.name);
  if (prefix === undefined) {
    return element.attributes?.['xmlns'] === OGE_FLOWCHART_NAMESPACE;
  }
  return (
    prefixes.includes(prefix) ||
    element.attributes?.[`xmlns:${prefix}`] === OGE_FLOWCHART_NAMESPACE
  );
}

function childElements(
  element: BpmnXmlElement,
  local: string,
): BpmnXmlElement[] {
  return (element.children ?? []).filter(
    (child) => !child.name.startsWith('#') && localName(child.name) === local,
  );
}

function readFlowchartElement(element: BpmnXmlElement): BpmnFlowchartMeta {
  const profileAttr = element.attributes?.['profile'];
  const phaseSets: BpmnPhaseSet[] = [];
  for (const setElement of childElements(element, 'phases')) {
    const poolId = setElement.attributes?.['poolRef'];
    if (poolId === undefined || poolId === '') {
      continue;
    }
    const header = Number(setElement.attributes?.['headerHeight']);
    const phases: BpmnPhase[] = [];
    for (const phaseElement of childElements(setElement, 'phase')) {
      const id = phaseElement.attributes?.['id'];
      const width = Number(phaseElement.attributes?.['width']);
      if (id === undefined || id === '') {
        continue;
      }
      phases.push({
        id,
        name: phaseElement.attributes?.['name'] ?? '',
        width:
          Number.isFinite(width) && width >= PHASE_MIN_WIDTH
            ? width
            : PHASE_DEFAULT_WIDTH,
      });
    }
    phaseSets.push({
      poolId,
      headerHeight:
        Number.isFinite(header) && header > 0 ? header : PHASE_HEADER_HEIGHT,
      phases,
    });
  }
  const legendElement = childElements(element, 'legend')[0];
  const position = legendElement?.attributes?.['position'];
  return {
    ...(profileAttr === 'flowchart' || profileAttr === 'bpmn'
      ? { profile: profileAttr }
      : {}),
    phaseSets,
    ...(legendElement !== undefined
      ? {
          legend: {
            visible: legendElement.attributes?.['visible'] !== 'false',
            position: (position === 'bottom'
              ? 'bottom'
              : 'top') as BpmnLegendPosition,
          },
        }
      : {}),
  };
}

/**
 * Lifts the OGE flowchart data of an imported diagram out of the verbatim
 * foreign attributes / process extension elements into the typed model
 * fields (`shape`, `lineStyle`, `labelPosition`, `flowchart`). Attributes are
 * matched by namespace URI, so any prefix bound to the flowchart namespace on
 * `<definitions>` works. Diagrams without flowchart data are returned as is.
 */
export function liftFlowchart(model: BpmnDiagram): BpmnDiagram {
  const prefixes = flowchartPrefixes(model);
  const extensions = model.processExtensionElements ?? [];
  const flowElement = extensions.find((element) =>
    isFlowchartElement(element, prefixes, 'flowchart'),
  );
  if (prefixes.length === 0 && flowElement === undefined) {
    return model;
  }
  let nodes = model.nodes;
  let edges = model.edges;
  if (prefixes.length > 0) {
    const liftedNodes: Record<string, BpmnNode> = {};
    for (const [id, node] of Object.entries(model.nodes)) {
      liftedNodes[id] = liftNode(node, prefixes);
    }
    const liftedEdges: Record<string, BpmnEdge> = {};
    for (const [id, edge] of Object.entries(model.edges)) {
      liftedEdges[id] = liftEdge(edge, prefixes);
    }
    nodes = liftedNodes;
    edges = liftedEdges;
  }
  if (flowElement === undefined) {
    return { ...model, nodes, edges };
  }
  const rest = extensions.filter((element) => element !== flowElement);
  const meta = readFlowchartElement(flowElement);
  // Keep the first set of each existing pool (own keys only: a poolRef of
  // "constructor" is not a pool) and drop phases whose id is already taken by
  // an element or an earlier phase, so phase commands address one column.
  const seenPools = new Set<string>();
  const seenIds = new Set<string>(takenIds(model));
  const validSets: BpmnPhaseSet[] = [];
  for (const set of meta.phaseSets) {
    if (!Object.hasOwn(model.pools, set.poolId) || seenPools.has(set.poolId)) {
      continue;
    }
    seenPools.add(set.poolId);
    const phases = set.phases.filter((phase) => {
      if (seenIds.has(phase.id)) {
        return false;
      }
      seenIds.add(phase.id);
      return true;
    });
    validSets.push(
      phases.length === set.phases.length ? set : { ...set, phases },
    );
  }
  const { processExtensionElements: _ext, ...base } = model;
  void _ext;
  return {
    ...base,
    ...(rest.length > 0 ? { processExtensionElements: rest } : {}),
    nodes,
    edges,
    flowchart: { ...meta, phaseSets: validSets },
  };
}

function formatNumber(value: number): string {
  return String(Math.round(value * 1000) / 1000);
}

/** The prefix the writer uses for the flowchart namespace (an existing binding wins). */
function writerPrefix(model: BpmnDiagram): {
  prefix: string;
  declare: boolean;
} {
  const existing = flowchartPrefixes(model);
  if (existing.length > 0) {
    return { prefix: existing[0], declare: false };
  }
  let prefix = 'oge';
  let counter = 1;
  while (model.definitionsAttrs[`xmlns:${prefix}`] !== undefined) {
    prefix = `oge${counter++}`;
  }
  return { prefix, declare: true };
}

function hasFlowchartData(model: BpmnDiagram): boolean {
  if (model.flowchart !== undefined) {
    return true;
  }
  for (const node of Object.values(model.nodes)) {
    if (node.shape !== undefined) {
      return true;
    }
  }
  for (const edge of Object.values(model.edges)) {
    if (
      (edge.type === 'sequenceFlow' || edge.type === 'association') &&
      (edge.lineStyle !== undefined || edge.labelPosition !== undefined)
    ) {
      return true;
    }
  }
  return false;
}

function writeFlowchartElement(
  meta: BpmnFlowchartMeta,
  prefix: string,
): BpmnXmlElement {
  const children: BpmnXmlElement[] = [];
  for (const set of meta.phaseSets) {
    children.push({
      name: `${prefix}:phases`,
      attributes: {
        poolRef: set.poolId,
        headerHeight: formatNumber(set.headerHeight),
      },
      children: set.phases.map((phase) => ({
        name: `${prefix}:phase`,
        attributes: {
          id: phase.id,
          name: phase.name,
          width: formatNumber(phase.width),
        },
      })),
    });
  }
  if (meta.legend !== undefined) {
    children.push({
      name: `${prefix}:legend`,
      attributes: {
        visible: meta.legend.visible ? 'true' : 'false',
        position: meta.legend.position,
      },
    });
  }
  return {
    name: `${prefix}:flowchart`,
    attributes: meta.profile !== undefined ? { profile: meta.profile } : {},
    ...(children.length > 0 ? { children } : {}),
  };
}

/**
 * The inverse of {@link liftFlowchart}: folds the typed flowchart fields back
 * into foreign attributes and a `<oge:flowchart>` process extension element,
 * declaring the namespace on `<definitions>` when the diagram uses it. The
 * writer calls this right before serializing; a diagram without flowchart
 * data is returned unchanged (byte-identical output).
 */
export function lowerFlowchart(model: BpmnDiagram): BpmnDiagram {
  if (!hasFlowchartData(model)) {
    return model;
  }
  const { prefix, declare } = writerPrefix(model);
  const nodes: Record<string, BpmnNode> = {};
  for (const [id, node] of Object.entries(model.nodes)) {
    if (node.shape === undefined) {
      nodes[id] = node;
      continue;
    }
    const { shape, ...rest } = node;
    nodes[id] = {
      ...rest,
      foreignAttributes: {
        ...rest.foreignAttributes,
        [`${prefix}:${SHAPE_ATTR}`]: shape,
      },
    } as BpmnNode;
  }
  const edges: Record<string, BpmnEdge> = {};
  for (const [id, edge] of Object.entries(model.edges)) {
    if (edge.type !== 'sequenceFlow' && edge.type !== 'association') {
      edges[id] = edge;
      continue;
    }
    if (edge.lineStyle === undefined && edge.labelPosition === undefined) {
      edges[id] = edge;
      continue;
    }
    const { lineStyle, labelPosition, ...rest } = edge;
    const attrs: Record<string, string> = { ...rest.foreignAttributes };
    if (lineStyle !== undefined) {
      attrs[`${prefix}:${LINE_STYLE_ATTR}`] = lineStyle;
    }
    if (labelPosition !== undefined) {
      attrs[`${prefix}:${LABEL_POSITION_ATTR}`] = formatNumber(labelPosition);
    }
    edges[id] = { ...rest, foreignAttributes: attrs } as BpmnEdge;
  }
  const { flowchart, ...base } = model;
  const extensions = [...(model.processExtensionElements ?? [])];
  if (flowchart !== undefined) {
    extensions.push(writeFlowchartElement(flowchart, prefix));
  }
  return {
    ...base,
    nodes,
    edges,
    ...(extensions.length > 0 ? { processExtensionElements: extensions } : {}),
    definitionsAttrs: declare
      ? {
          ...model.definitionsAttrs,
          [`xmlns:${prefix}`]: OGE_FLOWCHART_NAMESPACE,
        }
      : model.definitionsAttrs,
  };
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Validates the optional flowchart fields of a JSON envelope's diagram
 * (`fromBpmnJson`); returns an error message, or undefined when valid.
 */
export function validateFlowchartJson(
  diagram: Record<string, unknown>,
  nodes: Record<string, unknown>,
  edges: Record<string, unknown>,
  pools: Record<string, unknown>,
): string | undefined {
  for (const [id, node] of Object.entries(nodes)) {
    if (!isPlainRecord(node) || node['shape'] === undefined) {
      continue;
    }
    const shape = node['shape'];
    if (typeof shape !== 'string' || !isFlowShape(shape)) {
      return `node "${id}" has an unknown flowchart shape`;
    }
    if (
      !FLOW_SHAPE_ALLOWED_TYPES[shape].includes(node['type'] as BpmnNodeType)
    ) {
      return `node "${id}" cannot carry the flowchart shape "${shape}"`;
    }
  }
  for (const [id, edge] of Object.entries(edges)) {
    if (!isPlainRecord(edge)) {
      continue;
    }
    const style = edge['lineStyle'];
    if (
      style !== undefined &&
      (typeof style !== 'string' || !isLineStyle(style))
    ) {
      return `edge "${id}" has an unknown line style`;
    }
    const position = edge['labelPosition'];
    if (
      position !== undefined &&
      (typeof position !== 'number' ||
        !Number.isFinite(position) ||
        position < 0 ||
        position > 1)
    ) {
      return `edge "${id}" labelPosition must be a number between 0 and 1`;
    }
  }
  const flowchart = diagram['flowchart'];
  if (flowchart === undefined) {
    return undefined;
  }
  if (!isPlainRecord(flowchart) || !Array.isArray(flowchart['phaseSets'])) {
    return 'diagram.flowchart must carry a phaseSets array';
  }
  const phaseIds = new Set<string>();
  const setPools = new Set<string>();
  for (const set of flowchart['phaseSets']) {
    if (
      !isPlainRecord(set) ||
      typeof set['poolId'] !== 'string' ||
      !Object.hasOwn(pools, set['poolId'])
    ) {
      return 'diagram.flowchart has a phase set for an unknown pool';
    }
    if (setPools.has(set['poolId'])) {
      return 'diagram.flowchart has two phase sets for one pool';
    }
    setPools.add(set['poolId']);
    const header = set['headerHeight'];
    if (typeof header !== 'number' || !Number.isFinite(header) || header <= 0) {
      return `phase set of pool "${set['poolId']}" has an invalid headerHeight`;
    }
    if (!Array.isArray(set['phases'])) {
      return `phase set of pool "${set['poolId']}" must carry a phases array`;
    }
    for (const phase of set['phases']) {
      if (
        !isPlainRecord(phase) ||
        typeof phase['id'] !== 'string' ||
        typeof phase['name'] !== 'string' ||
        typeof phase['width'] !== 'number' ||
        !Number.isFinite(phase['width']) ||
        phase['width'] < PHASE_MIN_WIDTH
      ) {
        return `phase set of pool "${set['poolId']}" has a malformed phase`;
      }
      if (phaseIds.has(phase['id'])) {
        return `duplicate phase id "${phase['id']}"`;
      }
      phaseIds.add(phase['id']);
    }
  }
  const legend = flowchart['legend'];
  if (
    legend !== undefined &&
    (!isPlainRecord(legend) ||
      typeof legend['visible'] !== 'boolean' ||
      (legend['position'] !== 'top' && legend['position'] !== 'bottom'))
  ) {
    return 'diagram.flowchart.legend is malformed';
  }
  return undefined;
}

/**
 * The point at fraction `t` (0 … 1) of a polyline's total length — where a
 * flowchart edge label with a `labelPosition` is anchored.
 */
export function polylinePointAt(
  points: readonly { readonly x: number; readonly y: number }[],
  t: number,
): { x: number; y: number } {
  if (points.length === 0) {
    return { x: 0, y: 0 };
  }
  if (points.length === 1) {
    return { x: points[0].x, y: points[0].y };
  }
  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const len = Math.hypot(
      points[i].x - points[i - 1].x,
      points[i].y - points[i - 1].y,
    );
    lengths.push(len);
    total += len;
  }
  let remaining = Math.min(1, Math.max(0, t)) * total;
  for (let i = 0; i < lengths.length; i++) {
    if (remaining <= lengths[i] || i === lengths.length - 1) {
      const f = lengths[i] === 0 ? 0 : Math.min(1, remaining / lengths[i]);
      return {
        x: points[i].x + (points[i + 1].x - points[i].x) * f,
        y: points[i].y + (points[i + 1].y - points[i].y) * f,
      };
    }
    remaining -= lengths[i];
  }
  const last = points[points.length - 1];
  return { x: last.x, y: last.y };
}

/** Display texts of the flowchart legend rows (and shape names in the UI). */
export interface OgeBpmnFlowchartLegendLabels {
  readonly title: string;
  readonly start: string;
  readonly end: string;
  readonly shapes: Readonly<Record<BpmnFlowShape, string>>;
  readonly lines: Readonly<Record<BpmnLineStyle, string>>;
}

/** English defaults of {@link OgeBpmnFlowchartLegendLabels}. */
export const OGE_FLOWCHART_LEGEND_LABELS: OgeBpmnFlowchartLegendLabels = {
  title: 'Legend',
  start: 'Start',
  end: 'End',
  shapes: {
    terminator: 'Start / end',
    process: 'Process',
    decision: 'Decision',
    data: 'Data input',
    document: 'Document / output',
    manual: 'Manual operation',
    junction: 'Merge / split',
    note: 'Note',
  },
  lines: {
    solid: 'Flow / yes',
    dashed: 'No / loop back',
    dotted: 'Reference',
  },
};

/** Height of the legend band in diagram units. */
export const LEGEND_BAND_HEIGHT = 34;

/** Geometry of one legend row: glyph box and text anchor, in band-local units. */
export interface BpmnLegendItemLayout {
  readonly entry: BpmnLegendEntry;
  readonly label: string;
  readonly glyph: Rect;
  readonly textX: number;
}

const LEGEND_CHAR_WIDTH = 11 * 0.58;

/** Lays the legend rows out left to right (band-local coordinates, y = 0 at the band top). */
export function bpmnLegendLayout(
  entries: readonly BpmnLegendEntry[],
  labels: OgeBpmnFlowchartLegendLabels = OGE_FLOWCHART_LEGEND_LABELS,
): { readonly items: readonly BpmnLegendItemLayout[]; readonly width: number } {
  const items: BpmnLegendItemLayout[] = [];
  let x = 8;
  for (const entry of entries) {
    const label =
      entry.kind === 'shape'
        ? labels.shapes[entry.value as BpmnFlowShape]
        : labels.lines[entry.value as BpmnLineStyle];
    const glyphWidth =
      entry.kind === 'line' ? 34 : entry.value === 'junction' ? 8 : 40;
    const glyphHeight =
      entry.kind === 'line' ? 0 : entry.value === 'junction' ? 8 : 18;
    const glyph = {
      x,
      y: (LEGEND_BAND_HEIGHT - glyphHeight) / 2,
      width: glyphWidth,
      height: glyphHeight,
    };
    items.push({ entry, label, glyph, textX: x + glyphWidth + 6 });
    x += glyphWidth + 6 + label.length * LEGEND_CHAR_WIDTH + 18;
  }
  return { items, width: x };
}

/** True when the diagram's legend is switched on. */
export function isLegendVisible(model: BpmnDiagram): boolean {
  return model.flowchart?.legend?.visible === true;
}

/** Default size of a node, honouring its flowchart shape. */
export function bpmnNodeSize(
  type: BpmnNodeType,
  shape?: BpmnFlowShape,
): { width: number; height: number } {
  return shape !== undefined ? FLOW_SHAPE_SIZES[shape] : DEFAULT_SIZES[type];
}

/**
 * Minimum resize size of a node, honouring its flowchart shape; undefined =
 * not resizable (BPMN events/gateways, flowchart junctions).
 */
export function bpmnNodeMinSize(
  type: BpmnNodeType,
  shape?: BpmnFlowShape,
): { width: number; height: number } | undefined {
  return shape !== undefined ? FLOW_SHAPE_MIN_SIZES[shape] : MIN_SIZES[type];
}
