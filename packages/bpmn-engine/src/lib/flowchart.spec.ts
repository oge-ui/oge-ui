import { readBpmnXml } from './bpmn-xml-reader';
import type { BpmnDiagram } from './bpmn-model';
import { POOL_HEADER_WIDTH } from './bpmn-model';
import {
  BPMN_FLOW_SHAPES,
  bpmnLegendEntries,
  flowDockRect,
  flowLabelBox,
  flowShapePath,
  lineStyleDashArray,
  phaseColumnRects,
} from './flowchart';
import { FLOWCHART_FIXTURE_XML } from './xml-fixtures';

const model = readBpmnXml(FLOWCHART_FIXTURE_XML).model as BpmnDiagram;

describe('flowchart geometry', () => {
  it.each(BPMN_FLOW_SHAPES)('builds a closed, finite path for %s', (shape) => {
    const d = flowShapePath(shape, 160, 60);
    expect(d.startsWith('M')).toBe(true);
    expect(d).toContain('Z');
    expect(d).not.toMatch(/NaN|Infinity/);
  });

  it('draws the decision as a diamond touching the side midpoints', () => {
    expect(flowShapePath('decision', 160, 90)).toBe(
      'M80,0 L160,45 L80,90 L0,45 Z',
    );
  });

  it('insets the dock rect of a parallelogram by half its skew', () => {
    const dock = flowDockRect('data', { x: 0, y: 0, width: 160, height: 60 });
    expect(dock.x).toBe(10);
    expect(dock.width).toBe(140);
    expect(
      flowDockRect('decision', { x: 0, y: 0, width: 160, height: 90 }),
    ).toEqual({
      x: 0,
      y: 0,
      width: 160,
      height: 90,
    });
  });

  it('keeps the decision label inside the diamond', () => {
    const box = flowLabelBox('decision', {
      x: 0,
      y: 0,
      width: 200,
      height: 100,
    });
    expect(box.x).toBeGreaterThan(0);
    expect(box.x + box.width).toBeLessThan(200);
  });

  it('maps line styles to dash arrays', () => {
    expect(lineStyleDashArray(undefined)).toBeUndefined();
    expect(lineStyleDashArray('solid')).toBeUndefined();
    expect(lineStyleDashArray('dashed')).toBe('8 5');
    expect(lineStyleDashArray('dotted')).toBe('2 4');
  });
});

describe('phase columns', () => {
  it('lays the columns out right of the pool name strip, the last one stretching to the pool edge', () => {
    const pool = model.shapeDi['Participant_fc'].bounds;
    const rects = phaseColumnRects(model, 'Participant_fc');
    expect(rects).toHaveLength(2);
    expect(rects[0].header.x).toBe(pool.x + POOL_HEADER_WIDTH);
    expect(rects[0].header.y).toBe(pool.y - 36);
    expect(rects[0].header.width).toBe(420);
    expect(rects[1].header.x).toBe(pool.x + POOL_HEADER_WIDTH + 420);
    expect(rects[1].body.x + rects[1].body.width).toBeGreaterThanOrEqual(
      Math.min(pool.x + pool.width, rects[1].body.x + 400),
    );
    expect(rects[1].body.height).toBe(pool.height);
  });

  it('returns no columns for a pool without phases', () => {
    expect(phaseColumnRects(model, 'Missing')).toEqual([]);
  });
});

describe('legend entries', () => {
  it('lists the shapes and line styles in use, in canonical order', () => {
    expect(bpmnLegendEntries(model)).toEqual([
      { kind: 'shape', value: 'terminator' },
      { kind: 'shape', value: 'decision' },
      { kind: 'shape', value: 'data' },
      { kind: 'shape', value: 'document' },
      { kind: 'shape', value: 'manual' },
      { kind: 'shape', value: 'junction' },
      { kind: 'shape', value: 'note' },
      { kind: 'line', value: 'solid' },
      { kind: 'line', value: 'dashed' },
      { kind: 'line', value: 'dotted' },
    ]);
  });
});
