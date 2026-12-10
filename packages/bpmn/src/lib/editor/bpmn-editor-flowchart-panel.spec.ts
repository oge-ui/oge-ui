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

const LOGO = 'data:image/png;base64,iVBORw0KGgo=';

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

function phaseHeaders(fixture: ComponentFixture<unknown>): SVGGElement[] {
  return Array.from(
    el(fixture).querySelectorAll<SVGGElement>('.oge-bpmn-phase-header'),
  );
}

function change(input: HTMLInputElement | HTMLSelectElement, value: string) {
  input.value = value;
  input.dispatchEvent(new Event('change'));
}

describe('OgeBpmnEditor — flowchart panel and export', () => {
  async function renderFixture() {
    const fixture = TestBed.createComponent(Host);
    await settle(fixture);
    const editor = fixture.debugElement.children[0]
      .componentInstance as OgeBpmnEditor;
    await editor.importXml(FLOWCHART_FIXTURE_XML);
    await settle(fixture);
    return { fixture, editor };
  }

  function phases(editor: OgeBpmnEditor) {
    return editor.exportJson().diagram.flowchart?.phaseSets[0].phases ?? [];
  }

  async function selectPhase(fixture: ComponentFixture<unknown>, index = 0) {
    const header = phaseHeaders(fixture)[index];
    header.focus();
    header.dispatchEvent(pointer('pointerdown', { button: 0, clientX: 5 }));
    document.dispatchEvent(pointer('pointerup', { button: 0 }));
    await settle(fixture);
  }

  it('resizes, reorders and deletes a phase from the panel', async () => {
    const { fixture, editor } = await renderFixture();
    await selectPhase(fixture);
    const width = el(fixture).querySelector<HTMLInputElement>(
      '.oge-bpmn-props-phase-width',
    );
    expect(width?.value).toBe('420');
    change(width as HTMLInputElement, '500');
    await settle(fixture);
    expect(phases(editor)[0].width).toBe(500);

    el(fixture)
      .querySelector<HTMLButtonElement>('.oge-bpmn-props-phase-right')
      ?.click();
    await settle(fixture);
    expect(phases(editor).map((p) => p.id)).toEqual(['Phase_2', 'Phase_1']);

    el(fixture)
      .querySelector<HTMLButtonElement>('.oge-bpmn-props-phase-left')
      ?.click();
    await settle(fixture);
    expect(phases(editor).map((p) => p.id)).toEqual(['Phase_1', 'Phase_2']);

    el(fixture)
      .querySelector<HTMLButtonElement>('.oge-bpmn-props-phase-delete')
      ?.click();
    await settle(fixture);
    expect(phases(editor).map((p) => p.id)).toEqual(['Phase_2']);
    editor.undo();
    await settle(fixture);
    expect(phases(editor).length).toBe(2);
  });

  it('resizes and reorders a phase from the keyboard', async () => {
    const { fixture, editor } = await renderFixture();
    await selectPhase(fixture);
    phaseHeaders(fixture)[0].dispatchEvent(
      key('ArrowRight', { shiftKey: true }),
    );
    await settle(fixture);
    expect(phases(editor)[0].width).toBeGreaterThan(420);

    phaseHeaders(fixture)[0].dispatchEvent(key('ArrowRight', { altKey: true }));
    await settle(fixture);
    expect(phases(editor)[1].id).toBe('Phase_1');
  });

  it('moves an edge label along the edge from the panel', async () => {
    const { fixture, editor } = await renderFixture();
    editor.select(['F3']);
    await settle(fixture);
    const range = el(fixture).querySelector<HTMLInputElement>(
      '.oge-bpmn-props-label-position',
    );
    expect(range).not.toBeNull();
    change(range as HTMLInputElement, '0.75');
    await settle(fixture);
    expect(editor.exportJson().diagram.edges['F3']).toMatchObject({
      labelPosition: 0.75,
    });
  });

  it('keeps an end terminator that has incoming flows from becoming a start', async () => {
    const { fixture, editor } = await renderFixture();
    editor.select(['End_fc']);
    await settle(fixture);
    const terminator = el(fixture).querySelector<HTMLSelectElement>(
      '.oge-bpmn-props-terminator',
    );
    expect(terminator?.value).toBe('end');
    change(terminator as HTMLSelectElement, 'start');
    await settle(fixture);
    expect(editor.exportJson().diagram.nodes['End_fc'].type).toBe('endEvent');
  });

  it('moves the legend to the top from the panel', async () => {
    const { fixture, editor } = await renderFixture();
    editor.select([]);
    await settle(fixture);
    const position = el(fixture).querySelector<HTMLSelectElement>(
      '.oge-bpmn-props-legend-position',
    );
    expect(position).not.toBeNull();
    const next = position?.value === 'top' ? 'bottom' : 'top';
    change(position as HTMLSelectElement, next);
    await settle(fixture);
    expect(editor.exportJson().diagram.flowchart?.legend?.position).toBe(next);
  });

  it('exports the flowchart with title, logo, phases and legend', async () => {
    const { editor } = await renderFixture();
    const svg = editor.exportSvg({
      title: 'Henkaten <süreci>',
      logoUrl: LOGO,
      legend: 'bottom',
    });
    expect(svg).toContain('Henkaten &lt;süreci&gt;');
    expect(svg).toContain(LOGO);
    expect(svg).toContain('2. Kontrol Maddeleri');
    expect(svg).toContain('Legend');
    expect(svg).toContain('stroke-dasharray');
    const unsafe = editor.exportSvg({ logoUrl: 'javascript:alert(1)' });
    expect(unsafe).not.toContain('javascript:');
  });

  it('switches back to the standard palette at runtime', async () => {
    const { fixture } = await renderFixture();
    const labels = () =>
      Array.from(
        el(fixture).querySelectorAll<HTMLButtonElement>(
          '.oge-bpmn-palette-btn',
        ),
      ).map((b) => b.getAttribute('aria-label') ?? '');
    const flowchart = labels();
    fixture.componentInstance.profile.set('bpmn');
    await settle(fixture);
    expect(labels()).not.toEqual(flowchart);
  });
});
