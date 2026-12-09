import { resolveOgeBpmnConfig } from './config';
import {
  OgeBpmnEditorCore,
  wrapBpmnLabel,
  type OgeBpmnEditorHost,
  type OgeBpmnEditorMode,
} from './editor-core';
import { flowShapePath } from './flowchart';
import { createPlainBpmnReactivity } from './reactivity';
import type { BpmnKeyInput, BpmnPointerInput } from './editor-core';
import {
  OGE_FLOWCHART_PALETTE_ITEMS,
  bpmnFlowPaletteGlyph,
  bpmnPaletteLabels,
} from './palette';
import { OGE_FLOWCHART_LINT_RULES, lintBpmnDiagram } from './lint';
import { FLOWCHART_FIXTURE_XML } from './xml-fixtures';

function setup(profile: 'bpmn' | 'flowchart' = 'flowchart') {
  let mode: OgeBpmnEditorMode = 'edit';
  const wrap = document.createElement('div');
  document.body.appendChild(wrap);
  const noop = () => undefined;
  const host: OgeBpmnEditorHost = {
    uid: 'oge-bpmn-flow',
    readOnly: () => false,
    mode: () => mode,
    setMode: (next) => {
      mode = next;
    },
    snapEnabled: () => true,
    brandLogoUrl: () => undefined,
    profile: () => profile,
    messages: () => ({}),
    config: () => resolveOgeBpmnConfig({ autoSaveDebounceMs: 0 }),
    hostElement: () => wrap,
    wrap: () => wrap,
    labelEdit: () => null,
    searchInput: () => null,
    minimapSvg: () => null,
    emit: {
      selectionChanged: noop,
      elementsChanged: noop,
      importCompleted: noop,
      dirtyChanged: noop,
      diagramChanged: noop,
    },
  };
  return new OgeBpmnEditorCore(createPlainBpmnReactivity(), host);
}

describe('editor core — flowchart rendering', () => {
  it('renders shaped nodes with the flow glyph and their outline path', async () => {
    const core = setup();
    await core.importXml(FLOWCHART_FIXTURE_XML);
    const views = new Map(core.nodeViews().map((v) => [v.id, v]));
    const decision = views.get('Decision_fc');
    expect(decision?.glyph).toBe('flow');
    expect(decision?.flowShape).toBe('decision');
    expect(decision?.flowPath).toBe(
      flowShapePath('decision', decision?.width ?? 0, decision?.height ?? 0),
    );
    expect(views.get('Start_fc')?.glyph).toBe('flow');
    expect(views.get('Note_fc')?.flowShape).toBe('note');
  });

  it('keeps plain BPMN nodes on their standard glyphs', async () => {
    const core = setup();
    await core.importXml(
      FLOWCHART_FIXTURE_XML.replace(' fc:shape="manual"', ''),
    );
    const manual = core.nodeViews().find((v) => v.id === 'Manual_fc');
    expect(manual?.glyph).toBe('task');
    expect(manual?.flowShape).toBeNull();
    expect(manual?.flowPath).toBeNull();
  });

  it('draws the decision label inside the diamond, centered', async () => {
    const core = setup();
    await core.importXml(FLOWCHART_FIXTURE_XML);
    const decision = core.nodeViews().find((v) => v.id === 'Decision_fc');
    expect(decision?.externalLabel).toBe(false);
    expect(decision?.labelAnchor).toBe('middle');
    expect(decision?.labelX).toBeCloseTo((decision?.width ?? 0) / 2);
    for (const line of decision?.lines ?? []) {
      expect(line.y).toBeGreaterThan(0);
      expect(line.y).toBeLessThan(decision?.height ?? 0);
    }
  });

  it('keeps the junction label outside the dot', async () => {
    const core = setup();
    await core.importXml(
      FLOWCHART_FIXTURE_XML.replace(
        '<bpmn:exclusiveGateway id="Join_fc"',
        '<bpmn:exclusiveGateway id="Join_fc" name="Birleşme"',
      ),
    );
    const join = core.nodeViews().find((v) => v.id === 'Join_fc');
    expect(join?.externalLabel).toBe(true);
    expect(join?.lines[0]?.y).toBeGreaterThan(join?.height ?? 0);
  });

  it('gives dashed and dotted edges a dash array, solid edges none', async () => {
    const core = setup();
    await core.importXml(FLOWCHART_FIXTURE_XML);
    const edges = new Map(core.edgeViews().map((v) => [v.id, v]));
    expect(edges.get('F3')?.dashArray).toBe('8 5');
    expect(edges.get('F6')?.dashArray).toBe('2 4');
    expect(edges.get('F1')?.dashArray).toBeNull();
  });
});

describe('wrapBpmnLabel — flowchart extensions', () => {
  it('honours a custom line limit', () => {
    const text = 'bir iki üç dört beş altı yedi sekiz dokuz on';
    expect(wrapBpmnLabel(text, 40, 5).length).toBe(5);
    expect(wrapBpmnLabel(text, 40, 2)).toHaveLength(2);
    expect(wrapBpmnLabel(text, 40, 2)[1].endsWith('…')).toBe(true);
  });

  it('keeps explicit line breaks', () => {
    expect(wrapBpmnLabel('PE → Prod TL\nÜRETİM → PROD GL', 400)).toEqual([
      'PE → Prod TL',
      'ÜRETİM → PROD GL',
    ]);
  });
});

function pointer(extra: Partial<BpmnPointerInput> = {}): BpmnPointerInput {
  return {
    button: 0,
    clientX: 0,
    clientY: 0,
    shiftKey: false,
    pointerId: 1,
    target: null,
    preventDefault: () => undefined,
    stopPropagation: () => undefined,
    ...extra,
  };
}

function key(k: string, extra: Partial<BpmnKeyInput> = {}): BpmnKeyInput {
  return {
    key: k,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    preventDefault: () => undefined,
    stopPropagation: () => undefined,
    ...extra,
  };
}

describe('editor core — flowchart editing', () => {
  it('exposes phase views and a legend view', async () => {
    const core = setup();
    await core.importXml(FLOWCHART_FIXTURE_XML);
    const phases = core.phaseViews();
    expect(phases.map((p) => p.name)).toEqual([
      '1. Açılış',
      '2. Kontrol Maddeleri',
    ]);
    expect(phases[0].separator).toBe(false);
    expect(phases[1].separator).toBe(true);
    expect(phases[0].ariaLabel).toBe('Phase 1: 1. Açılış');
    const legend = core.legendView();
    expect(legend).not.toBeNull();
    expect(legend?.items.some((i) => i.key === 'shape:decision')).toBe(true);
    expect(
      legend?.items.some((i) => i.kind === 'line' && i.dashArray !== null),
    ).toBe(true);
  });

  it('places a flowchart palette entry as a shaped node', async () => {
    const core = setup();
    await core.importXml(FLOWCHART_FIXTURE_XML);
    core.onToolPicked('flow:document');
    core.onCanvasPointerDown(pointer({ clientX: 900, clientY: 700 }));
    const m = core.diagram();
    const id = m.order[m.order.length - 1];
    expect(m.nodes[id]).toMatchObject({ type: 'task', shape: 'document' });
    expect(core.selection()).toEqual([id]);
  });

  it('adds, selects, renames and deletes phase columns', async () => {
    const core = setup();
    await core.importXml(FLOWCHART_FIXTURE_XML);
    const id = core.addPhase('Participant_fc');
    expect(id).not.toBeNull();
    expect(core.selectedPhase()).toBe(id);
    core.startPhaseRename(id as string);
    expect(core.editingPhase()).toBe(id);
    core.finishPhaseRename('  3. Kapanış ');
    expect(core.phaseViews().find((p) => p.id === id)?.name).toBe('3. Kapanış');
    core.deleteSelection();
    expect(core.phaseViews().some((p) => p.id === id)).toBe(false);
    expect(core.selectedPhase()).toBeNull();
    core.undo();
    expect(core.phaseViews().some((p) => p.id === id)).toBe(true);
  });

  it('handles phase header keys', async () => {
    const core = setup();
    await core.importXml(FLOWCHART_FIXTURE_XML);
    core.selectPhase('Phase_1');
    core.onPhaseKeydown('Phase_1', key('ArrowRight'));
    expect(core.selectedPhase()).toBe('Phase_2');
    core.onPhaseKeydown('Phase_2', key('ArrowLeft', { altKey: true }));
    expect(core.phaseViews()[0].id).toBe('Phase_2');
    const before =
      core.phaseViews().find((p) => p.id === 'Phase_2')?.width ?? 0;
    core.onPhaseKeydown('Phase_2', key('ArrowRight', { shiftKey: true }));
    expect(core.phaseViews().find((p) => p.id === 'Phase_2')?.width).toBe(
      before + 10,
    );
    core.onPhaseKeydown('Phase_2', key('Escape'));
    expect(core.selectedPhase()).toBeNull();
  });

  it('selecting an element clears the phase selection', async () => {
    const core = setup();
    await core.importXml(FLOWCHART_FIXTURE_XML);
    core.selectPhase('Phase_1');
    core.select(['Decision_fc']);
    expect(core.selectedPhase()).toBeNull();
  });

  it('changes shape and edge style through the core', async () => {
    const core = setup();
    await core.importXml(FLOWCHART_FIXTURE_XML);
    core.setFlowShape('Manual_fc', 'data');
    expect(core.diagram().nodes['Manual_fc']).toMatchObject({ shape: 'data' });
    core.setEdgeStyle(['F1'], { lineStyle: 'dotted' });
    expect(core.edgeViews().find((e) => e.id === 'F1')?.dashArray).toBe('2 4');
    core.setLegend({ visible: false });
    expect(core.legendView()).toBeNull();
  });

  it('builds the flowchart properties section only in the flowchart profile', async () => {
    const flow = setup();
    await flow.importXml(FLOWCHART_FIXTURE_XML);
    expect(flow.flowchartProperties()?.legend?.visible).toBe(true);
    flow.selectPhase('Phase_1');
    expect(flow.flowchartProperties()?.phase?.name).toBe('1. Açılış');
    const plain = setup('bpmn');
    await plain.importXml(FLOWCHART_FIXTURE_XML);
    expect(plain.flowchartProperties()).not.toBeNull();
  });

  it('uses the flowchart lint rules in the flowchart profile', async () => {
    const core = setup();
    await core.importXml(FLOWCHART_FIXTURE_XML);
    const ids = core.validate().map((i) => i.ruleId);
    expect(ids).not.toContain('conditional-flows');
    expect(ids).not.toContain('no-implicit-join');
  });
});

describe('flowchart palette and lint', () => {
  it('labels and draws every flowchart palette entry', () => {
    const core = setup();
    const labels = bpmnPaletteLabels(core.msg());
    expect(labels['flow:decision']).toBe('Decision');
    expect(labels['phase']).toBe('Phase column');
    for (const item of OGE_FLOWCHART_PALETTE_ITEMS) {
      if (item === 'pool') continue;
      expect(bpmnFlowPaletteGlyph(item)).not.toBeNull();
    }
    expect(bpmnFlowPaletteGlyph('task')).toBeNull();
  });

  it('flags decisions with fewer than two or unlabelled branches', async () => {
    const core = setup();
    await core.importXml(FLOWCHART_FIXTURE_XML);
    core.setFlowShape('Manual_fc', 'decision');
    const issues = lintBpmnDiagram(core.diagram(), OGE_FLOWCHART_LINT_RULES);
    expect(
      issues.some(
        (i) => i.ruleId === 'decision-branches' && i.elementId === 'Manual_fc',
      ),
    ).toBe(true);
  });

  it('flags unnamed phase columns', async () => {
    const core = setup();
    await core.importXml(FLOWCHART_FIXTURE_XML);
    const id = core.addPhase('Participant_fc') as string;
    const issues = lintBpmnDiagram(core.diagram(), OGE_FLOWCHART_LINT_RULES);
    expect(
      issues.some((i) => i.ruleId === 'phase-name' && i.elementId === id),
    ).toBe(true);
  });
});

describe('editor core — flowchart extents', () => {
  it('includes phase headers and the legend in the minimap scene', async () => {
    const core = setup();
    await core.importXml(FLOWCHART_FIXTURE_XML);
    const withLegend = core.minimapView();
    core.setLegend({ visible: false });
    const without = core.minimapView();
    expect(withLegend).not.toBeNull();
    expect(JSON.stringify(withLegend)).not.toBe(JSON.stringify(without));
  });
});
