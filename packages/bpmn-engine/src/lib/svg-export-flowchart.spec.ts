import type { BpmnDiagram } from './bpmn-model';
import { readBpmnXml } from './bpmn-xml-reader';
import { flowShapePath } from './flowchart';
import { renderDiagramSvg } from './svg-export';
import { DEMO_EXPECTED_MODEL, FLOWCHART_FIXTURE_XML } from './xml-fixtures';

const model = readBpmnXml(FLOWCHART_FIXTURE_XML).model as BpmnDiagram;

function viewBox(svg: string): number[] {
  const match = /viewBox="([^"]+)"/.exec(svg);
  return (match?.[1] ?? '').split(' ').map(Number);
}

describe('renderDiagramSvg — flowchart profile', () => {
  it('draws flowchart shapes with their outline paths and inside labels', () => {
    const svg = renderDiagramSvg(model, { legend: false });
    const di = model.shapeDi['Decision_fc'].bounds;
    expect(svg).toContain(
      `d="${flowShapePath('decision', di.width, di.height)}"`,
    );
    expect(svg).toContain('>Belge</text>');
    expect(svg).toContain('>Henkaten aç</text>');
  });

  it('applies the flowchart line styles and the label position', () => {
    const svg = renderDiagramSvg(model, { legend: false });
    expect(svg).toContain('stroke-dasharray="8 5" marker-end');
    expect(svg).toContain('stroke-dasharray="2 4" marker-end');
    expect(svg).toContain('>HAYIR</text>');
  });

  it('renders the phase headers above the pool and grows the viewBox to include them', () => {
    const svg = renderDiagramSvg(model, { legend: false });
    expect(svg).toContain('>1. Açılış</text>');
    expect(svg).toContain('>2. Kontrol Maddeleri</text>');
    const pool = model.shapeDi['Participant_fc'].bounds;
    const [, y] = viewBox(svg);
    expect(y).toBeLessThanOrEqual(pool.y - 36 - 20);
  });

  it('draws the legend band when the diagram enables it, with localized labels', () => {
    const svg = renderDiagramSvg(model, {
      legendLabels: {
        title: 'Lejant',
        start: 'Başlangıç',
        end: 'Bitiş',
        shapes: {
          terminator: 'Başlangıç ve bitiş',
          process: 'İşlem',
          decision: 'Karar',
          data: 'Veri girişi',
          document: 'Bilgi çıkışı',
          manual: 'Elle işlem',
          junction: 'Birleşme / ayrılma',
          note: 'Not',
        },
        lines: {
          solid: 'Akış / evet',
          dashed: 'Hayır çıkışı / geri dönüş',
          dotted: 'Referans',
        },
      },
    });
    expect(svg).toContain('aria-label="Lejant"');
    expect(svg).toContain('>Karar</text>');
    expect(svg).toContain('>Hayır çıkışı / geri dönüş</text>');
    expect(renderDiagramSvg(model, { legend: false })).not.toContain(
      'aria-label="Lejant"',
    );
  });

  it('tints lanes with their DI fill', () => {
    const tinted: BpmnDiagram = {
      ...model,
      shapeDi: {
        ...model.shapeDi,
        Lane_gl: { ...model.shapeDi['Lane_gl'], fill: '#e0f2f1' },
      },
    };
    expect(renderDiagramSvg(tinted, { legend: false })).toContain(
      'fill="#e0f2f1"',
    );
  });

  it('leaves plain BPMN exports unchanged (no legend, no phases)', () => {
    const svg = renderDiagramSvg(DEMO_EXPECTED_MODEL);
    expect(svg).toContain('viewBox="132 20 444 240"');
    expect(svg).not.toContain('<g transform');
  });
});
