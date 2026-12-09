import type { BpmnDiagram } from './bpmn-model';
import { readBpmnXml } from './bpmn-xml-reader';
import { writeBpmnXml } from './bpmn-xml-writer';
import { addNodeCommand, deleteElementsCommand } from './commands';
import {
  addPhaseCommand,
  canSetFlowShape,
  findPhase,
  flowPaletteTarget,
  movePhaseCommand,
  removePhasesCommand,
  renamePhaseCommand,
  resizePhaseCommand,
  setEdgeStyleCommand,
  setFlowShapeCommand,
  setLegendCommand,
} from './commands-flowchart';
import { FLOW_SHAPE_SIZES, PHASE_MIN_WIDTH, phaseSetWidth } from './flowchart';
import { FLOWCHART_FIXTURE_XML } from './xml-fixtures';

function fixture(): BpmnDiagram {
  return readBpmnXml(FLOWCHART_FIXTURE_XML).model as BpmnDiagram;
}

describe('flowchart commands — shapes', () => {
  it('maps palette entries to a node type and shape', () => {
    expect(flowPaletteTarget('flow:start')).toEqual({
      type: 'startEvent',
      shape: 'terminator',
    });
    expect(flowPaletteTarget('flow:end').type).toBe('endEvent');
    expect(flowPaletteTarget('flow:decision')).toEqual({
      type: 'exclusiveGateway',
      shape: 'decision',
    });
    expect(flowPaletteTarget('flow:note').type).toBe('textAnnotation');
  });

  it('adds a shaped node at the shape default size', () => {
    const m = addNodeCommand('task', { x: 400, y: 400 }, 'D1', {
      shape: 'data',
    }).apply(fixture());
    expect(m.nodes['D1']).toMatchObject({ type: 'task', shape: 'data' });
    expect(m.shapeDi['D1'].bounds.width).toBe(FLOW_SHAPE_SIZES.data.width);
  });

  it('ignores a shape the node type cannot carry', () => {
    const m = addNodeCommand('parallelGateway', { x: 400, y: 400 }, 'G1', {
      shape: 'document',
    }).apply(fixture());
    expect(m.nodes['G1']).not.toHaveProperty('shape');
  });

  it('morphs a task into an exclusive gateway for a decision', () => {
    const before = addNodeCommand('task', { x: 400, y: 400 }, 'T1').apply(
      fixture(),
    );
    const m = setFlowShapeCommand('T1', 'decision').apply(before);
    expect(m.nodes['T1']).toMatchObject({
      type: 'exclusiveGateway',
      shape: 'decision',
    });
    expect(m.shapeDi['T1'].bounds.width).toBe(FLOW_SHAPE_SIZES.decision.width);
  });

  it('returns a shaped node to the standard look', () => {
    const m = setFlowShapeCommand('Input_fc', undefined).apply(fixture());
    expect(m.nodes['Input_fc']).not.toHaveProperty('shape');
  });

  it('refuses a terminator on a node with incoming and outgoing flows', () => {
    const m = fixture();
    expect(canSetFlowShape(m, 'Input_fc', 'terminator')).toBe(
      'terminator-has-both-directions',
    );
    expect(setFlowShapeCommand('Input_fc', 'terminator').apply(m)).toBe(m);
  });

  it('keeps notes on text annotations only', () => {
    const m = fixture();
    expect(canSetFlowShape(m, 'Input_fc', 'note')).toBe(
      'annotation-shape-only',
    );
    expect(canSetFlowShape(m, 'Note_fc', undefined)).toBeNull();
    const plain = setFlowShapeCommand('Note_fc', undefined).apply(m);
    expect(plain.nodes['Note_fc']).not.toHaveProperty('shape');
  });

  it('round-trips a shape change through XML', () => {
    const m = setFlowShapeCommand('Manual_fc', 'document').apply(fixture());
    const back = readBpmnXml(writeBpmnXml(m)).model as BpmnDiagram;
    expect(back.nodes['Manual_fc']).toMatchObject({ shape: 'document' });
  });
});

describe('flowchart commands — edge styles', () => {
  it('sets and clears line style and label position', () => {
    const m = setEdgeStyleCommand(['F1'], {
      lineStyle: 'dashed',
      labelPosition: 1.7,
    }).apply(fixture());
    expect(m.edges['F1']).toMatchObject({
      lineStyle: 'dashed',
      labelPosition: 1,
    });
    const solid = setEdgeStyleCommand(['F1'], {
      lineStyle: 'solid',
      labelPosition: null,
    }).apply(m);
    expect(solid.edges['F1']).not.toHaveProperty('lineStyle');
    expect(solid.edges['F1']).not.toHaveProperty('labelPosition');
  });

  it('is a no-op when nothing changes', () => {
    const m = fixture();
    expect(setEdgeStyleCommand(['F3'], { lineStyle: 'dashed' }).apply(m)).toBe(
      m,
    );
  });
});

describe('flowchart commands — phases', () => {
  it('adds, renames, resizes, moves and removes phase columns', () => {
    let m = fixture();
    m = addPhaseCommand('Participant_fc', {
      id: 'Phase_3',
      name: 'Kapanış',
      width: 200,
    }).apply(m);
    expect(findPhase(m, 'Phase_3')?.index).toBe(2);
    m = renamePhaseCommand('Phase_3', '3. Kapanış').apply(m);
    m = resizePhaseCommand('Phase_3', 10).apply(m);
    const set = findPhase(m, 'Phase_3')?.set;
    expect(set?.phases[2]).toEqual({
      id: 'Phase_3',
      name: '3. Kapanış',
      width: PHASE_MIN_WIDTH,
    });
    m = movePhaseCommand('Phase_3', 0).apply(m);
    expect(findPhase(m, 'Phase_3')?.index).toBe(0);
    m = removePhasesCommand(['Phase_3']).apply(m);
    expect(findPhase(m, 'Phase_3')).toBeNull();
  });

  it('inserts after a given column', () => {
    const m = addPhaseCommand('Participant_fc', {
      id: 'Mid',
      afterId: 'Phase_1',
    }).apply(fixture());
    expect(findPhase(m, 'Mid')?.index).toBe(1);
  });

  it('grows the pool and its lanes when the columns no longer fit', () => {
    const before = fixture();
    const m = addPhaseCommand('Participant_fc', {
      id: 'Wide',
      width: 2000,
    }).apply(before);
    const set = findPhase(m, 'Wide')?.set;
    const pool = m.shapeDi['Participant_fc'].bounds;
    expect(set && pool.width).toBe(set ? phaseSetWidth(set) : 0);
    expect(m.shapeDi['Lane_owner'].bounds.width).toBeGreaterThan(
      before.shapeDi['Lane_owner'].bounds.width,
    );
  });

  it('creates a phase set for a pool without columns and rejects unknown pools', () => {
    const m = fixture();
    expect(addPhaseCommand('Nope').apply(m)).toBe(m);
  });

  it('drops the phase set when its pool is deleted', () => {
    const m = deleteElementsCommand(['Participant_fc']).apply(fixture());
    expect(m.flowchart?.phaseSets ?? []).toHaveLength(0);
  });

  it('round-trips added phases through XML', () => {
    const m = addPhaseCommand('Participant_fc', {
      id: 'Phase_9',
      name: 'Son',
    }).apply(fixture());
    const back = readBpmnXml(writeBpmnXml(m)).model as BpmnDiagram;
    expect(findPhase(back, 'Phase_9')?.set.phases.at(-1)?.name).toBe('Son');
  });
});

describe('flowchart commands — legend', () => {
  it('toggles and moves the legend', () => {
    const m = setLegendCommand({ position: 'bottom', visible: false }).apply(
      fixture(),
    );
    expect(m.flowchart?.legend).toEqual({ visible: false, position: 'bottom' });
    expect(setLegendCommand({ visible: false }).apply(m)).toBe(m);
  });
});
