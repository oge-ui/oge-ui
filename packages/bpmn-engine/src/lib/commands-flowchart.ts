import type {
  BpmnDiagram,
  BpmnEdge,
  BpmnEdgeDi,
  BpmnFlowchartMeta,
  BpmnFlowNode,
  BpmnFlowShape,
  BpmnLegendPosition,
  BpmnLineStyle,
  BpmnNode,
  BpmnNodeType,
  BpmnPhase,
  BpmnPhaseSet,
  BpmnShapeDi,
} from './bpmn-model';
import {
  DEFAULT_SIZES,
  POOL_HEADER_WIDTH,
  VALID_EVENT_DEFINITIONS,
  isBpmnActivityType,
  isBpmnEventType,
  takenIds,
} from './bpmn-model';
import type { BpmnCommand } from './command-stack';
import { routeOrthogonal } from './edge-routing';
import {
  FLOW_SHAPE_ALLOWED_TYPES,
  FLOW_SHAPE_SIZES,
  FLOW_SHAPE_TYPES,
  PHASE_DEFAULT_WIDTH,
  PHASE_HEADER_HEIGHT,
  PHASE_MIN_WIDTH,
  flowDockRect,
  phaseSetWidth,
} from './flowchart';

/** The flowchart palette entries: a shape (terminators split into start / end), plus `'phase'`. */
export type BpmnFlowPaletteItem =
  | 'flow:start'
  | 'flow:end'
  | 'flow:process'
  | 'flow:decision'
  | 'flow:data'
  | 'flow:document'
  | 'flow:manual'
  | 'flow:junction'
  | 'flow:note';

/** The node type and shape a flowchart palette entry places. */
export function flowPaletteTarget(item: BpmnFlowPaletteItem): {
  readonly type: BpmnNodeType;
  readonly shape: BpmnFlowShape;
} {
  switch (item) {
    case 'flow:start':
      return { type: 'startEvent', shape: 'terminator' };
    case 'flow:end':
      return { type: 'endEvent', shape: 'terminator' };
    default: {
      const shape = item.slice('flow:'.length) as BpmnFlowShape;
      return { type: FLOW_SHAPE_TYPES[shape], shape };
    }
  }
}

/** True for a `flow:*` palette entry. */
export function isFlowPaletteItem(item: string): item is BpmnFlowPaletteItem {
  return item.startsWith('flow:');
}

function meta(model: BpmnDiagram): BpmnFlowchartMeta {
  return model.flowchart ?? { phaseSets: [] };
}

function withMeta(model: BpmnDiagram, next: BpmnFlowchartMeta): BpmnDiagram {
  return { ...model, flowchart: next };
}

function rerouteEdgesOf(
  model: BpmnDiagram,
  nodeIds: ReadonlySet<string>,
): Record<string, BpmnEdgeDi> {
  const edgeDi = { ...model.edgeDi } as Record<string, BpmnEdgeDi>;
  for (const [id, edge] of Object.entries(model.edges)) {
    if (!nodeIds.has(edge.sourceRef) && !nodeIds.has(edge.targetRef)) {
      continue;
    }
    const previous = model.edgeDi[id];
    const source = model.shapeDi[edge.sourceRef];
    const target = model.shapeDi[edge.targetRef];
    if (!source || !target || previous?.manual === true) {
      continue;
    }
    edgeDi[id] = {
      ...previous,
      waypoints: routeOrthogonal(
        flowDockRect(model.nodes[edge.sourceRef]?.shape, source.bounds),
        flowDockRect(model.nodes[edge.targetRef]?.shape, target.bounds),
      ),
    };
  }
  return edgeDi;
}

function resized(
  di: BpmnShapeDi,
  size: { width: number; height: number },
): BpmnShapeDi {
  const cx = di.bounds.x + di.bounds.width / 2;
  const cy = di.bounds.y + di.bounds.height / 2;
  const { labelBounds: _drop, ...rest } = di;
  void _drop;
  return {
    ...rest,
    bounds: {
      x: cx - size.width / 2,
      y: cy - size.height / 2,
      width: size.width,
      height: size.height,
    },
  };
}

function hasIncoming(model: BpmnDiagram, id: string): boolean {
  return Object.values(model.edges).some(
    (e) => e.type === 'sequenceFlow' && e.targetRef === id,
  );
}

function hasOutgoing(model: BpmnDiagram, id: string): boolean {
  return Object.values(model.edges).some(
    (e) => e.type === 'sequenceFlow' && e.sourceRef === id,
  );
}

/** Why a shape cannot be applied to a node, or null when it can. */
export type BpmnFlowShapeDenial =
  | 'missing'
  | 'annotation-shape-only'
  | 'terminator-has-both-directions'
  | 'terminator-direction'
  | 'has-boundary-events'
  | 'container-or-boundary';

/** Terminator side requested by `setFlowShapeCommand` / `canSetFlowShape`. */
export interface BpmnFlowShapeOptions {
  readonly terminator?: 'start' | 'end';
}

/**
 * The semantic type a flow node gets for a shape: its own type when that can
 * carry the shape, else the shape's type. A terminator is an end event when
 * the node only receives flows (or already is an end event), else a start
 * event, unless `options.terminator` picks the side.
 */
function flowShapeTargetType(
  model: BpmnDiagram,
  node: BpmnFlowNode,
  shape: BpmnFlowShape | undefined,
  options?: BpmnFlowShapeOptions,
): BpmnNodeType {
  if (shape === 'terminator') {
    const wanted =
      options?.terminator ??
      (hasIncoming(model, node.id) && !hasOutgoing(model, node.id)
        ? 'end'
        : node.type === 'endEvent'
          ? 'end'
          : 'start');
    return wanted === 'end' ? 'endEvent' : 'startEvent';
  }
  if (
    shape !== undefined &&
    !FLOW_SHAPE_ALLOWED_TYPES[shape].includes(node.type)
  ) {
    return FLOW_SHAPE_TYPES[shape];
  }
  return node.type;
}

/**
 * Checks whether `setFlowShapeCommand(id, shape, options)` can apply: notes
 * only on text annotations (and annotations only take notes), terminators
 * only on nodes that do not both receive and emit sequence flows (a start
 * terminator never on a node with incoming flows, an end terminator never on
 * one with outgoing flows), never on sub-process containers, boundary events
 * or data/group artifacts, and never a morph that would leave an activity's
 * attached boundary events on a gateway or event.
 */
export function canSetFlowShape(
  model: BpmnDiagram,
  id: string,
  shape: BpmnFlowShape | undefined,
  options?: BpmnFlowShapeOptions,
): BpmnFlowShapeDenial | null {
  const node = model.nodes[id];
  if (node === undefined) {
    return 'missing';
  }
  if (node.type === 'textAnnotation' || shape === 'note') {
    return node.type === 'textAnnotation' &&
      (shape === 'note' || shape === undefined)
      ? null
      : 'annotation-shape-only';
  }
  if (shape === undefined) {
    return null;
  }
  if (
    node.type === 'subProcess' ||
    node.type === 'eventSubProcess' ||
    node.type === 'transaction' ||
    node.type === 'boundaryEvent' ||
    node.type === 'dataObject' ||
    node.type === 'dataStore' ||
    node.type === 'group'
  ) {
    return 'container-or-boundary';
  }
  if (
    shape === 'terminator' &&
    hasIncoming(model, id) &&
    hasOutgoing(model, id)
  ) {
    return 'terminator-has-both-directions';
  }
  const type = flowShapeTargetType(model, node, shape, options);
  if (
    (type === 'startEvent' && hasIncoming(model, id)) ||
    (type === 'endEvent' && hasOutgoing(model, id))
  ) {
    return 'terminator-direction';
  }
  if (
    type !== node.type &&
    !isBpmnActivityType(type) &&
    Object.values(model.nodes).some(
      (n) => n.type === 'boundaryEvent' && n.attachedToRef === id,
    )
  ) {
    return 'has-boundary-events';
  }
  return null;
}

/**
 * The node morphed to `type` for a new shape: every field is kept except the
 * old shape and those the new type cannot carry (event definition, called
 * element, activity markers, default flow, boundary and container flags).
 */
function morphForShape(
  node: BpmnFlowNode,
  type: BpmnFlowNode['type'],
): BpmnFlowNode {
  const {
    shape: _shape,
    eventDefinition,
    eventDetails,
    calledElement,
    markers,
    defaultFlowId,
    attachedToRef: _attached,
    cancelActivity: _cancel,
    collapsed: _collapsed,
    ...rest
  } = node;
  void _shape;
  void _attached;
  void _cancel;
  void _collapsed;
  const keepsEvent =
    eventDefinition !== undefined &&
    isBpmnEventType(type) &&
    VALID_EVENT_DEFINITIONS[type].includes(eventDefinition);
  const keepsDefault =
    defaultFlowId !== undefined &&
    (isBpmnActivityType(type) || type === 'exclusiveGateway');
  return {
    ...rest,
    type,
    ...(keepsEvent ? { eventDefinition } : {}),
    ...(keepsEvent && eventDetails !== undefined ? { eventDetails } : {}),
    ...(calledElement !== undefined && type === 'callActivity'
      ? { calledElement }
      : {}),
    ...(markers !== undefined && isBpmnActivityType(type) ? { markers } : {}),
    ...(keepsDefault ? { defaultFlowId } : {}),
  };
}

/**
 * Creates a command that gives a node a flowchart shape (or, with
 * `undefined`, back the standard BPMN rendering). When the node's semantic
 * type cannot carry the shape it is morphed to the shape's type — a task
 * becomes an exclusive gateway for a decision, a terminator becomes a start
 * or end event depending on its connections (or `terminator` option). The
 * shape keeps the node's center and takes the shape's default size when the
 * node had no shape before; connected edges are re-routed.
 */
export function setFlowShapeCommand(
  id: string,
  shape: BpmnFlowShape | undefined,
  options?: BpmnFlowShapeOptions,
): BpmnCommand {
  return {
    label: 'Change shape',
    apply(model: BpmnDiagram): BpmnDiagram {
      if (canSetFlowShape(model, id, shape, options) !== null) {
        return model;
      }
      const node = model.nodes[id] as BpmnNode;
      const di = model.shapeDi[id];
      if (node.type === 'textAnnotation') {
        if (node.shape === shape) {
          return model;
        }
        const { shape: _old, ...rest } = node;
        void _old;
        return {
          ...model,
          nodes: {
            ...model.nodes,
            [id]: shape === 'note' ? { ...rest, shape: 'note' } : rest,
          },
        };
      }
      const flowNode = node as BpmnFlowNode;
      const type = flowShapeTargetType(model, flowNode, shape, options);
      if (type === flowNode.type && flowNode.shape === shape) {
        return model;
      }
      const morphed = type !== flowNode.type;
      const base: BpmnFlowNode = morphed
        ? morphForShape(flowNode, type as BpmnFlowNode['type'])
        : (() => {
            const { shape: _s, ...rest } = flowNode;
            void _s;
            return rest;
          })();
      const updated: BpmnFlowNode =
        shape !== undefined
          ? { ...base, shape: shape as Exclude<BpmnFlowShape, 'note'> }
          : base;
      let shapeDi = model.shapeDi;
      if (di !== undefined) {
        const size =
          shape !== undefined
            ? flowNode.shape === undefined || morphed || shape === 'junction'
              ? FLOW_SHAPE_SIZES[shape]
              : undefined
            : DEFAULT_SIZES[type];
        if (size !== undefined) {
          shapeDi = { ...model.shapeDi, [id]: resized(di, size) };
        }
      }
      const next: BpmnDiagram = {
        ...model,
        nodes: { ...model.nodes, [id]: updated },
        shapeDi,
      };
      return { ...next, edgeDi: rerouteEdgesOf(next, new Set([id])) };
    },
  };
}

/** Line style / label position patch of `setEdgeStyleCommand`; null clears a field. */
export interface BpmnEdgeStylePatch {
  readonly lineStyle?: BpmnLineStyle | null;
  readonly labelPosition?: number | null;
}

/**
 * Creates a command that sets the flowchart line style and/or label position
 * of sequence flows and associations (other edge kinds are skipped). A
 * `'solid'` style is stored as no style; positions are clamped to 0 … 1.
 */
export function setEdgeStyleCommand(
  ids: readonly string[],
  patch: BpmnEdgeStylePatch,
): BpmnCommand {
  return {
    label: 'Change line style',
    apply(model: BpmnDiagram): BpmnDiagram {
      let edges: Record<string, BpmnEdge> | undefined;
      let edgeDi: Record<string, BpmnEdgeDi> | undefined;
      for (const id of ids) {
        const edge = model.edges[id];
        if (
          !edge ||
          (edge.type !== 'sequenceFlow' && edge.type !== 'association')
        ) {
          continue;
        }
        const { lineStyle, labelPosition, ...rest } = edge;
        const nextStyle =
          patch.lineStyle === undefined
            ? lineStyle
            : patch.lineStyle === null || patch.lineStyle === 'solid'
              ? undefined
              : patch.lineStyle;
        const nextPosition =
          patch.labelPosition === undefined
            ? labelPosition
            : patch.labelPosition === null ||
                !Number.isFinite(patch.labelPosition)
              ? undefined
              : Math.min(1, Math.max(0, patch.labelPosition));
        if (nextStyle === lineStyle && nextPosition === labelPosition) {
          continue;
        }
        edges = edges ?? { ...model.edges };
        // A stored label box (bpmn-js writes one for every named flow, a
        // label drag sets one) overrides labelPosition, so a new position
        // drops it; the label then sits at the requested point.
        if (
          patch.labelPosition !== undefined &&
          nextPosition !== labelPosition &&
          (edgeDi ?? model.edgeDi)[id]?.labelBounds !== undefined
        ) {
          edgeDi = edgeDi ?? { ...model.edgeDi };
          const { labelBounds: _dropped, ...diRest } = edgeDi[id];
          void _dropped;
          edgeDi[id] = diRest;
        }
        edges[id] = {
          ...rest,
          ...(nextStyle !== undefined ? { lineStyle: nextStyle } : {}),
          ...(nextPosition !== undefined
            ? { labelPosition: nextPosition }
            : {}),
        } as BpmnEdge;
      }
      return edges === undefined
        ? model
        : { ...model, edges, ...(edgeDi !== undefined ? { edgeDi } : {}) };
    },
  };
}

function allPhaseIds(model: BpmnDiagram): Set<string> {
  const ids = new Set<string>(takenIds(model));
  for (const set of meta(model).phaseSets) {
    for (const phase of set.phases) {
      ids.add(phase.id);
    }
  }
  return ids;
}

/** Generates a fresh phase id (`Phase_1`, `Phase_2`, …) unique in the diagram. */
export function generatePhaseId(model: BpmnDiagram): string {
  const taken = allPhaseIds(model);
  let i = 1;
  while (taken.has(`Phase_${i}`)) {
    i++;
  }
  return `Phase_${i}`;
}

/** The phase set and index holding a phase id. */
export function findPhase(
  model: BpmnDiagram,
  phaseId: string,
): { readonly set: BpmnPhaseSet; readonly index: number } | null {
  for (const set of meta(model).phaseSets) {
    const index = set.phases.findIndex((p) => p.id === phaseId);
    if (index >= 0) {
      return { set, index };
    }
  }
  return null;
}

function replaceSet(model: BpmnDiagram, set: BpmnPhaseSet): BpmnDiagram {
  const current = meta(model);
  const exists = current.phaseSets.some((s) => s.poolId === set.poolId);
  const phaseSets = exists
    ? current.phaseSets.map((s) => (s.poolId === set.poolId ? set : s))
    : [...current.phaseSets, set];
  return growPoolToPhases(withMeta(model, { ...current, phaseSets }), set);
}

function growPoolToPhases(model: BpmnDiagram, set: BpmnPhaseSet): BpmnDiagram {
  const di = model.shapeDi[set.poolId];
  if (di === undefined) {
    return model;
  }
  const needed = phaseSetWidth(set);
  if (needed <= di.bounds.width) {
    return model;
  }
  const growBy = needed - di.bounds.width;
  const shapeDi = { ...model.shapeDi };
  shapeDi[set.poolId] = { ...di, bounds: { ...di.bounds, width: needed } };
  const pool = model.pools[set.poolId];
  for (const lane of pool?.lanes ?? []) {
    const laneDi = shapeDi[lane.id];
    if (laneDi !== undefined) {
      shapeDi[lane.id] = {
        ...laneDi,
        bounds: { ...laneDi.bounds, width: laneDi.bounds.width + growBy },
      };
    }
  }
  return { ...model, shapeDi };
}

/** Options of `addPhaseCommand`. */
export interface BpmnAddPhaseOptions {
  readonly id?: string;
  readonly name?: string;
  readonly width?: number;
  /** Insert right of this phase; default: append at the right end. */
  readonly afterId?: string;
}

/**
 * Creates a command that adds a phase column to a pool. The first column of
 * a pool creates its phase set (default header height). A new column takes
 * the pool's still-uncovered width when that is wide enough, otherwise the
 * default width — and the pool grows when the columns no longer fit.
 */
export function addPhaseCommand(
  poolId: string,
  options: BpmnAddPhaseOptions = {},
): BpmnCommand {
  return {
    label: 'Add phase',
    apply(model: BpmnDiagram): BpmnDiagram {
      const poolDi = model.shapeDi[poolId];
      if (model.pools[poolId] === undefined || poolDi === undefined) {
        return model;
      }
      const id = options.id ?? generatePhaseId(model);
      if (allPhaseIds(model).has(id)) {
        return model;
      }
      const set: BpmnPhaseSet = meta(model).phaseSets.find(
        (s) => s.poolId === poolId,
      ) ?? { poolId, headerHeight: PHASE_HEADER_HEIGHT, phases: [] };
      const used = set.phases.reduce((sum, p) => sum + p.width, 0);
      const free = poolDi.bounds.width - POOL_HEADER_WIDTH - used;
      const width = Math.max(
        PHASE_MIN_WIDTH,
        options.width ??
          (free >= PHASE_MIN_WIDTH * 2 ? free : PHASE_DEFAULT_WIDTH),
      );
      const phase: BpmnPhase = { id, name: options.name ?? '', width };
      const at =
        options.afterId === undefined
          ? set.phases.length
          : set.phases.findIndex((p) => p.id === options.afterId) + 1 ||
            set.phases.length;
      const phases = [...set.phases];
      phases.splice(at, 0, phase);
      return replaceSet(model, { ...set, phases });
    },
  };
}

/** Creates a command that renames a phase column. */
export function renamePhaseCommand(phaseId: string, name: string): BpmnCommand {
  return {
    label: 'Rename phase',
    apply(model: BpmnDiagram): BpmnDiagram {
      const found = findPhase(model, phaseId);
      if (found === null || found.set.phases[found.index].name === name) {
        return model;
      }
      const phases = found.set.phases.map((p, i) =>
        i === found.index ? { ...p, name } : p,
      );
      return replaceSet(model, { ...found.set, phases });
    },
  };
}

/** Creates a command that sets a phase column's width (clamped to `PHASE_MIN_WIDTH`). */
export function resizePhaseCommand(
  phaseId: string,
  width: number,
): BpmnCommand {
  return {
    label: 'Resize phase',
    apply(model: BpmnDiagram): BpmnDiagram {
      const found = findPhase(model, phaseId);
      if (found === null || !Number.isFinite(width)) {
        return model;
      }
      const next = Math.max(PHASE_MIN_WIDTH, Math.round(width));
      if (found.set.phases[found.index].width === next) {
        return model;
      }
      const phases = found.set.phases.map((p, i) =>
        i === found.index ? { ...p, width: next } : p,
      );
      return replaceSet(model, { ...found.set, phases });
    },
  };
}

/** Creates a command that moves a phase column to another index of its pool. */
export function movePhaseCommand(
  phaseId: string,
  toIndex: number,
): BpmnCommand {
  return {
    label: 'Move phase',
    apply(model: BpmnDiagram): BpmnDiagram {
      const found = findPhase(model, phaseId);
      if (found === null) {
        return model;
      }
      const target = Math.max(
        0,
        Math.min(found.set.phases.length - 1, Math.round(toIndex)),
      );
      if (target === found.index) {
        return model;
      }
      const phases = [...found.set.phases];
      const [moved] = phases.splice(found.index, 1);
      phases.splice(target, 0, moved);
      return replaceSet(model, { ...found.set, phases });
    },
  };
}

/** Creates a command that removes phase columns (an emptied phase set is dropped). */
export function removePhasesCommand(phaseIds: readonly string[]): BpmnCommand {
  return {
    label: 'Delete phase',
    apply(model: BpmnDiagram): BpmnDiagram {
      return removePhases(model, new Set(phaseIds));
    },
  };
}

function removePhases(
  model: BpmnDiagram,
  doomed: ReadonlySet<string>,
): BpmnDiagram {
  const current = model.flowchart;
  if (current === undefined || doomed.size === 0) {
    return model;
  }
  let changed = false;
  const phaseSets: BpmnPhaseSet[] = [];
  for (const set of current.phaseSets) {
    const phases = set.phases.filter((p) => !doomed.has(p.id));
    if (phases.length !== set.phases.length) {
      changed = true;
    }
    if (phases.length > 0) {
      phaseSets.push(
        phases.length === set.phases.length ? set : { ...set, phases },
      );
    }
  }
  return changed ? withMeta(model, { ...current, phaseSets }) : model;
}

/**
 * Drops phase sets of pools that no longer exist and phases listed in
 * `doomedIds` — run after every delete so the flowchart data never dangles.
 */
export function pruneFlowchart(
  model: BpmnDiagram,
  doomedIds: readonly string[] = [],
): BpmnDiagram {
  const current = model.flowchart;
  if (current === undefined) {
    return model;
  }
  const kept = current.phaseSets.filter(
    (s) => model.pools[s.poolId] !== undefined,
  );
  const next =
    kept.length === current.phaseSets.length
      ? model
      : withMeta(model, { ...current, phaseSets: kept });
  return removePhases(next, new Set(doomedIds));
}

/** Creates a command that switches the flowchart legend on/off or moves it. */
export function setLegendCommand(patch: {
  readonly visible?: boolean;
  readonly position?: BpmnLegendPosition;
}): BpmnCommand {
  return {
    label: 'Change legend',
    apply(model: BpmnDiagram): BpmnDiagram {
      const current = meta(model);
      const legend = {
        visible: patch.visible ?? current.legend?.visible ?? false,
        position: patch.position ?? current.legend?.position ?? 'top',
      };
      if (
        current.legend?.visible === legend.visible &&
        current.legend?.position === legend.position
      ) {
        return model;
      }
      return withMeta(model, { ...current, legend });
    },
  };
}

/** Creates a command that records which editor profile the diagram is authored with. */
export function setFlowchartProfileCommand(
  profile: 'bpmn' | 'flowchart',
): BpmnCommand {
  return {
    label: 'Change profile',
    apply(model: BpmnDiagram): BpmnDiagram {
      const current = meta(model);
      if (current.profile === profile) {
        return model;
      }
      return withMeta(model, { ...current, profile });
    },
  };
}
