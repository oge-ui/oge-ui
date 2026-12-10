import { demoSource } from '../../shared/demo-source';

/**
 * A small but complete order process — start → user task → gateway → two end
 * events, with full BPMN DI. Fed to the live import/export and read-only
 * demos; a deliberate plain-string fragment (data, not a component).
 */
export const SAMPLE_BPMN_XML = `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" xmlns:di="http://www.omg.org/spec/DD/20100524/DI" id="Definitions_order" targetNamespace="http://ogeui.com/bpmn">
  <bpmn:process id="Process_order" isExecutable="false">
    <bpmn:startEvent id="Start_1" name="Order received" />
    <bpmn:userTask id="Task_review" name="Review order" />
    <bpmn:exclusiveGateway id="Gateway_ok" name="Approved?" default="Flow_no" />
    <bpmn:endEvent id="End_ship" name="Shipped" />
    <bpmn:endEvent id="End_reject" name="Rejected" />
    <bpmn:sequenceFlow id="Flow_start" sourceRef="Start_1" targetRef="Task_review" />
    <bpmn:sequenceFlow id="Flow_review" sourceRef="Task_review" targetRef="Gateway_ok" />
    <bpmn:sequenceFlow id="Flow_yes" name="yes" sourceRef="Gateway_ok" targetRef="End_ship" />
    <bpmn:sequenceFlow id="Flow_no" name="no" sourceRef="Gateway_ok" targetRef="End_reject" />
  </bpmn:process>
  <bpmndi:BPMNDiagram id="BPMNDiagram_1">
    <bpmndi:BPMNPlane id="BPMNPlane_1" bpmnElement="Process_order">
      <bpmndi:BPMNShape id="Start_1_di" bpmnElement="Start_1">
        <dc:Bounds x="160" y="218" width="36" height="36" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="Task_review_di" bpmnElement="Task_review">
        <dc:Bounds x="260" y="196" width="100" height="80" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="Gateway_ok_di" bpmnElement="Gateway_ok">
        <dc:Bounds x="420" y="211" width="50" height="50" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="End_ship_di" bpmnElement="End_ship">
        <dc:Bounds x="530" y="158" width="36" height="36" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="End_reject_di" bpmnElement="End_reject">
        <dc:Bounds x="530" y="278" width="36" height="36" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNEdge id="Flow_start_di" bpmnElement="Flow_start">
        <di:waypoint x="196" y="236" />
        <di:waypoint x="260" y="236" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_review_di" bpmnElement="Flow_review">
        <di:waypoint x="360" y="236" />
        <di:waypoint x="420" y="236" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_yes_di" bpmnElement="Flow_yes">
        <di:waypoint x="445" y="211" />
        <di:waypoint x="445" y="176" />
        <di:waypoint x="530" y="176" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_no_di" bpmnElement="Flow_no">
        <di:waypoint x="445" y="261" />
        <di:waypoint x="445" y="296" />
        <di:waypoint x="530" y="296" />
      </bpmndi:BPMNEdge>
    </bpmndi:BPMNPlane>
  </bpmndi:BPMNDiagram>
</bpmn:definitions>
`;

export const GETTING_STARTED_SNIPPET = demoSource({
  use: { '@oge-ui/bpmn': ['OgeBpmnEditor'] },
  types: { '@oge-ui/bpmn': ['OgeBpmnElementsChangedEvent'] },
  template: `<oge-bpmn-editor
  style="height: 480px"
  [(zoom)]="zoom"
  (elementsChanged)="onChanged($event)"
/>`,
  body: `// two-way zoom model: wheel zooming writes it back
protected readonly zoom = signal(1);

// fires on every command, undo/redo, import and newDiagram()
protected onChanged(event: OgeBpmnElementsChangedEvent): void {
  console.log(event.source, event.label);
}`,
});

export const IMPORT_EXPORT_SNIPPET = demoSource({
  use: { '@oge-ui/bpmn': ['OgeBpmnEditor'] },
  types: { '@oge-ui/bpmn': ['BpmnImportWarning', 'OgeBpmnImportEvent'] },
  template: `<oge-bpmn-editor #editor style="height: 420px" (importCompleted)="onImport($event)" />
<textarea [value]="xml()" (input)="xml.set($any($event.target).value)"></textarea>
<button type="button" (click)="importXml()">Import</button>
<button type="button" (click)="exportXml()">Export</button>`,
  body: `private readonly editor = viewChild.required(OgeBpmnEditor);

protected readonly xml = signal(SAMPLE_BPMN_XML);
protected readonly warnings = signal<readonly BpmnImportWarning[]>([]);

protected importXml(): void {
  // resolves with { model, warnings, error? }; a fatal parse
  // error leaves the current diagram untouched
  void this.editor().importXml(this.xml());
}

protected exportXml(): void {
  // deterministic BPMN 2.0 XML — same model, same bytes
  this.xml.set(this.editor().exportXml());
}

protected onImport(event: OgeBpmnImportEvent): void {
  this.warnings.set(event.warnings);
}`,
  before: `const SAMPLE_BPMN_XML = \`<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" ...>
  <bpmn:process id="Process_order">
    <bpmn:startEvent id="Start_1" name="Order received" />
    <bpmn:userTask id="Task_review" name="Review order" />
    <bpmn:exclusiveGateway id="Gateway_ok" name="Approved?" default="Flow_no" />
    <!-- ... end events, sequence flows and BPMN DI shapes/edges ... -->
  </bpmn:process>
</bpmn:definitions>\`;`,
});

export const READONLY_SNIPPET = demoSource({
  use: { '@oge-ui/bpmn': ['OgeBpmnEditor'] },
  template: `<oge-bpmn-editor #viewer style="height: 360px" [readOnly]="true" />`,
  body: `private readonly viewer = viewChild.required(OgeBpmnEditor);

constructor() {
  // load the diagram once the view exists; readOnly blocks every
  // mutation (palette, context pad, keyboard editing, drags) but
  // keeps selection, pan, zoom and the accessible reading order
  afterNextRender(() => {
    void this.viewer().importXml(PROCESS_XML);
  });
}`,
  before: `declare const PROCESS_XML: string; // e.g. fetched from your API`,
});

export const CONFIG_SNIPPET = demoSource({
  use: { '@oge-ui/bpmn': ['OgeBpmnEditor'] },
  helpers: { '@oge-ui/bpmn': ['provideOgeBpmnConfig'] },
  types: { '@oge-ui/bpmn': ['OgeBpmnMessages'] },
  template: `<!-- per-instance override via the [messages] input -->
<oge-bpmn-editor style="height: 420px" [messages]="turkish" />`,
  body: `// paletteLabels is a full record — every palette entry gets its label
protected readonly turkish: Partial<OgeBpmnMessages> = {
  canvasLabel: 'BPMN diyagram editörü',
  canvasHint: 'Diyagramdan çıkmak için Escape sonra Tab',
  emptyText: 'Boş diyagram — paletten bir öğe seçin',
  paletteLabel: 'Öğe paleti',
  paletteLabels: {
    startEvent: 'Başlangıç olayı',
    endEvent: 'Bitiş olayı',
    intermediateThrowEvent: 'Ara fırlatma olayı',
    intermediateCatchEvent: 'Ara yakalama olayı',
    boundaryEvent: 'Sınır olayı',
    task: 'Görev',
    userTask: 'Kullanıcı görevi',
    serviceTask: 'Servis görevi',
    scriptTask: 'Betik görevi',
    callActivity: 'Çağrı aktivitesi',
    subProcess: 'Alt süreç',
    eventSubProcess: 'Olay alt süreci',
    transaction: 'İşlem',
    exclusiveGateway: 'Dışlayıcı geçit',
    parallelGateway: 'Paralel geçit',
    dataObject: 'Veri nesnesi',
    dataStore: 'Veri deposu',
    group: 'Grup',
    pool: 'Havuz',
    textAnnotation: 'Metin notu',
  },
};`,
  after: `// or app-scoped defaults (merged over the built-ins):
export const appConfig = {
  providers: [
    provideOgeBpmnConfig({
      gridSize: 20, // placement + arrow-key step
      snapThreshold: 8, // neighbor-alignment snapping
      zoomMin: 0.5,
      zoomMax: 2,
      autoSaveDebounceMs: 1000, // diagramChanged settle time (0 = sync)
      colorPresets: ['#fee2e2', '#dcfce7', '#dbeafe'], // panel fill swatches
      messages: { emptyText: 'Boş diyagram — paletten bir öğe seçin' },
    }),
  ],
};`,
});

export const AUTOSAVE_SNIPPET = demoSource({
  use: { '@oge-ui/bpmn': ['OgeBpmnEditor'] },
  types: { '@oge-ui/bpmn': ['OgeBpmnDiagramChangedEvent'] },
  template: `<oge-bpmn-editor
  #editor
  style="height: 420px"
  (diagramChanged)="onDiagramChanged($event)"
/>
<button type="button" (click)="restore()">Restore last save</button>`,
  body: `private readonly editor = viewChild.required(OgeBpmnEditor);

// fires once per settled change (autoSaveDebounceMs, default 500ms),
// with the diagram already serialized to both JSON and XML — no
// exportJson() call needed and never mid-drag
protected onDiagramChanged(event: OgeBpmnDiagramChangedEvent): void {
  if (event.source === 'import' || event.source === 'new') return;
  localStorage.setItem('diagram', JSON.stringify(event.json));
  this.editor().markSaved();
}

protected restore(): void {
  const raw = localStorage.getItem('diagram');
  if (raw === null) return;
  // structural validation — a broken envelope never clobbers the canvas
  const { error } = this.editor().importJson(JSON.parse(raw));
  if (error !== undefined) console.warn(error);
}`,
});

export const OVERLAYS_SNIPPET = demoSource({
  use: { '@oge-ui/bpmn': ['OgeBpmnEditor'] },
  template: `<oge-bpmn-editor #editor style="height: 420px" />
<button type="button" (click)="addBadge()">Add badge</button>
<button type="button" (click)="clearBadges()">Clear</button>`,
  body: `private readonly editor = viewChild.required(OgeBpmnEditor);
private count = 0;

// attach a count bubble to the selected element; the badge tracks it
// through pan, zoom and model changes, hides while the element is
// gone and returns the handle for removeOverlay()
protected addBadge(): void {
  const [id] = this.editor().getSelection();
  if (id === undefined) return;
  this.editor().addOverlay({
    elementId: id,
    // rendered through Angular's sanitizing [innerHTML]
    html: '<span class="badge">' + ++this.count + '</span>',
    position: 'top-right',
    offset: { x: 4, y: -4 },
  });
}

protected clearBadges(): void {
  this.editor().clearOverlays(); // or clearOverlays(elementId)
}`,
});

/**
 * A complete flowchart-profile sample — one pool with two lanes and two phase
 * columns, a decision with Yes / No branches, a dashed No back-edge, a dotted
 * "1/hour" edge, a note and the legend switched on. Every flowchart detail is
 * an `oge:` attribute or the `<oge:flowchart>` extension element, so the file
 * stays valid BPMN 2.0. Fed to the live flowchart and export demos.
 */
export const SAMPLE_FLOWCHART_XML = `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" xmlns:di="http://www.omg.org/spec/DD/20100524/DI" xmlns:oge="http://ogeui.com/schema/bpmn/flowchart/1.0" id="Definitions_change" targetNamespace="http://ogeui.com/bpmn">
  <bpmn:collaboration id="Collaboration_change">
    <bpmn:participant id="Pool_change" name="Change request" processRef="Process_change" />
  </bpmn:collaboration>
  <bpmn:process id="Process_change" isExecutable="false">
    <bpmn:extensionElements>
      <oge:flowchart profile="flowchart">
        <oge:phases poolRef="Pool_change" headerHeight="36">
          <oge:phase id="Phase_request" name="1. Request" width="420" />
          <oge:phase id="Phase_review" name="2. Review" width="480" />
        </oge:phases>
        <oge:legend visible="true" position="top" />
      </oge:flowchart>
    </bpmn:extensionElements>
    <bpmn:laneSet id="LaneSet_change">
      <bpmn:lane id="Lane_requester" name="Requester">
        <bpmn:flowNodeRef>Start_submit</bpmn:flowNodeRef>
        <bpmn:flowNodeRef>Input_part</bpmn:flowNodeRef>
        <bpmn:flowNodeRef>Decision_docs</bpmn:flowNodeRef>
        <bpmn:flowNodeRef>Doc_record</bpmn:flowNodeRef>
      </bpmn:lane>
      <bpmn:lane id="Lane_quality" name="Quality">
        <bpmn:flowNodeRef>Manual_attach</bpmn:flowNodeRef>
        <bpmn:flowNodeRef>End_approved</bpmn:flowNodeRef>
      </bpmn:lane>
    </bpmn:laneSet>
    <bpmn:startEvent id="Start_submit" name="Submit change" oge:shape="terminator" />
    <bpmn:task id="Input_part" name="Enter part number" oge:shape="data" />
    <bpmn:exclusiveGateway id="Decision_docs" name="Documents complete?" oge:shape="decision" />
    <bpmn:task id="Doc_record" name="Write change record" oge:shape="document" />
    <bpmn:task id="Manual_attach" name="Attach documents" oge:shape="manual" />
    <bpmn:endEvent id="End_approved" name="Change approved" oge:shape="terminator" />
    <bpmn:textAnnotation id="Note_reminder" oge:shape="note">
      <bpmn:text>Re-checked every hour</bpmn:text>
    </bpmn:textAnnotation>
    <bpmn:association id="Assoc_reminder" sourceRef="Note_reminder" targetRef="Manual_attach" />
    <bpmn:sequenceFlow id="Flow_submit" sourceRef="Start_submit" targetRef="Input_part" />
    <bpmn:sequenceFlow id="Flow_check" sourceRef="Input_part" targetRef="Decision_docs" />
    <bpmn:sequenceFlow id="Flow_yes" name="Yes" sourceRef="Decision_docs" targetRef="Doc_record" />
    <bpmn:sequenceFlow id="Flow_no" name="No" sourceRef="Decision_docs" targetRef="Manual_attach" oge:lineStyle="dashed" oge:labelPosition="0.2" />
    <bpmn:sequenceFlow id="Flow_recheck" name="1/hour" sourceRef="Manual_attach" targetRef="Input_part" oge:lineStyle="dotted" />
    <bpmn:sequenceFlow id="Flow_done" sourceRef="Doc_record" targetRef="End_approved" />
  </bpmn:process>
  <bpmndi:BPMNDiagram id="BPMNDiagram_change">
    <bpmndi:BPMNPlane id="BPMNPlane_change" bpmnElement="Collaboration_change">
      <bpmndi:BPMNShape id="Pool_change_di" bpmnElement="Pool_change" isHorizontal="true">
        <dc:Bounds x="100" y="120" width="930" height="360" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="Lane_requester_di" bpmnElement="Lane_requester" isHorizontal="true">
        <dc:Bounds x="130" y="120" width="900" height="180" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="Lane_quality_di" bpmnElement="Lane_quality" isHorizontal="true">
        <dc:Bounds x="130" y="300" width="900" height="180" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="Start_submit_di" bpmnElement="Start_submit">
        <dc:Bounds x="150" y="190" width="120" height="40" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="Input_part_di" bpmnElement="Input_part">
        <dc:Bounds x="310" y="180" width="140" height="60" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="Decision_docs_di" bpmnElement="Decision_docs">
        <dc:Bounds x="600" y="165" width="150" height="90" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="Doc_record_di" bpmnElement="Doc_record">
        <dc:Bounds x="800" y="175" width="140" height="70" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="Manual_attach_di" bpmnElement="Manual_attach">
        <dc:Bounds x="310" y="360" width="140" height="60" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="End_approved_di" bpmnElement="End_approved">
        <dc:Bounds x="810" y="370" width="120" height="40" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="Note_reminder_di" bpmnElement="Note_reminder">
        <dc:Bounds x="150" y="365" width="130" height="50" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNEdge id="Assoc_reminder_di" bpmnElement="Assoc_reminder">
        <di:waypoint x="280" y="390" />
        <di:waypoint x="310" y="390" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_submit_di" bpmnElement="Flow_submit">
        <di:waypoint x="270" y="210" />
        <di:waypoint x="310" y="210" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_check_di" bpmnElement="Flow_check">
        <di:waypoint x="450" y="210" />
        <di:waypoint x="600" y="210" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_yes_di" bpmnElement="Flow_yes">
        <di:waypoint x="750" y="210" />
        <di:waypoint x="800" y="210" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_no_di" bpmnElement="Flow_no">
        <di:waypoint x="675" y="255" />
        <di:waypoint x="675" y="390" />
        <di:waypoint x="450" y="390" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_recheck_di" bpmnElement="Flow_recheck">
        <di:waypoint x="380" y="360" />
        <di:waypoint x="380" y="240" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_done_di" bpmnElement="Flow_done">
        <di:waypoint x="870" y="245" />
        <di:waypoint x="870" y="370" />
      </bpmndi:BPMNEdge>
    </bpmndi:BPMNPlane>
  </bpmndi:BPMNDiagram>
</bpmn:definitions>
`;

export const FLOWCHART_SNIPPET = demoSource({
  use: { '@oge-ui/bpmn': ['OgeBpmnEditor'] },
  template: `<!-- flowchart palette, phase columns, legend, shape + line style panel -->
<oge-bpmn-editor #editor style="height: 520px" profile="flowchart" [lint]="true" />`,
  body: `private readonly editor = viewChild.required(OgeBpmnEditor);

constructor() {
  // shapes, line styles, phases and the legend live in oge: attributes and
  // an <oge:flowchart> extension element — the file stays valid BPMN 2.0
  afterNextRender(() => {
    void this.editor().importXml(FLOWCHART_XML);
  });
}`,
  before: `const FLOWCHART_XML = \`<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL"
  xmlns:oge="http://ogeui.com/schema/bpmn/flowchart/1.0" ...>
  <bpmn:collaboration id="Collaboration_change">
    <bpmn:participant id="Pool_change" name="Change request" processRef="Process_change" />
  </bpmn:collaboration>
  <bpmn:process id="Process_change">
    <bpmn:extensionElements>
      <oge:flowchart profile="flowchart">
        <oge:phases poolRef="Pool_change" headerHeight="36">
          <oge:phase id="Phase_request" name="1. Request" width="420" />
          <oge:phase id="Phase_review" name="2. Review" width="480" />
        </oge:phases>
        <oge:legend visible="true" position="top" />
      </oge:flowchart>
    </bpmn:extensionElements>
    <!-- lanes "Requester" and "Quality" ... -->
    <bpmn:startEvent id="Start_submit" name="Submit change" oge:shape="terminator" />
    <bpmn:task id="Input_part" name="Enter part number" oge:shape="data" />
    <bpmn:exclusiveGateway id="Decision_docs" name="Documents complete?" oge:shape="decision" />
    <bpmn:task id="Manual_attach" name="Attach documents" oge:shape="manual" />
    <bpmn:sequenceFlow id="Flow_yes" name="Yes" sourceRef="Decision_docs" targetRef="Doc_record" />
    <bpmn:sequenceFlow id="Flow_no" name="No" sourceRef="Decision_docs" targetRef="Manual_attach"
      oge:lineStyle="dashed" />
    <bpmn:sequenceFlow id="Flow_recheck" name="1/hour" sourceRef="Manual_attach" targetRef="Input_part"
      oge:lineStyle="dotted" />
    <!-- ... document, end terminator, note and BPMN DI shapes/edges ... -->
  </bpmn:process>
</bpmn:definitions>\`;`,
});

export const EXPORT_BRANDING_SNIPPET = demoSource({
  use: { '@oge-ui/bpmn': ['OgeBpmnEditor'] },
  template: `<oge-bpmn-editor
  #editor
  style="height: 360px"
  profile="flowchart"
  brandLogoUrl="https://example.com/logo.png"
/>
<button type="button" (click)="download()">Download PNG</button>`,
  body: `private readonly editor = viewChild.required(OgeBpmnEditor);

protected async download(): Promise<void> {
  // header band: company logo (brandLogoUrl, or logoUrl per export) and a
  // title; the OGE UI mark sits bottom-right unless showBranding is false.
  // data: and http(s) logos only — PNG export inlines an http(s) logo first.
  const png = await this.editor().exportPng({
    title: 'Change request',
    logoHeight: 28,
    pixelRatio: 2,
  });
  if (png === null) return; // no canvas (server rendering)
  const link = document.createElement('a');
  link.href = URL.createObjectURL(png);
  link.download = 'change-request.png';
  link.click();
  URL.revokeObjectURL(link.href);
}`,
  after: `// the same options shape the SVG export:
// editor.exportSvg({ title: 'Change request', logoUrl: 'data:image/png;base64,...' })`,
});
