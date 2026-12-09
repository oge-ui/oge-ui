import { createRef } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import {
  OGE_FLOWCHART_PALETTE_ITEMS,
  flowShapePath,
} from '@oge-ui/bpmn-engine';
import { FLOWCHART_FIXTURE_XML } from '@oge-ui/bpmn-engine/testing';
import {
  OgeBpmnEditor,
  type OgeBpmnEditorHandle,
  type OgeBpmnEditorProps,
} from './bpmn-editor';

function sizeCanvas(container: HTMLElement): void {
  const wrap = container.querySelector('.oge-bpmn-canvas-wrap') as HTMLElement;
  wrap.getBoundingClientRect = () =>
    ({
      left: 0,
      top: 0,
      right: 800,
      bottom: 600,
      width: 800,
      height: 600,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect;
  Object.defineProperty(wrap, 'clientWidth', { value: 800 });
  Object.defineProperty(wrap, 'clientHeight', { value: 600 });
}

function setup(props: OgeBpmnEditorProps = {}) {
  const ref = createRef<OgeBpmnEditorHandle>();
  const utils = render(
    <OgeBpmnEditor ref={ref} profile="flowchart" {...props} />,
  );
  sizeCanvas(utils.container);
  return { ...utils, handle: () => ref.current as OgeBpmnEditorHandle };
}

async function imported(props: OgeBpmnEditorProps = {}) {
  const rendered = setup(props);
  await act(async () => {
    await rendered.handle().importXml(FLOWCHART_FIXTURE_XML);
  });
  return rendered;
}

function pointerDown(target: Element, init: MouseEventInit): void {
  act(() => {
    target.dispatchEvent(
      new MouseEvent('pointerdown', {
        bubbles: true,
        cancelable: true,
        ...init,
      }),
    );
  });
}

/** A header press: pointerdown, then the document-level release. */
function press(target: Element): void {
  pointerDown(target, { button: 0, clientX: 10, clientY: 10 });
  act(() => {
    document.dispatchEvent(new MouseEvent('pointerup'));
  });
}

function change(input: HTMLInputElement | HTMLSelectElement, value: string) {
  act(() => {
    input.value = value;
    input.dispatchEvent(new Event('change'));
  });
}

const headers = (c: HTMLElement) =>
  Array.from(c.querySelectorAll<SVGGElement>('.oge-bpmn-phase-header'));

describe('<OgeBpmnEditor profile="flowchart">', () => {
  it('offers the flowchart palette with its labels and glyphs', () => {
    const { container } = setup();
    const buttons = container.querySelectorAll('.oge-bpmn-palette-btn');
    expect(buttons).toHaveLength(OGE_FLOWCHART_PALETTE_ITEMS.length);
    const decision = screen.getByRole('button', { name: 'Decision' });
    expect(decision.querySelector('g path')?.getAttribute('fill')).toBe('none');
    const junction = screen.getByRole('button', { name: 'Merge / split' });
    expect(junction.querySelector('g path')?.getAttribute('fill')).toBe(
      'currentColor',
    );
    expect(screen.getByRole('button', { name: 'Phase column' })).toBeTruthy();
  });

  it('keeps the BPMN palette by default and honours an explicit list', () => {
    const plain = render(<OgeBpmnEditor />);
    expect(
      plain.container.querySelectorAll('.oge-bpmn-palette-btn'),
    ).toHaveLength(18);
    plain.unmount();
    const { container } = setup({ paletteItems: ['flow:decision', 'task'] });
    expect(container.querySelectorAll('.oge-bpmn-palette-btn')).toHaveLength(2);
  });

  it('places a decision and draws its path glyph', () => {
    const { container, handle } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Decision' }));
    pointerDown(container.querySelector('.oge-bpmn-canvas') as Element, {
      button: 0,
      clientX: 300,
      clientY: 200,
    });
    const id = handle().getSelection()[0];
    const shape = container.querySelector(`[id$="-el-${id}"]`);
    const path = shape?.querySelector('path.oge-bpmn-flow');
    expect(path).not.toBeNull();
    expect(path?.getAttribute('d')).toMatch(/^M/);
  });

  it('renders flow shapes, junction fill and dashed edges from the fixture', async () => {
    const { container } = await imported();
    const decision = container.querySelector('[id$="-el-Decision_fc"]');
    const path = decision?.querySelector('path.oge-bpmn-flow');
    const ring = decision?.querySelector('.oge-bpmn-shape-ring');
    const w = Number(ring?.getAttribute('width')) - 8;
    const h = Number(ring?.getAttribute('height')) - 8;
    expect(path?.getAttribute('d')).toBe(flowShapePath('decision', w, h));
    expect(
      container
        .querySelector('[id$="-el-Join_fc"] path')
        ?.classList.contains('oge-bpmn-flow-junction'),
    ).toBe(true);
    const line = (id: string) =>
      container.querySelector<SVGPolylineElement>(
        `[id$="-el-${id}"] .oge-bpmn-edge-line`,
      );
    expect(line('F3')?.style.strokeDasharray).toBe('8 5');
    expect(line('F6')?.style.strokeDasharray).toBe('2 4');
    expect(line('F1')?.style.strokeDasharray).toBe('');
  });

  it('draws phase headers with separators and accessible names', async () => {
    const { container } = await imported();
    const hs = headers(container);
    expect(hs.map((h) => h.getAttribute('aria-label'))).toEqual([
      'Phase 1: 1. Açılış',
      'Phase 2: 2. Kontrol Maddeleri',
    ]);
    expect(hs[0].getAttribute('tabindex')).toBe('0');
    expect(hs[0].getAttribute('role')).toBe('button');
    expect(hs[0].querySelector('.oge-bpmn-phase-name')?.textContent).toBe(
      '1. Açılış',
    );
    expect(
      container.querySelectorAll('.oge-bpmn-phase-separator'),
    ).toHaveLength(1);
    const grips = container.querySelectorAll('.oge-bpmn-phase-grip');
    expect(grips).toHaveLength(2);
    expect(grips[0].getAttribute('role')).toBe('separator');
    expect(grips[0].getAttribute('aria-label')).toBe('Resize phase 1. Açılış');
  });

  it('selects, renames and deletes a phase from the keyboard', async () => {
    const { container, handle } = await imported();
    const first = headers(container)[0];
    press(first);
    expect(headers(container)[0].getAttribute('aria-pressed')).toBe('true');
    act(() => first.focus());
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(headers(container)[1].getAttribute('aria-pressed')).toBe('true');
    expect(document.activeElement).toBe(headers(container)[1]);

    fireEvent.keyDown(headers(container)[1], { key: 'Enter' });
    const input = container.querySelector<HTMLInputElement>(
      '.oge-bpmn-phase-edit',
    );
    expect(input).not.toBeNull();
    expect(document.activeElement).toBe(input);
    fireEvent.keyDown(input as HTMLInputElement, { key: 'Escape' });
    expect(container.querySelector('.oge-bpmn-phase-edit')).toBeNull();

    fireEvent.doubleClick(headers(container)[1]);
    const edit = container.querySelector(
      '.oge-bpmn-phase-edit',
    ) as HTMLInputElement;
    edit.value = '2. Kontrol';
    fireEvent.keyDown(edit, { key: 'Enter' });
    expect(container.querySelector('.oge-bpmn-phase-edit')).toBeNull();
    expect(headers(container)[1].getAttribute('aria-label')).toBe(
      'Phase 2: 2. Kontrol',
    );
    expect(document.activeElement).toBe(headers(container)[1]);

    fireEvent.keyDown(headers(container)[1], { key: 'Delete' });
    expect(headers(container)).toHaveLength(1);
    act(() => handle().undo());
    expect(headers(container)).toHaveLength(2);
  });

  it('commits a phase rename on blur', async () => {
    const { container } = await imported();
    fireEvent.doubleClick(headers(container)[0]);
    const edit = container.querySelector(
      '.oge-bpmn-phase-edit',
    ) as HTMLInputElement;
    edit.value = 'Açılış';
    fireEvent.blur(edit);
    expect(headers(container)[0].getAttribute('aria-label')).toBe(
      'Phase 1: Açılış',
    );
  });

  it('draws the legend band with shape and line samples', async () => {
    const { container } = await imported();
    const legend = container.querySelector('.oge-bpmn-legend');
    expect(legend?.getAttribute('aria-label')).toBe('Legend');
    expect(
      legend?.querySelectorAll('.oge-bpmn-legend-shape').length,
    ).toBeGreaterThan(0);
    const dashed = Array.from(
      legend?.querySelectorAll('.oge-bpmn-legend-line') ?? [],
    ).filter((l) => l.getAttribute('stroke-dasharray') !== null);
    expect(dashed.length).toBeGreaterThan(0);
    expect(legend?.querySelector('.oge-bpmn-legend-filled')).not.toBeNull();
  });

  it('switches the legend off from the properties panel', async () => {
    const { container } = await imported();
    const box = container.querySelector(
      '.oge-bpmn-props-legend-visible',
    ) as HTMLInputElement;
    expect(box.checked).toBe(true);
    act(() => {
      box.checked = false;
      box.dispatchEvent(new Event('change'));
    });
    expect(container.querySelector('.oge-bpmn-legend')).toBeNull();
    change(
      container.querySelector(
        '.oge-bpmn-props-legend-position',
      ) as HTMLSelectElement,
      'bottom',
    );
    expect(
      (
        container.querySelector(
          '.oge-bpmn-props-legend-position',
        ) as HTMLSelectElement
      ).value,
    ).toBe('bottom');
  });

  it('changes a node shape from the properties shape select', async () => {
    const { container, handle } = await imported();
    act(() => handle().select(['Manual_fc']));
    const select = container.querySelector(
      '.oge-bpmn-props-flow-shape',
    ) as HTMLSelectElement;
    expect(select.value).toBe('manual');
    expect(
      Array.from(select.options).some((o) => o.value === '' && !o.disabled),
    ).toBe(true);
    change(select, 'data');
    expect(handle().exportXml()).toMatch(/id="Manual_fc"[^>]*shape="data"/);
    const path = container.querySelector(
      '[id$="-el-Manual_fc"] path.oge-bpmn-flow',
    );
    expect(path).not.toBeNull();
  });

  it('shows the start / end select of a terminator', async () => {
    const { container, handle } = await imported();
    act(() => handle().select(['End_fc']));
    const select = container.querySelector(
      '.oge-bpmn-props-terminator',
    ) as HTMLSelectElement;
    expect(select.value).toBe('end');
  });

  it('edits the line style and label position of an edge', async () => {
    const { container, handle } = await imported();
    act(() => handle().select(['F3']));
    const style = container.querySelector(
      '.oge-bpmn-props-line-style',
    ) as HTMLSelectElement;
    expect(style.value).toBe('dashed');
    const range = container.querySelector(
      '.oge-bpmn-props-label-position',
    ) as HTMLInputElement;
    expect(range.type).toBe('range');
    change(style, 'solid');
    expect(
      container.querySelector<SVGPolylineElement>(
        '[id$="-el-F3"] .oge-bpmn-edge-line',
      )?.style.strokeDasharray,
    ).toBe('');
    act(() => handle().select(['F1']));
    expect(
      container.querySelector('.oge-bpmn-props-label-position'),
    ).toBeNull();
  });

  it('edits the selected phase in the panel', async () => {
    const { container, handle } = await imported();
    press(headers(container)[0]);
    const name = container.querySelector(
      '.oge-bpmn-props-phase-name',
    ) as HTMLInputElement;
    expect(name.value).toBe('1. Açılış');
    const left = container.querySelector(
      '.oge-bpmn-props-phase-left',
    ) as HTMLButtonElement;
    expect(left.disabled).toBe(true);
    fireEvent.click(
      container.querySelector('.oge-bpmn-props-phase-right') as HTMLElement,
    );
    expect(headers(container)[1].getAttribute('aria-label')).toBe(
      'Phase 2: 1. Açılış',
    );
    change(
      container.querySelector(
        '.oge-bpmn-props-phase-width',
      ) as HTMLInputElement,
      '500',
    );
    expect(handle().exportXml()).toMatch(/name="1\. Açılış" width="500"/);
    fireEvent.click(
      container.querySelector('.oge-bpmn-props-phase-delete') as HTMLElement,
    );
    expect(headers(container)).toHaveLength(1);
  });

  it('colors a lane background from the pool panel', async () => {
    const { container, handle } = await imported();
    act(() => handle().select(['Participant_fc']));
    const input = container.querySelector(
      '[id$="-lanefill-Lane_gl"]',
    ) as HTMLInputElement;
    expect(input).not.toBeNull();
    change(input, '#ffeecc');
    const lanes = Array.from(
      container.querySelectorAll<SVGRectElement>('.oge-bpmn-lane'),
    );
    expect(lanes.some((l) => l.style.fill !== '')).toBe(true);
  });

  it('shows no flowchart section or phase layer for plain BPMN diagrams', () => {
    const { container } = render(<OgeBpmnEditor />);
    expect(container.querySelector('.oge-bpmn-props-flowchart')).toBeNull();
    expect(container.querySelector('.oge-bpmn-phases')).toBeNull();
    expect(container.querySelector('.oge-bpmn-legend')).toBeNull();
  });
});
