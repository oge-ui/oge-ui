import {
  BPMN_LOGO_FETCH_TIMEOUT_MS,
  BPMN_LOGO_MAX_BYTES,
  inlineBpmnLogoUrl,
  isSafeBpmnLogoUrl,
  renderDiagramSvg,
} from './svg-export';
import { DEMO_EXPECTED_MODEL } from './xml-fixtures';

const LOGO = 'data:image/png;base64,iVBORw0KGgo=';

describe('renderDiagramSvg — branding', () => {
  it('prints the OGE UI mark by default, without growing the viewBox', () => {
    const svg = renderDiagramSvg(DEMO_EXPECTED_MODEL);
    expect(svg).toContain('aria-label="OGE UI"');
    expect(svg).toContain('viewBox="132 20 444 240"');
  });

  it('drops the mark only when ogeMark is false', () => {
    expect(
      renderDiagramSvg(DEMO_EXPECTED_MODEL, { branding: { ogeMark: false } }),
    ).not.toContain('aria-label="OGE UI"');
  });

  it('prints the company logo and title in a header band above the diagram', () => {
    const svg = renderDiagramSvg(DEMO_EXPECTED_MODEL, {
      branding: { logoUrl: LOGO, title: 'ONLINE HENKATEN — ALGORİTMA' },
    });
    expect(svg).toContain(`<image href="${LOGO}"`);
    expect(svg).toContain('>ONLINE HENKATEN — ALGORİTMA</text>');
    expect(svg).toContain('aria-label="OGE UI"');
    const y = Number(/viewBox="-?\d+ (-?\d+)/.exec(svg)?.[1]);
    expect(y).toBeLessThan(20 - 48);
  });

  it('ignores unsafe logo URLs', () => {
    const svg = renderDiagramSvg(DEMO_EXPECTED_MODEL, {
      branding: { logoUrl: 'javascript:alert(1)' },
    });
    expect(svg).not.toContain('<image');
    expect(svg).not.toContain('javascript:');
  });

  it('escapes the title', () => {
    const svg = renderDiagramSvg(DEMO_EXPECTED_MODEL, {
      branding: { title: '<script>x</script>' },
    });
    expect(svg).not.toContain('<script>');
    expect(svg).toContain('&lt;script&gt;');
  });
});

describe('logo URL helpers', () => {
  it.each([
    [LOGO, true],
    ['data:image/svg+xml;base64,PHN2Zz4=', true],
    ['https://example.com/logo.png', true],
    ['data:text/html;base64,PGgxPg==', false],
    ['javascript:alert(1)', false],
    ['//example.com/logo.png', false],
    [undefined, false],
  ])('isSafeBpmnLogoUrl(%s) = %s', (url, expected) => {
    expect(isSafeBpmnLogoUrl(url)).toBe(expected);
  });

  it('passes data URLs through and inlines fetched images', async () => {
    expect(await inlineBpmnLogoUrl(LOGO)).toBe(LOGO);
    const fetcher = async () =>
      new Response(new Uint8Array([137, 80, 78, 71]), {
        headers: { 'content-type': 'image/png' },
      });
    expect(await inlineBpmnLogoUrl('https://x.test/l.png', fetcher)).toBe(
      'data:image/png;base64,iVBORw==',
    );
  });

  it('omits a logo that is too large or never arrives', async () => {
    const huge = async () =>
      new Response(new Uint8Array(4), {
        headers: {
          'content-type': 'image/png',
          'content-length': String(BPMN_LOGO_MAX_BYTES + 1),
        },
      });
    expect(await inlineBpmnLogoUrl('https://x.test/l', huge)).toBeUndefined();
    vi.useFakeTimers();
    try {
      let aborted = false;
      const hanging = (_url: string, init?: RequestInit) =>
        new Promise<Response>(() => {
          init?.signal?.addEventListener('abort', () => (aborted = true));
        });
      const pending = inlineBpmnLogoUrl('https://x.test/l', hanging);
      await vi.advanceTimersByTimeAsync(BPMN_LOGO_FETCH_TIMEOUT_MS);
      expect(await pending).toBeUndefined();
      expect(aborted).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it('omits the logo on a non-image response or a network failure', async () => {
    const html = async () =>
      new Response('<h1>', { headers: { 'content-type': 'text/html' } });
    expect(await inlineBpmnLogoUrl('https://x.test/l', html)).toBeUndefined();
    const broken = async () => {
      throw new Error('offline');
    };
    expect(await inlineBpmnLogoUrl('https://x.test/l', broken)).toBeUndefined();
  });
});
