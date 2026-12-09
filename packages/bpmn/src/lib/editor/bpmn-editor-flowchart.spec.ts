import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { FLOWCHART_FIXTURE_XML } from '@oge-ui/bpmn-engine/testing';
import { OgeBpmnEditor } from './bpmn-editor';

@Component({
  imports: [OgeBpmnEditor],
  template: `<oge-bpmn-editor [profile]="profile()" [showMinimap]="false" />`,
})
class Host {
  readonly profile = signal<'bpmn' | 'flowchart'>('flowchart');
}

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  await new Promise((resolve) => setTimeout(resolve, 0));
  fixture.detectChanges();
}

function el(fixture: ComponentFixture<unknown>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function pointer(type: string, init: MouseEventInit = {}): MouseEvent {
  return new MouseEvent(type, { bubbles: true, cancelable: true, ...init });
}

function key(name: string, init: KeyboardEventInit = {}): KeyboardEvent {
  return new KeyboardEvent('keydown', {
    key: name,
    bubbles: true,
    cancelable: true,
    ...init,
  });
}

function paletteLabels(fixture: ComponentFixture<unknown>): string[] {
  return Array.from(
    el(fixture).querySelectorAll<HTMLButtonElement>('.oge-bpmn-palette-btn'),
  ).map((b) => b.getAttribute('aria-label') ?? '');
}

function phaseHeaders(fixture: ComponentFixture<unknown>): SVGGElement[] {
  return Array.from(
    el(fixture).querySelectorAll<SVGGElement>('.oge-bpmn-phase-header'),
  );
}

function edgeLine(
  fixture: ComponentFixture<unknown>,
  id: string,
): SVGPolylineElement | null {
  return el(fixture).querySelector(`g[id$="-el-${id}"] .oge-bpmn-edge-line`);
}

describe('OgeBpmnEditor — flowchart profile', () => {
  async function render(profile: 'bpmn' | 'flowchart' = 'flowchart') {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.profile.set(profile);
    await settle(fixture);
    const editor = fixture.debugElement.children[0]
      .componentInstance as OgeBpmnEditor;
    const wrap = el(fixture).querySelector(
      '.oge-bpmn-canvas-wrap',
    ) as HTMLElement;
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
    const canvas = el(fixture).querySelector('.oge-bpmn-canvas') as SVGElement;
    return { fixture, editor, wrap, canvas };
  }

  async function renderFixture() {
    const rendered = await render();
    await rendered.editor.importXml(FLOWCHART_FIXTURE_XML);
    await settle(rendered.fixture);
    return rendered;
  }

  it('shows the flowchart palette with profile="flowchart"', async () => {
    const { fixture } = await render();
    const labels = paletteLabels(fixture);
    expect(labels).toContain('Decision');
    expect(labels).toContain('Phase column');
    expect(labels).toContain('Merge / split');
    expect(labels).not.toContain('User task');
    const decision = el(fixture).querySelector(
      '.oge-bpmn-palette-btn[aria-label="Decision"] .oge-bpmn-palette-flow path',
    );
    expect(decision?.getAttribute('d')).toBeTruthy();
  });

  it('keeps the standard palette with the bpmn profile', async () => {
    const { fixture } = await render('bpmn');
    const labels = paletteLabels(fixture);
    expect(labels).toContain('User task');
    expect(labels).not.toContain('Phase column');
    expect(el(fixture).querySelector('.oge-bpmn-palette-flow')).toBeNull();
  });

  it('places flow:decision as a path glyph', async () => {
    const { fixture, editor, canvas } = await render();
    el(fixture)
      .querySelector<HTMLButtonElement>(
        '.oge-bpmn-palette-btn[aria-label="Decision"]',
      )
      ?.click();
    await settle(fixture);
    canvas.dispatchEvent(
      pointer('pointerdown', { clientX: 300, clientY: 200 }),
    );
    await settle(fixture);
    const m = editor.exportJson().diagram;
    const id = m.order[m.order.length - 1];
    expect(m.nodes[id]?.shape).toBe('decision');
    const glyph = el(fixture).querySelector(
      `g[id$="-el-${id}"] path.oge-bpmn-flow`,
    );
    expect(glyph?.getAttribute('d')).toMatch(/^M/);
  });

  it('renders flowchart shapes, a filled junction and dashed edges', async () => {
    const { fixture } = await renderFixture();
    const join = el(fixture).querySelector(
      'g[id$="-el-Join_fc"] path.oge-bpmn-flow',
    );
    expect(join?.classList.contains('oge-bpmn-flow-junction')).toBe(true);
    expect(
      el(fixture).querySelector('g[id$="-el-Note_fc"] path.oge-bpmn-flow'),
    ).not.toBeNull();
    expect(edgeLine(fixture, 'F3')?.getAttribute('stroke-dasharray')).toBe(
      '8 5',
    );
    expect(edgeLine(fixture, 'F6')?.getAttribute('stroke-dasharray')).toBe(
      '2 4',
    );
    expect(edgeLine(fixture, 'F1')?.hasAttribute('stroke-dasharray')).toBe(
      false,
    );
  });

  it('renders the phase headers of the fixture', async () => {
    const { fixture } = await renderFixture();
    const headers = phaseHeaders(fixture);
    expect(headers.length).toBe(2);
    expect(headers[0].getAttribute('aria-label')).toBe('Phase 1: 1. Açılış');
    expect(headers[0].getAttribute('role')).toBe('button');
    expect(headers[0].getAttribute('tabindex')).toBe('0');
    expect(headers[0].getAttribute('aria-pressed')).toBe('false');
    expect(headers[1].textContent).toContain('Kontrol');
    expect(
      el(fixture).querySelectorAll('.oge-bpmn-phase-separator').length,
    ).toBe(1);
    const grips = el(fixture).querySelectorAll('.oge-bpmn-phase-grip');
    expect(grips.length).toBe(2);
    expect(grips[0].getAttribute('role')).toBe('separator');
    expect(grips[0].getAttribute('aria-label')).toBe('Resize phase 1. Açılış');
  });

  it('selects, renames and deletes a phase from the keyboard', async () => {
    const { fixture, editor } = await renderFixture();
    let header = phaseHeaders(fixture)[0];
    header.focus();
    header.dispatchEvent(pointer('pointerdown', { button: 0, clientX: 5 }));
    document.dispatchEvent(pointer('pointerup', { button: 0 }));
    await settle(fixture);
    header = phaseHeaders(fixture)[0];
    expect(header.getAttribute('aria-pressed')).toBe('true');
    expect(
      el(fixture).querySelector<HTMLInputElement>('.oge-bpmn-props-phase-name')
        ?.value,
    ).toBe('1. Açılış');

    header.dispatchEvent(key('Enter'));
    await settle(fixture);
    const input = el(fixture).querySelector<HTMLInputElement>(
      '.oge-bpmn-phase-edit',
    );
    expect(input).not.toBeNull();
    expect(document.activeElement).toBe(input);
    (input as HTMLInputElement).value = 'Açılış';
    input?.dispatchEvent(key('Enter'));
    await settle(fixture);
    expect(el(fixture).querySelector('.oge-bpmn-phase-edit')).toBeNull();
    let phases = editor.exportJson().diagram.flowchart?.phaseSets[0].phases;
    expect(phases?.[0].name).toBe('Açılış');
    expect(document.activeElement).toBe(phaseHeaders(fixture)[0]);

    phaseHeaders(fixture)[0].dispatchEvent(key('Escape'));
    phaseHeaders(fixture)[0].dispatchEvent(key('Enter'));
    await settle(fixture);
    el(fixture)
      .querySelector<HTMLInputElement>('.oge-bpmn-phase-edit')
      ?.dispatchEvent(key('Escape'));
    await settle(fixture);
    phases = editor.exportJson().diagram.flowchart?.phaseSets[0].phases;
    expect(phases?.[0].name).toBe('Açılış');

    phaseHeaders(fixture)[0].dispatchEvent(key('Delete'));
    await settle(fixture);
    phases = editor.exportJson().diagram.flowchart?.phaseSets[0].phases;
    expect(phases?.length).toBe(1);
    expect(phaseHeaders(fixture).length).toBe(1);
  });

  it('moves the phase focus with the arrow keys', async () => {
    const { fixture } = await renderFixture();
    const first = phaseHeaders(fixture)[0];
    first.focus();
    first.dispatchEvent(key('ArrowRight'));
    await settle(fixture);
    const second = phaseHeaders(fixture)[1];
    expect(second.getAttribute('aria-pressed')).toBe('true');
    expect(document.activeElement).toBe(second);
  });

  it('renders the legend band', async () => {
    const { fixture } = await renderFixture();
    const legend = el(fixture).querySelector('.oge-bpmn-legend');
    expect(legend).not.toBeNull();
    expect(legend?.getAttribute('aria-label')).toBe('Legend');
    expect(
      legend?.querySelectorAll('.oge-bpmn-legend-text').length,
    ).toBeGreaterThan(3);
    expect(legend?.querySelector('.oge-bpmn-legend-shape')).not.toBeNull();
    expect(
      legend?.querySelector('.oge-bpmn-legend-line[stroke-dasharray]'),
    ).not.toBeNull();
  });

  it('changes a node shape from the properties panel', async () => {
    const { fixture, editor } = await renderFixture();
    editor.select(['Input_fc']);
    await settle(fixture);
    const select = el(fixture).querySelector<HTMLSelectElement>(
      '.oge-bpmn-props-flow-shape',
    );
    expect(select).not.toBeNull();
    expect(select?.value).toBe('data');
    (select as HTMLSelectElement).value = 'process';
    select?.dispatchEvent(new Event('change'));
    await settle(fixture);
    expect(editor.exportJson().diagram.nodes['Input_fc'].shape).toBe('process');
    editor.undo();
    await settle(fixture);
    expect(editor.exportJson().diagram.nodes['Input_fc'].shape).toBe('data');
  });

  it('changes the line style and toggles the legend from the panel', async () => {
    const { fixture, editor } = await renderFixture();
    editor.select(['F3']);
    await settle(fixture);
    const style = el(fixture).querySelector<HTMLSelectElement>(
      '.oge-bpmn-props-line-style',
    );
    expect(style?.value).toBe('dashed');
    expect(
      el(fixture).querySelector('.oge-bpmn-props-label-position'),
    ).not.toBeNull();
    (style as HTMLSelectElement).value = 'solid';
    style?.dispatchEvent(new Event('change'));
    await settle(fixture);
    expect(edgeLine(fixture, 'F3')?.hasAttribute('stroke-dasharray')).toBe(
      false,
    );

    editor.select([]);
    await settle(fixture);
    const visible = el(fixture).querySelector<HTMLInputElement>(
      '.oge-bpmn-props-legend-visible',
    );
    expect(visible?.checked).toBe(true);
    (visible as HTMLInputElement).checked = false;
    visible?.dispatchEvent(new Event('change'));
    await settle(fixture);
    expect(el(fixture).querySelector('.oge-bpmn-legend')).toBeNull();
  });

  it('offers a background color per lane and paints the lane', async () => {
    const { fixture, editor } = await renderFixture();
    editor.select(['Participant_fc']);
    await settle(fixture);
    const inputs = el(fixture).querySelectorAll<HTMLInputElement>(
      '.oge-bpmn-props-lane-color input[type="color"]',
    );
    expect(inputs.length).toBe(2);
    inputs[0].value = '#ddeeff';
    inputs[0].dispatchEvent(new Event('change'));
    await settle(fixture);
    const lane = el(fixture).querySelector<SVGRectElement>('.oge-bpmn-lane');
    expect(lane?.style.fill).toMatch(/#ddeeff|rgb\(221, 238, 255\)/);
  });
});
