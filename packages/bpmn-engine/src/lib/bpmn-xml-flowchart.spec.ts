import { fromBpmnJson, toBpmnJson } from './bpmn-json';
import type { BpmnDiagram } from './bpmn-model';
import { readBpmnXml } from './bpmn-xml-reader';
import { writeBpmnXml } from './bpmn-xml-writer';
import { OGE_FLOWCHART_NAMESPACE, isFlowchartDiagram } from './flowchart';
import {
  COLLABORATION_FIXTURE_XML,
  FLOWCHART_FIXTURE_XML,
  PRESERVE_FIXTURE_XML,
  V04_FIXTURE_XML,
} from './xml-fixtures';

function read(xml: string): BpmnDiagram {
  const result = readBpmnXml(xml);
  expect(result.error).toBeUndefined();
  return result.model as BpmnDiagram;
}

describe('bpmn-xml flowchart profile', () => {
  it('keeps one phase set per real pool and drops duplicate phase ids', () => {
    const xml = FLOWCHART_FIXTURE_XML.replace(
      /(<fc:phases poolRef="Participant_fc" headerHeight="36">)/,
      '<fc:phases poolRef="constructor" headerHeight="36"><fc:phase id="Phase_x" name="X" width="200" /></fc:phases>' +
        '$1<fc:phase id="Input_fc" name="Clash" width="200" /><fc:phase id="Phase_1" name="Dup" width="200" />',
    ).replace(
      /(id="Phase_2"[^>]*\/>\s*<\/fc:phases>)/,
      '$1<fc:phases poolRef="Participant_fc" headerHeight="36"><fc:phase id="Phase_y" name="Y" width="200" /></fc:phases>',
    );
    const sets = read(xml).flowchart?.phaseSets ?? [];
    expect(sets.map((set) => set.poolId)).toEqual(['Participant_fc']);
    expect(sets[0].phases.map((p) => p.id)).toEqual(['Phase_1', 'Phase_2']);
  });

  it('lifts oge:* attributes into typed fields by namespace URI, whatever the prefix', () => {
    const model = read(FLOWCHART_FIXTURE_XML);
    expect(model.nodes['Start_fc']?.shape).toBe('terminator');
    expect(model.nodes['End_fc']?.shape).toBe('terminator');
    expect(model.nodes['Input_fc']?.shape).toBe('data');
    expect(model.nodes['Decision_fc']?.shape).toBe('decision');
    expect(model.nodes['Doc_fc']?.shape).toBe('document');
    expect(model.nodes['Manual_fc']?.shape).toBe('manual');
    expect(model.nodes['Join_fc']?.shape).toBe('junction');
    expect(model.nodes['Note_fc']?.shape).toBe('note');
    for (const node of Object.values(model.nodes)) {
      expect(node.foreignAttributes).toBeUndefined();
    }
  });

  it('lifts edge line style and label position', () => {
    const model = read(FLOWCHART_FIXTURE_XML);
    const f3 = model.edges['F3'];
    const f6 = model.edges['F6'];
    expect(f3?.type === 'sequenceFlow' && f3.lineStyle).toBe('dashed');
    expect(f3?.type === 'sequenceFlow' && f3.labelPosition).toBe(0.25);
    expect(f6?.type === 'sequenceFlow' && f6.lineStyle).toBe('dotted');
    expect(f3?.foreignAttributes).toBeUndefined();
  });

  it('lifts phase columns and the legend out of the process extension elements', () => {
    const model = read(FLOWCHART_FIXTURE_XML);
    expect(model.processExtensionElements).toBeUndefined();
    expect(model.flowchart).toEqual({
      profile: 'flowchart',
      phaseSets: [
        {
          poolId: 'Participant_fc',
          headerHeight: 36,
          phases: [
            { id: 'Phase_1', name: '1. Açılış', width: 420 },
            { id: 'Phase_2', name: '2. Kontrol Maddeleri', width: 400 },
          ],
        },
      ],
      legend: { visible: true, position: 'top' },
    });
    expect(isFlowchartDiagram(model)).toBe(true);
  });

  it('writes the flowchart data back under the existing prefix and round-trips stably', () => {
    const model = read(FLOWCHART_FIXTURE_XML);
    const xml = writeBpmnXml(model);
    expect(xml).toContain(`xmlns:fc="${OGE_FLOWCHART_NAMESPACE}"`);
    expect(xml).toContain('fc:shape="decision"');
    expect(xml).toContain('fc:lineStyle="dashed"');
    expect(xml).toContain('fc:labelPosition="0.25"');
    expect(xml).toContain(
      '<fc:phase id="Phase_2" name="2. Kontrol Maddeleri" width="400"',
    );
    const again = read(xml);
    expect(again.nodes).toEqual(model.nodes);
    expect(again.edges).toEqual(model.edges);
    expect(again.flowchart).toEqual(model.flowchart);
    expect(writeBpmnXml(again)).toBe(xml);
  });

  it('declares xmlns:oge only when the diagram uses flowchart data', () => {
    const plain = read(COLLABORATION_FIXTURE_XML);
    expect(writeBpmnXml(plain)).not.toContain(OGE_FLOWCHART_NAMESPACE);

    const task = Object.values(plain.nodes).find((n) => n.type === 'task');
    expect(task).toBeDefined();
    const shaped: BpmnDiagram = {
      ...plain,
      nodes: {
        ...plain.nodes,
        [task!.id]: { ...task!, shape: 'document' } as never,
      },
    };
    const xml = writeBpmnXml(shaped);
    expect(xml).toContain(`xmlns:oge="${OGE_FLOWCHART_NAMESPACE}"`);
    expect(xml).toContain('oge:shape="document"');
    expect(read(xml).nodes[task!.id]?.shape).toBe('document');
  });

  it('keeps byte-identical output for files without flowchart data', () => {
    for (const fixture of [PRESERVE_FIXTURE_XML, V04_FIXTURE_XML]) {
      const once = writeBpmnXml(read(fixture));
      expect(writeBpmnXml(read(once))).toBe(once);
      expect(once).not.toContain(OGE_FLOWCHART_NAMESPACE);
    }
  });

  it('leaves an invalid or incompatible shape as a verbatim foreign attribute', () => {
    const xml = FLOWCHART_FIXTURE_XML.replace(
      'fc:shape="data"',
      'fc:shape="hexagon"',
    ).replace(
      '<bpmn:startEvent id="Start_fc" name="Henkaten aç" fc:shape="terminator" />',
      '<bpmn:startEvent id="Start_fc" name="Henkaten aç" fc:shape="decision" />',
    );
    const model = read(xml);
    expect(model.nodes['Input_fc']?.shape).toBeUndefined();
    expect(model.nodes['Input_fc']?.foreignAttributes).toEqual({
      'fc:shape': 'hexagon',
    });
    expect(model.nodes['Start_fc']?.shape).toBeUndefined();
    expect(writeBpmnXml(model)).toContain('fc:shape="hexagon"');
  });

  it('drops phase sets that reference an unknown pool', () => {
    const model = read(
      FLOWCHART_FIXTURE_XML.replace(
        'poolRef="Participant_fc"',
        'poolRef="Nope"',
      ),
    );
    expect(model.flowchart?.phaseSets).toEqual([]);
  });

  it('keeps the flowchart extension when the default process is otherwise empty', () => {
    const model = read(COLLABORATION_FIXTURE_XML);
    const poolId = Object.keys(model.pools)[0];
    const withPhases: BpmnDiagram = {
      ...model,
      flowchart: {
        phaseSets: [
          {
            poolId,
            headerHeight: 40,
            phases: [{ id: 'Phase_a', name: 'A', width: 200 }],
          },
        ],
      },
    };
    const again = read(writeBpmnXml(withPhases));
    expect(again.flowchart?.phaseSets[0]?.phases[0]?.name).toBe('A');
  });
});

describe('bpmn-json flowchart profile', () => {
  it('round-trips the flowchart fields through the JSON envelope', () => {
    const model = read(FLOWCHART_FIXTURE_XML);
    const parsed = fromBpmnJson(JSON.parse(JSON.stringify(toBpmnJson(model))));
    expect(parsed.error).toBeUndefined();
    expect(parsed.model?.flowchart).toEqual(model.flowchart);
    expect(parsed.model?.nodes['Doc_fc']?.shape).toBe('document');
  });

  it.each([
    [
      'unknown shape',
      (d: Record<string, any>) => {
        d['nodes']['Doc_fc']['shape'] = 'hexagon';
      },
    ],
    [
      'incompatible shape',
      (d: Record<string, any>) => {
        d['nodes']['Start_fc']['shape'] = 'decision';
      },
    ],
    [
      'unknown line style',
      (d: Record<string, any>) => {
        d['edges']['F3']['lineStyle'] = 'wavy';
      },
    ],
    [
      'label position out of range',
      (d: Record<string, any>) => {
        d['edges']['F3']['labelPosition'] = 2;
      },
    ],
    [
      'phase set for unknown pool',
      (d: Record<string, any>) => {
        d['flowchart']['phaseSets'][0]['poolId'] = 'X';
      },
    ],
    [
      'narrow phase',
      (d: Record<string, any>) => {
        d['flowchart']['phaseSets'][0]['phases'][0]['width'] = 5;
      },
    ],
    [
      'duplicate phase id',
      (d: Record<string, any>) => {
        d['flowchart']['phaseSets'][0]['phases'][1]['id'] = 'Phase_1';
      },
    ],
    [
      'malformed legend',
      (d: Record<string, any>) => {
        d['flowchart']['legend'] = { visible: 'yes' };
      },
    ],
  ])('rejects an envelope with %s', (_label, mutate) => {
    const envelope = JSON.parse(
      JSON.stringify(toBpmnJson(read(FLOWCHART_FIXTURE_XML))),
    );
    mutate(envelope.diagram);
    expect(fromBpmnJson(envelope).error).toBeDefined();
  });
});
