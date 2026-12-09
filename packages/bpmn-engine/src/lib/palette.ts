import { flowPaletteTarget, isFlowPaletteItem } from './commands-flowchart';
import type { BpmnPaletteItemType, OgeBpmnResolvedMessages } from './config';
import { flowShapePath } from './flowchart';

/**
 * All placeable items, in palette order — the editor's `paletteItems`
 * default in both render layers. Event sub-processes and transactions are
 * reached by morphing a sub-process (panel type select); `'pool'` creates a
 * collaboration participant.
 */
export const OGE_DEFAULT_BPMN_PALETTE_ITEMS: readonly BpmnPaletteItemType[] = [
  'startEvent',
  'endEvent',
  'intermediateThrowEvent',
  'intermediateCatchEvent',
  'boundaryEvent',
  'task',
  'userTask',
  'serviceTask',
  'scriptTask',
  'callActivity',
  'subProcess',
  'exclusiveGateway',
  'parallelGateway',
  'dataObject',
  'dataStore',
  'group',
  'pool',
  'textAnnotation',
];

/**
 * The palette toolbar's roving-tabindex keys (APG toolbar, vertical):
 * ArrowDown/ArrowUp wrap, Home/End jump to the ends. Returns the index to
 * focus next, or `null` when the key is not a navigation key (or the palette
 * is empty) and must not be consumed.
 */
export function bpmnPaletteNavIndex(
  key: string,
  index: number,
  count: number,
): number | null {
  if (count === 0) {
    return null;
  }
  switch (key) {
    case 'ArrowDown':
      return (index + 1) % count;
    case 'ArrowUp':
      return (index - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}

/**
 * The flowchart profile's palette, in order: start/end terminators, the
 * algorithm shapes, a note, then pools (swimlanes) and phase columns.
 */
export const OGE_FLOWCHART_PALETTE_ITEMS: readonly BpmnPaletteItemType[] = [
  'flow:start',
  'flow:end',
  'flow:process',
  'flow:decision',
  'flow:data',
  'flow:document',
  'flow:manual',
  'flow:junction',
  'flow:note',
  'pool',
  'phase',
];

/** Every palette entry's label (standard labels plus the flowchart block). */
export function bpmnPaletteLabels(
  messages: OgeBpmnResolvedMessages,
): Readonly<Record<BpmnPaletteItemType, string>> {
  return { ...messages.paletteLabels, ...messages.flowchart.palette };
}

/** The palette icon of a flowchart entry, drawn in a 24×24 box. */
export interface BpmnFlowPaletteGlyph {
  /** Outline path (shape-local); draw it inside `transform`. */
  readonly path: string;
  /** SVG transform that centers the path in the 24×24 box. */
  readonly transform: string;
  readonly filled: boolean;
}

/** The 24×24 palette icon of a `flow:*` or `'phase'` entry, or null for BPMN entries. */
export function bpmnFlowPaletteGlyph(
  item: BpmnPaletteItemType,
): BpmnFlowPaletteGlyph | null {
  if (item === 'phase') {
    return {
      path: 'M3,4 H21 V20 H3 Z M3,9 H21 M12,4 V20',
      transform: '',
      filled: false,
    };
  }
  if (!isFlowPaletteItem(item)) {
    return null;
  }
  const { shape } = flowPaletteTarget(item);
  const w = shape === 'junction' ? 10 : 20;
  const h = shape === 'junction' ? 10 : shape === 'decision' ? 16 : 13;
  return {
    path: flowShapePath(shape, w, h),
    transform: `translate(${(24 - w) / 2} ${(24 - h) / 2})`,
    filled: shape === 'junction',
  };
}
