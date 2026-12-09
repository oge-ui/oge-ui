import { resolveOgeBpmnConfig } from './config';
import {
  OgeBpmnEditorCore,
  wrapBpmnLabel,
  type OgeBpmnEditorHost,
  type OgeBpmnEditorMode,
} from './editor-core';
import { flowShapePath } from './flowchart';
import { createPlainBpmnReactivity } from './reactivity';
import { FLOWCHART_FIXTURE_XML } from './xml-fixtures';

function setup() {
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
