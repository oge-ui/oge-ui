import type { BpmnDiagram, BpmnFlowShape, BpmnLineStyle } from './bpmn-model';
import type { OgeBpmnFlowchartMessages } from './config';
import { canSetFlowShape, findPhase } from './commands-flowchart';
import {
  BPMN_FLOW_SHAPES,
  LEGEND_BAND_HEIGHT,
  edgeLabelPosition,
  edgeLineStyle,
  flowShapeOf,
  bpmnLegendEntries,
  bpmnLegendLayout,
  flowShapePath,
  isLegendVisible,
  lineStyleDashArray,
  phaseColumnRects,
} from './flowchart';
import { boundsOfRects } from './geometry';
import { wrapBpmnLabel } from './label-wrap';

/** One rendered line of a phase header label (y relative to the header top). */
export interface BpmnPhaseLabelLine {
  readonly text: string;
  readonly y: number;
}

/** One phase column as the render layers draw it (diagram coordinates). */
export interface BpmnPhaseView {
  readonly id: string;
  readonly poolId: string;
  readonly index: number;
  readonly name: string;
  /** Header band rect. */
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  /** Column body (all lanes) — top and height. */
  readonly bodyY: number;
  readonly bodyHeight: number;
  /** Draw a dashed separator at `x` (every column but the first). */
  readonly separator: boolean;
  readonly lines: readonly BpmnPhaseLabelLine[];
  readonly selected: boolean;
  /** Inline rename editor is open on this header. */
  readonly editing: boolean;
  readonly ariaLabel: string;
  readonly resizeLabel: string;
  /** Insertion marker of a header drag lands left of this column. */
  readonly dropBefore: boolean;
  /** Insertion marker of a header drag lands right of this (last) column. */
  readonly dropAfter: boolean;
}

/** One legend row as the render layers draw it (legend-local coordinates). */
export interface BpmnLegendItemView {
  readonly key: string;
  readonly kind: 'shape' | 'line';
  readonly label: string;
  readonly glyphX: number;
  readonly glyphY: number;
  readonly glyphWidth: number;
  readonly glyphHeight: number;
  /** Shape outline (shape-local) for shape rows, or null. */
  readonly path: string | null;
  /** Dash array of line rows (null = solid). */
  readonly dashArray: string | null;
  /** Junction dots are filled. */
  readonly filled: boolean;
  readonly textX: number;
  readonly textY: number;
}

/** The legend band (diagram coordinates of the band's top-left corner). */
export interface BpmnLegendView {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly title: string;
  readonly items: readonly BpmnLegendItemView[];
}

/** Transient state of the phase gestures fed into {@link buildPhaseViews}. */
export interface BpmnPhaseUiState {
  readonly selectedPhase: string | null;
  readonly editingPhase: string | null;
  /** Live width while a resize grip is dragged. */
  readonly resize: { readonly id: string; readonly width: number } | null;
  /** Live insertion index while a header is dragged. */
  readonly drop: { readonly id: string; readonly index: number } | null;
}

function format(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    values[key] !== undefined ? values[key] : match,
  );
}

/** Builds the phase column views of every pool, applying a live resize preview. */
export function buildPhaseViews(
  model: BpmnDiagram,
  ui: BpmnPhaseUiState,
  messages: OgeBpmnFlowchartMessages,
): readonly BpmnPhaseView[] {
  const sets = model.flowchart?.phaseSets ?? [];
  if (sets.length === 0) {
    return [];
  }
  const preview =
    ui.resize === null
      ? model
      : {
          ...model,
          flowchart: {
            ...model.flowchart,
            phaseSets: sets.map((set) => ({
              ...set,
              phases: set.phases.map((p) =>
                p.id === ui.resize?.id ? { ...p, width: ui.resize.width } : p,
              ),
            })),
          },
        };
  const views: BpmnPhaseView[] = [];
  for (const set of sets) {
    const columns = phaseColumnRects(preview, set.poolId);
    const dropSet =
      ui.drop !== null && set.phases.some((p) => p.id === ui.drop?.id)
        ? ui.drop
        : null;
    for (const column of columns) {
      const h = column.header;
      const wrapped = wrapBpmnLabel(
        column.phase.name,
        h.width - 12,
        Math.max(1, Math.floor(h.height / 14)),
      );
      const name = column.phase.name;
      views.push({
        id: column.phase.id,
        poolId: set.poolId,
        index: column.index,
        name,
        x: h.x,
        y: h.y,
        width: h.width,
        height: h.height,
        bodyY: column.body.y,
        bodyHeight: column.body.height,
        separator: column.index > 0,
        lines: wrapped.map((text, i) => ({
          text,
          y: h.height / 2 - (wrapped.length - 1) * 7 + i * 14 + 4,
        })),
        selected: ui.selectedPhase === column.phase.id,
        editing: ui.editingPhase === column.phase.id,
        ariaLabel: format(messages.phaseHeaderLabel, {
          index: String(column.index + 1),
          name: name === '' ? messages.phase : name,
        }),
        resizeLabel: format(messages.phaseResizeLabel, {
          name: name === '' ? String(column.index + 1) : name,
        }),
        dropBefore: dropSet !== null && dropSet.index === column.index,
        dropAfter:
          dropSet !== null &&
          column.index === columns.length - 1 &&
          dropSet.index === columns.length,
      });
    }
  }
  return views;
}

/**
 * Builds the legend band view when the diagram's legend is visible: placed
 * above (or below) the content bounds, phase headers included.
 */
export function buildLegendView(
  model: BpmnDiagram,
  messages: OgeBpmnFlowchartMessages,
): BpmnLegendView | null {
  if (!isLegendVisible(model)) {
    return null;
  }
  const entries = bpmnLegendEntries(model);
  if (entries.length === 0) {
    return null;
  }
  const rects = Object.values(model.shapeDi).map((di) => di.bounds);
  for (const poolId of Object.keys(model.pools)) {
    for (const column of phaseColumnRects(model, poolId)) {
      rects.push(column.header);
    }
  }
  const content = boundsOfRects(rects) ?? { x: 0, y: 0, width: 0, height: 0 };
  const layout = bpmnLegendLayout(entries, messages.legend);
  const bottom = model.flowchart?.legend?.position === 'bottom';
  return {
    x: content.x,
    y: bottom
      ? content.y + content.height + 12
      : content.y - 12 - LEGEND_BAND_HEIGHT,
    width: layout.width,
    height: LEGEND_BAND_HEIGHT,
    title: messages.legend.title,
    items: layout.items.map((item) => {
      const shape =
        item.entry.kind === 'shape'
          ? (item.entry.value as BpmnFlowShape)
          : null;
      return {
        key: `${item.entry.kind}:${item.entry.value}`,
        kind: item.entry.kind,
        label: item.label,
        glyphX: item.glyph.x,
        glyphY: item.glyph.y,
        glyphWidth: item.glyph.width,
        glyphHeight: item.glyph.height,
        path:
          shape !== null
            ? flowShapePath(shape, item.glyph.width, item.glyph.height)
            : null,
        dashArray:
          item.entry.kind === 'line'
            ? (lineStyleDashArray(item.entry.value as BpmnLineStyle) ?? null)
            : null,
        filled: shape === 'junction',
        textX: item.textX,
        textY: LEGEND_BAND_HEIGHT / 2 + 4,
      };
    }),
  };
}

/** One option of the flowchart shape select. */
export interface BpmnFlowShapeOption {
  /** `''` returns to the standard BPMN look. */
  readonly value: BpmnFlowShape | '';
  readonly label: string;
  readonly disabled: boolean;
}

/** The flowchart part of the properties panel for the current selection. */
export interface BpmnFlowchartPropertiesView {
  /** Shape select of a single selected node or annotation. */
  readonly shape: {
    readonly id: string;
    readonly current: BpmnFlowShape | '';
    readonly options: readonly BpmnFlowShapeOption[];
    /** Start / end select of a terminator, or null for other shapes. */
    readonly terminator: 'start' | 'end' | null;
  } | null;
  /** Line style + label position of the selected sequence flows / associations. */
  readonly edge: {
    readonly ids: readonly string[];
    readonly lineStyle: BpmnLineStyle;
    readonly labelPosition: number;
    readonly hasLabel: boolean;
  } | null;
  /** The selected phase column. */
  readonly phase: {
    readonly id: string;
    readonly name: string;
    readonly width: number;
    readonly index: number;
    readonly count: number;
  } | null;
  /** Legend switches (shown with nothing selected). */
  readonly legend: {
    readonly visible: boolean;
    readonly position: 'top' | 'bottom';
  } | null;
  readonly lineStyles: readonly {
    readonly value: BpmnLineStyle;
    readonly label: string;
  }[];
}

/**
 * Builds the flowchart properties section: null outside the flowchart
 * profile (or a diagram without flowchart data), so BPMN-only editors keep
 * their panel unchanged.
 */
export function buildFlowchartPropertiesView(
  model: BpmnDiagram,
  selection: readonly string[],
  selectedPhase: string | null,
  messages: OgeBpmnFlowchartMessages,
  enabled: boolean,
): BpmnFlowchartPropertiesView | null {
  if (!enabled) {
    return null;
  }
  const lines = messages.legend.lines;
  const lineStyles = (['solid', 'dashed', 'dotted'] as const).map((value) => ({
    value,
    label: lines[value],
  }));
  if (selectedPhase !== null) {
    const found = findPhase(model, selectedPhase);
    if (found !== null) {
      const phase = found.set.phases[found.index];
      return {
        shape: null,
        edge: null,
        legend: null,
        lineStyles,
        phase: {
          id: phase.id,
          name: phase.name,
          width: phase.width,
          index: found.index,
          count: found.set.phases.length,
        },
      };
    }
  }
  if (selection.length === 0) {
    return {
      shape: null,
      edge: null,
      phase: null,
      lineStyles,
      legend: {
        visible: model.flowchart?.legend?.visible ?? false,
        position: model.flowchart?.legend?.position ?? 'top',
      },
    };
  }
  const edges = selection
    .map((id) => model.edges[id])
    .filter(
      (e): e is NonNullable<typeof e> =>
        e !== undefined &&
        (e.type === 'sequenceFlow' || e.type === 'association'),
    );
  if (edges.length === selection.length) {
    const first = edges[0];
    return {
      shape: null,
      phase: null,
      legend: null,
      lineStyles,
      edge: {
        ids: edges.map((e) => e.id),
        lineStyle: edgeLineStyle(first) ?? 'solid',
        labelPosition: edgeLabelPosition(first) ?? 0.5,
        hasLabel:
          edges.length === 1 &&
          first.type === 'sequenceFlow' &&
          (first.name ?? '') !== '',
      },
    };
  }
  if (selection.length !== 1) {
    return null;
  }
  const id = selection[0];
  const node = model.nodes[id];
  if (node === undefined) {
    return null;
  }
  const names = messages.legend.shapes;
  const current = flowShapeOf(node) ?? '';
  const values: readonly (BpmnFlowShape | '')[] =
    node.type === 'textAnnotation'
      ? ['', 'note']
      : ['', ...BPMN_FLOW_SHAPES.filter((s) => s !== 'note')];
  const options = values.map((value) => ({
    value,
    label: value === '' ? messages.shapeNone : names[value],
    disabled:
      value !== current &&
      canSetFlowShape(model, id, value === '' ? undefined : value) !== null,
  }));
  if (
    options.every((o) => o.disabled || o.value === current) &&
    options.length <= 1
  ) {
    return null;
  }
  return {
    edge: null,
    phase: null,
    legend: null,
    lineStyles,
    shape: {
      id,
      current,
      options,
      terminator:
        current === 'terminator'
          ? node.type === 'endEvent'
            ? 'end'
            : 'start'
          : null,
    },
  };
}
