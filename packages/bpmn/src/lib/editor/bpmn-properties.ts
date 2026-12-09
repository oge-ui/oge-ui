import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  TemplateRef,
  ViewEncapsulation,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  OGE_DEFAULT_BPMN_COLOR_PRESETS,
  addLaneCommand,
  bpmnListCellLabel,
  bpmnListRemoveLabel,
  bpmnListWithCell,
  bpmnListWithRow,
  bpmnListWithout,
  fillBpmnMessages,
  bpmnClearColorsCommand,
  bpmnColorInputValue,
  bpmnCompensationCommand,
  bpmnDefaultFlowCommand,
  bpmnFieldKey,
  bpmnLaneNameLabel,
  bpmnMarkerCommand,
  bpmnPresetCommand,
  bpmnPresetLabel,
  bpmnRemoveLaneLabel,
  buildBpmnPropertiesModel,
  morphNodeCommand,
  movePhaseCommand,
  removeLaneCommand,
  removePhasesCommand,
  renamePhaseCommand,
  resizePhaseCommand,
  renameLaneCommand,
  setBoundaryInterruptingCommand,
  setCalledElementCommand,
  setConditionCommand,
  setEdgeStyleCommand,
  setElementColorsCommand,
  setEventDefinitionCommand,
  setFlowShapeCommand,
  setLegendCommand,
  toggleSubProcessCollapseCommand,
  updateLabelCommand,
  updateProcessCommand,
  type BpmnCommand,
  type BpmnDiagram,
  type BpmnEventDefinitionKind,
  type BpmnFlowNodeType,
  type BpmnFlowShape,
  type BpmnFlowchartPropertiesView,
  type BpmnLineStyle,
  type BpmnLoopMarker,
  type BpmnPropertiesView,
  type BpmnSequenceFlow,
  type OgeBpmnListColumn,
  type OgeBpmnListRow,
  type OgeBpmnMessages,
  type OgeBpmnPropertiesEntry,
  type OgeBpmnPropertiesGroup,
  type OgeBpmnPropertiesValue,
} from '@oge-ui/bpmn-engine';

type PropertiesView = BpmnPropertiesView;

let nextUid = 0;

/** Template context of a custom properties entry (`[ogeBpmnPropertiesEntry]`). */
export interface OgeBpmnPropertiesEntryContext {
  /** The entry the provider returned. */
  readonly $implicit: OgeBpmnPropertiesEntry;
  readonly entry: OgeBpmnPropertiesEntry;
  /** Commits a value through the entry's `set` (one undoable command). */
  readonly commit: (value: OgeBpmnPropertiesValue) => void;
  /** The DOM id the entry's label points at. */
  readonly inputId: string;
}

/**
 * Draws a `custom` properties entry whose id matches:
 *
 * ```html
 * <oge-bpmn-editor [propertiesProviders]="providers">
 *   <ng-template ogeBpmnPropertiesEntry="sla" let-entry let-commit="commit">
 *     <input type="range" [value]="entry.value" (change)="commit($any($event.target).value)" />
 *   </ng-template>
 * </oge-bpmn-editor>
 * ```
 */
@Directive({ selector: 'ng-template[ogeBpmnPropertiesEntry]' })
export class OgeBpmnPropertiesEntryTemplate {
  /** The id of the custom entry this template draws. */
  readonly ogeBpmnPropertiesEntry = input.required<string>();
  readonly template =
    inject<TemplateRef<OgeBpmnPropertiesEntryContext>>(TemplateRef);

  static ngTemplateContextGuard(
    _dir: OgeBpmnPropertiesEntryTemplate,
    _ctx: unknown,
  ): _ctx is OgeBpmnPropertiesEntryContext {
    return true;
  }
}

/**
 * Internal, dependency-free properties panel rendered by `OgeBpmnEditor` as a
 * right-side region. Shows process properties when nothing is selected, the
 * editable fields of a single selected element, or a count summary for a
 * multi-selection. Every commit goes through an engine command emitted via
 * `commandRequested`, so each field change is individually undoable; Escape
 * inside a field reverts it to the model value without committing.
 */
@Component({
  selector: 'oge-bpmn-properties',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  imports: [NgTemplateOutlet],
  styleUrl: './bpmn-properties.scss',
  host: {
    class: 'oge-bpmn-properties',
    role: 'region',
    // Composite name keeps sibling editors' panels distinguishable
    // (axe landmark-unique); tabindex makes the scrollable region
    // keyboard-reachable (axe scrollable-region-focusable).
    '[attr.aria-label]': 'regionLabel()',
    tabindex: '0',
  },
  template: `
    @switch (view().kind) {
      @case ('process') {
        <h3 class="oge-bpmn-props-heading">{{ msg().processHeading }}</h3>
        <div class="oge-bpmn-props-field">
          <span class="oge-bpmn-props-label">{{ msg().id }}</span>
          <span class="oge-bpmn-props-id">{{ diagram().processId }}</span>
        </div>
        <div class="oge-bpmn-props-field">
          <label class="oge-bpmn-props-label" [for]="uid + '-pname'">
            {{ msg().name }}
          </label>
          <input
            [id]="uid + '-pname'"
            class="oge-bpmn-props-input"
            type="text"
            [value]="diagram().processName ?? ''"
            (change)="onProcessName($event)"
            (keydown)="onFieldKeydown($event, diagram().processName ?? '')"
          />
        </div>
        <label class="oge-bpmn-props-check">
          <input
            type="checkbox"
            [checked]="diagram().isExecutable"
            (change)="onExecutable($event)"
          />
          {{ msg().executable }}
        </label>
      }
      @case ('multi') {
        <p class="oge-bpmn-props-summary">{{ multiSummary() }}</p>
      }
      @case ('node') {
        <h3 class="oge-bpmn-props-heading">{{ nodeView().typeName }}</h3>
        <div class="oge-bpmn-props-field">
          <span class="oge-bpmn-props-label">{{ msg().id }}</span>
          <span class="oge-bpmn-props-id">{{ nodeView().node.id }}</span>
        </div>
        <div class="oge-bpmn-props-field">
          <label class="oge-bpmn-props-label" [for]="uid + '-name'">
            {{ msg().name }}
          </label>
          <input
            [id]="uid + '-name'"
            class="oge-bpmn-props-input"
            type="text"
            [value]="nodeView().node.name ?? ''"
            (change)="onName(nodeView().node.id, $event)"
            (keydown)="onFieldKeydown($event, nodeView().node.name ?? '')"
          />
        </div>
        @if (morphView(); as mv) {
          <div class="oge-bpmn-props-field">
            <label class="oge-bpmn-props-label" [for]="uid + '-type'">
              {{ msg().typeLabel }}
            </label>
            <select
              [id]="uid + '-type'"
              class="oge-bpmn-props-input oge-bpmn-props-select"
              (change)="onMorph(nodeView().node.id, $event)"
            >
              @for (option of mv.options; track option.type) {
                <option
                  [value]="option.type"
                  [selected]="option.type === mv.current"
                  [attr.selected]="option.type === mv.current ? '' : null"
                  [disabled]="option.disabled"
                  [attr.title]="option.reason"
                >
                  {{ option.label }}
                </option>
              }
            </select>
          </div>
        }
        @if (eventDefView(); as ev) {
          <div class="oge-bpmn-props-field">
            <label class="oge-bpmn-props-label" [for]="uid + '-evdef'">
              {{ msg().eventDefinition }}
            </label>
            <select
              [id]="uid + '-evdef'"
              class="oge-bpmn-props-input oge-bpmn-props-select oge-bpmn-props-eventdef"
              (change)="onEventDefinition(ev.id, $event)"
            >
              <option
                value=""
                [selected]="ev.current === null"
                [attr.selected]="ev.current === null ? '' : null"
              >
                {{ msg().noneOption }}
              </option>
              @for (kind of ev.kinds; track kind) {
                <option
                  [value]="kind"
                  [selected]="kind === ev.current"
                  [attr.selected]="kind === ev.current ? '' : null"
                >
                  {{ msg().eventDefinitionNames[kind] }}
                </option>
              }
            </select>
          </div>
        }
        @if (boundaryView(); as bv) {
          <label class="oge-bpmn-props-check">
            <input
              type="checkbox"
              class="oge-bpmn-props-interrupting"
              [checked]="bv.interrupting"
              (change)="onInterrupting(bv.id, $event)"
            />
            {{ msg().interrupting }}
          </label>
        }
        @if (subProcessView(); as sv) {
          <label class="oge-bpmn-props-check">
            <input
              type="checkbox"
              class="oge-bpmn-props-collapsed"
              [checked]="sv.collapsed"
              (change)="onCollapsed(sv.id, $event)"
            />
            {{ msg().collapsed }}
          </label>
        }
        @if (calledElementView(); as cv) {
          <div class="oge-bpmn-props-field">
            <label class="oge-bpmn-props-label" [for]="uid + '-called'">
              {{ msg().calledElement }}
            </label>
            <input
              [id]="uid + '-called'"
              class="oge-bpmn-props-input oge-bpmn-props-called"
              type="text"
              [value]="cv.calledElement"
              (change)="onCalledElement(cv.id, $event)"
              (keydown)="onFieldKeydown($event, cv.calledElement)"
            />
          </div>
        }
        @if (markerView(); as mk) {
          <div class="oge-bpmn-props-field">
            <label class="oge-bpmn-props-label" [for]="uid + '-marker'">
              {{ msg().marker }}
            </label>
            <select
              [id]="uid + '-marker'"
              class="oge-bpmn-props-input oge-bpmn-props-select oge-bpmn-props-marker"
              (change)="onMarker(mk, $event)"
            >
              <option
                value=""
                [selected]="mk.loopMarker === null"
                [attr.selected]="mk.loopMarker === null ? '' : null"
              >
                {{ msg().noneOption }}
              </option>
              @for (marker of mk.loopKinds; track marker) {
                <option
                  [value]="marker"
                  [selected]="marker === mk.loopMarker"
                  [attr.selected]="marker === mk.loopMarker ? '' : null"
                >
                  {{ msg().markerNames[marker] }}
                </option>
              }
            </select>
          </div>
          <label class="oge-bpmn-props-check">
            <input
              type="checkbox"
              class="oge-bpmn-props-compensation"
              [checked]="mk.compensation"
              (change)="onForCompensation(mk, $event)"
            />
            {{ msg().forCompensation }}
          </label>
        }
      }
      @case ('annotation') {
        <div class="oge-bpmn-props-field">
          <label class="oge-bpmn-props-label" [for]="uid + '-text'">
            {{ msg().annotationText }}
          </label>
          <textarea
            [id]="uid + '-text'"
            class="oge-bpmn-props-input oge-bpmn-props-textarea"
            [value]="annotationView().node.text"
            (change)="onName(annotationView().node.id, $event)"
            (keydown)="onFieldKeydown($event, annotationView().node.text)"
          ></textarea>
        </div>
      }
      @case ('flow') {
        <div class="oge-bpmn-props-field">
          <span class="oge-bpmn-props-label">{{ msg().id }}</span>
          <span class="oge-bpmn-props-id">{{ flowView().edge.id }}</span>
        </div>
        <div class="oge-bpmn-props-field">
          <label class="oge-bpmn-props-label" [for]="uid + '-fname'">
            {{ msg().name }}
          </label>
          <input
            [id]="uid + '-fname'"
            class="oge-bpmn-props-input"
            type="text"
            [value]="flowView().edge.name ?? ''"
            (change)="onName(flowView().edge.id, $event)"
            (keydown)="onFieldKeydown($event, flowView().edge.name ?? '')"
          />
        </div>
        <div class="oge-bpmn-props-field">
          <label class="oge-bpmn-props-label" [for]="uid + '-cond'">
            {{ msg().condition }}
          </label>
          <textarea
            [id]="uid + '-cond'"
            class="oge-bpmn-props-input oge-bpmn-props-textarea"
            [value]="flowView().edge.conditionExpression ?? ''"
            (change)="onCondition(flowView().edge.id, $event)"
            (keydown)="
              onFieldKeydown($event, flowView().edge.conditionExpression ?? '')
            "
          ></textarea>
        </div>
        @if (flowView().canDefault) {
          <label class="oge-bpmn-props-check">
            <input
              type="checkbox"
              [checked]="flowView().isDefault"
              (change)="onDefaultFlow(flowView().edge, $event)"
            />
            {{ msg().defaultFlow }}
          </label>
        }
      }
      @case ('messageFlow') {
        <h3 class="oge-bpmn-props-heading">{{ messageFlowTypeName() }}</h3>
        <div class="oge-bpmn-props-field">
          <span class="oge-bpmn-props-label">{{ msg().id }}</span>
          <span class="oge-bpmn-props-id">{{ messageFlowView().edge.id }}</span>
        </div>
        <div class="oge-bpmn-props-field">
          <label class="oge-bpmn-props-label" [for]="uid + '-mfname'">
            {{ msg().name }}
          </label>
          <input
            [id]="uid + '-mfname'"
            class="oge-bpmn-props-input"
            type="text"
            [value]="messageFlowView().edge.name ?? ''"
            (change)="onName(messageFlowView().edge.id, $event)"
            (keydown)="
              onFieldKeydown($event, messageFlowView().edge.name ?? '')
            "
          />
        </div>
      }
      @case ('pool') {
        <h3 class="oge-bpmn-props-heading">{{ poolView().typeName }}</h3>
        <div class="oge-bpmn-props-field">
          <span class="oge-bpmn-props-label">{{ msg().id }}</span>
          <span class="oge-bpmn-props-id">{{ poolView().pool.id }}</span>
        </div>
        <div class="oge-bpmn-props-field">
          <label class="oge-bpmn-props-label" [for]="uid + '-poolname'">
            {{ msg().name }}
          </label>
          <input
            [id]="uid + '-poolname'"
            class="oge-bpmn-props-input"
            type="text"
            [value]="poolView().pool.name ?? ''"
            (change)="onName(poolView().pool.id, $event)"
            (keydown)="onFieldKeydown($event, poolView().pool.name ?? '')"
          />
        </div>
        <h3 class="oge-bpmn-props-heading">{{ msg().lanesHeading }}</h3>
        @for (lane of poolView().pool.lanes; track lane.id) {
          <div class="oge-bpmn-props-field oge-bpmn-props-lane">
            <input
              class="oge-bpmn-props-input oge-bpmn-props-lane-name"
              type="text"
              [value]="lane.name ?? ''"
              [attr.aria-label]="laneNameLabel(lane)"
              (change)="onLaneName(poolView().pool.id, lane.id, $event)"
              (keydown)="onFieldKeydown($event, lane.name ?? '')"
            />
            <button
              type="button"
              class="oge-bpmn-props-lane-remove"
              [attr.aria-label]="removeLaneLabel(lane)"
              [title]="removeLaneLabel(lane)"
              (click)="onRemoveLane(poolView().pool.id, lane.id)"
            >
              ×
            </button>
          </div>
        }
        @if (flowchartProfile()) {
          @for (lane of poolView().pool.lanes; track lane.id) {
            <div class="oge-bpmn-props-field oge-bpmn-props-lane-color">
              <label
                class="oge-bpmn-props-label"
                [for]="uid + '-lanefill-' + lane.id"
              >
                {{ fmsg().laneColor }} — {{ lane.name || lane.id }}
              </label>
              <input
                [id]="uid + '-lanefill-' + lane.id"
                class="oge-bpmn-props-color"
                type="color"
                [value]="colorValue(laneFill(lane.id), '#ffffff')"
                (change)="onColor([lane.id], 'fill', $event)"
              />
            </div>
          }
        }
        <button
          type="button"
          class="oge-bpmn-props-add-lane"
          (click)="onAddLane(poolView().pool.id)"
        >
          {{ msg().addLane }}
        </button>
      }
      @case ('other') {
        <h3 class="oge-bpmn-props-heading">{{ otherView().typeName }}</h3>
        <div class="oge-bpmn-props-field">
          <span class="oge-bpmn-props-label">{{ msg().id }}</span>
          <span class="oge-bpmn-props-id">{{ otherView().id }}</span>
        </div>
      }
    }
    @if (flowchart(); as fc) {
      @if (fc.shape || fc.edge || fc.phase || fc.legend) {
        <div
          class="oge-bpmn-props-group oge-bpmn-props-flowchart"
          role="group"
          [attr.aria-labelledby]="uid + '-fc'"
        >
          @if (fc.phase; as ph) {
            <h3 class="oge-bpmn-props-heading" [id]="uid + '-fc'">
              {{ fmsg().phase }}
            </h3>
            <div class="oge-bpmn-props-field">
              <label class="oge-bpmn-props-label" [for]="uid + '-phname'">
                {{ fmsg().phaseName }}
              </label>
              <input
                [id]="uid + '-phname'"
                class="oge-bpmn-props-input oge-bpmn-props-phase-name"
                type="text"
                [value]="ph.name"
                (change)="onPhaseName(ph.id, $event)"
                (keydown)="onFieldKeydown($event, ph.name)"
              />
            </div>
            <div class="oge-bpmn-props-field">
              <label class="oge-bpmn-props-label" [for]="uid + '-phwidth'">
                {{ fmsg().phaseWidth }}
              </label>
              <input
                [id]="uid + '-phwidth'"
                class="oge-bpmn-props-input oge-bpmn-props-phase-width"
                type="number"
                min="40"
                step="10"
                [value]="ph.width"
                (change)="onPhaseWidth(ph.id, $event)"
                (keydown)="onFieldKeydown($event, '' + ph.width)"
              />
            </div>
            <div class="oge-bpmn-props-row">
              <button
                type="button"
                class="oge-bpmn-props-btn oge-bpmn-props-phase-left"
                [disabled]="ph.index === 0"
                (click)="onPhaseMove(ph.id, ph.index - 1)"
              >
                {{ fmsg().phaseMoveLeft }}
              </button>
              <button
                type="button"
                class="oge-bpmn-props-btn oge-bpmn-props-phase-right"
                [disabled]="ph.index >= ph.count - 1"
                (click)="onPhaseMove(ph.id, ph.index + 1)"
              >
                {{ fmsg().phaseMoveRight }}
              </button>
            </div>
            <button
              type="button"
              class="oge-bpmn-props-clear oge-bpmn-props-phase-delete"
              (click)="onPhaseDelete(ph.id)"
            >
              {{ fmsg().phaseDelete }}
            </button>
          } @else {
            <h3 class="oge-bpmn-props-heading" [id]="uid + '-fc'">
              {{ fmsg().legend.title }}
            </h3>
          }
          @if (fc.shape; as sh) {
            <div class="oge-bpmn-props-field">
              <label class="oge-bpmn-props-label" [for]="uid + '-fcshape'">
                {{ fmsg().shape }}
              </label>
              <select
                [id]="uid + '-fcshape'"
                class="oge-bpmn-props-input oge-bpmn-props-select oge-bpmn-props-flow-shape"
                (change)="onFlowShape(sh.id, $event)"
              >
                @for (option of sh.options; track option.value) {
                  <option
                    [value]="option.value"
                    [selected]="option.value === sh.current"
                    [attr.selected]="option.value === sh.current ? '' : null"
                    [disabled]="option.disabled"
                  >
                    {{ option.label }}
                  </option>
                }
              </select>
            </div>
            @if (sh.terminator !== null) {
              <div class="oge-bpmn-props-field">
                <label class="oge-bpmn-props-label" [for]="uid + '-fcterm'">
                  {{ fmsg().terminatorKind }}
                </label>
                <select
                  [id]="uid + '-fcterm'"
                  class="oge-bpmn-props-input oge-bpmn-props-select oge-bpmn-props-terminator"
                  (change)="onTerminator(sh.id, $event)"
                >
                  <option
                    value="start"
                    [selected]="sh.terminator === 'start'"
                    [attr.selected]="sh.terminator === 'start' ? '' : null"
                  >
                    {{ fmsg().palette['flow:start'] }}
                  </option>
                  <option
                    value="end"
                    [selected]="sh.terminator === 'end'"
                    [attr.selected]="sh.terminator === 'end' ? '' : null"
                  >
                    {{ fmsg().palette['flow:end'] }}
                  </option>
                </select>
              </div>
            }
          }
          @if (fc.edge; as ed) {
            <div class="oge-bpmn-props-field">
              <label class="oge-bpmn-props-label" [for]="uid + '-fcline'">
                {{ fmsg().lineStyle }}
              </label>
              <select
                [id]="uid + '-fcline'"
                class="oge-bpmn-props-input oge-bpmn-props-select oge-bpmn-props-line-style"
                (change)="onLineStyle(ed.ids, $event)"
              >
                @for (style of fc.lineStyles; track style.value) {
                  <option
                    [value]="style.value"
                    [selected]="style.value === ed.lineStyle"
                    [attr.selected]="style.value === ed.lineStyle ? '' : null"
                  >
                    {{ style.label }}
                  </option>
                }
              </select>
            </div>
            @if (ed.hasLabel) {
              <div class="oge-bpmn-props-field">
                <label class="oge-bpmn-props-label" [for]="uid + '-fcpos'">
                  {{ fmsg().labelPosition }}
                </label>
                <input
                  [id]="uid + '-fcpos'"
                  class="oge-bpmn-props-range oge-bpmn-props-label-position"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  [value]="ed.labelPosition"
                  (change)="onLabelPosition(ed.ids, $event)"
                />
              </div>
            }
          }
          @if (fc.legend; as lg) {
            <label class="oge-bpmn-props-check">
              <input
                type="checkbox"
                class="oge-bpmn-props-legend-visible"
                [checked]="lg.visible"
                (change)="onLegendVisible($event)"
              />
              {{ fmsg().legendVisible }}
            </label>
            <div class="oge-bpmn-props-field">
              <label class="oge-bpmn-props-label" [for]="uid + '-fclegpos'">
                {{ fmsg().legendPosition }}
              </label>
              <select
                [id]="uid + '-fclegpos'"
                class="oge-bpmn-props-input oge-bpmn-props-select oge-bpmn-props-legend-position"
                (change)="onLegendPosition($event)"
              >
                <option
                  value="top"
                  [selected]="lg.position === 'top'"
                  [attr.selected]="lg.position === 'top' ? '' : null"
                >
                  {{ fmsg().legendTop }}
                </option>
                <option
                  value="bottom"
                  [selected]="lg.position === 'bottom'"
                  [attr.selected]="lg.position === 'bottom' ? '' : null"
                >
                  {{ fmsg().legendBottom }}
                </option>
              </select>
            </div>
          }
        </div>
      }
    }
    @for (group of groups(); track group.id) {
      <div
        class="oge-bpmn-props-group"
        [attr.data-group]="group.id"
        [attr.role]="group.label ? 'group' : null"
        [attr.aria-labelledby]="group.label ? uid + '-g-' + group.id : null"
      >
        @if (group.label) {
          <h3 class="oge-bpmn-props-heading" [id]="uid + '-g-' + group.id">
            {{ group.label }}
          </h3>
        }
        @for (entry of group.entries; track entry.id) {
          @switch (entry.type) {
            @case ('checkbox') {
              <label class="oge-bpmn-props-check" [attr.data-entry]="entry.id">
                <input
                  type="checkbox"
                  [id]="uid + '-x-' + entry.id"
                  [checked]="entry.value === true"
                  [disabled]="entry.disabled === true || !entry.set"
                  [attr.aria-describedby]="
                    entry.description ? uid + '-d-' + entry.id : null
                  "
                  (change)="onEntryChecked(entry, $event)"
                />
                {{ entry.label }}
              </label>
            }
            @case ('select') {
              <div class="oge-bpmn-props-field" [attr.data-entry]="entry.id">
                <label
                  class="oge-bpmn-props-label"
                  [for]="uid + '-x-' + entry.id"
                >
                  {{ entry.label }}
                </label>
                <select
                  [id]="uid + '-x-' + entry.id"
                  class="oge-bpmn-props-input oge-bpmn-props-select"
                  [disabled]="entry.disabled === true || !entry.set"
                  [attr.aria-describedby]="
                    entry.description ? uid + '-d-' + entry.id : null
                  "
                  (change)="onEntryText(entry, $event)"
                >
                  @for (option of entry.options ?? []; track option.value) {
                    <option
                      [value]="option.value"
                      [selected]="option.value === entryText(entry)"
                      [attr.selected]="
                        option.value === entryText(entry) ? '' : null
                      "
                      [disabled]="option.disabled === true"
                    >
                      {{ option.label }}
                    </option>
                  }
                </select>
              </div>
            }
            @case ('list') {
              <div
                class="oge-bpmn-props-field oge-bpmn-props-list"
                [attr.data-entry]="entry.id"
                role="group"
                [attr.aria-labelledby]="uid + '-x-' + entry.id"
              >
                <span
                  class="oge-bpmn-props-label"
                  [id]="uid + '-x-' + entry.id"
                >
                  {{ entry.label }}
                </span>
                @for (row of entryRows(entry); track $index; let i = $index) {
                  <div class="oge-bpmn-props-list-row">
                    @for (column of entry.columns ?? []; track column.key) {
                      <input
                        class="oge-bpmn-props-input oge-bpmn-props-list-cell"
                        type="text"
                        [value]="row[column.key] ?? ''"
                        [placeholder]="column.label"
                        [disabled]="entry.disabled === true || !entry.set"
                        [attr.aria-label]="cellLabel(entry, column, i)"
                        (change)="onListCell(entry, i, column.key, $event)"
                        (keydown)="
                          onFieldKeydown($event, row[column.key] ?? '')
                        "
                      />
                    }
                    <button
                      type="button"
                      class="oge-bpmn-props-list-remove"
                      [disabled]="entry.disabled === true || !entry.set"
                      [attr.aria-label]="removeRowLabel(entry, i)"
                      [title]="removeRowLabel(entry, i)"
                      (click)="onListRemove(entry, i)"
                    >
                      ×
                    </button>
                  </div>
                }
                <button
                  type="button"
                  class="oge-bpmn-props-list-add"
                  [disabled]="entry.disabled === true || !entry.set"
                  (click)="onListAdd(entry)"
                >
                  {{ extensions().addItem }}
                </button>
              </div>
            }
            @case ('custom') {
              <div class="oge-bpmn-props-field" [attr.data-entry]="entry.id">
                <span
                  class="oge-bpmn-props-label"
                  [id]="uid + '-x-' + entry.id"
                >
                  {{ entry.label }}
                </span>
                @if (entryTemplates().get(entry.id); as template) {
                  <ng-container
                    *ngTemplateOutlet="template; context: customContext(entry)"
                  />
                }
              </div>
            }
            @default {
              <div class="oge-bpmn-props-field" [attr.data-entry]="entry.id">
                <label
                  class="oge-bpmn-props-label"
                  [for]="uid + '-x-' + entry.id"
                >
                  {{ entry.label }}
                </label>
                @if (entry.type === 'text') {
                  <input
                    [id]="uid + '-x-' + entry.id"
                    class="oge-bpmn-props-input"
                    type="text"
                    [value]="entryText(entry)"
                    [placeholder]="entry.placeholder ?? ''"
                    [disabled]="entry.disabled === true || !entry.set"
                    [attr.aria-describedby]="
                      entry.description ? uid + '-d-' + entry.id : null
                    "
                    (change)="onEntryText(entry, $event)"
                    (keydown)="onFieldKeydown($event, entryText(entry))"
                  />
                } @else {
                  <textarea
                    [id]="uid + '-x-' + entry.id"
                    class="oge-bpmn-props-input oge-bpmn-props-textarea"
                    [class.oge-bpmn-props-expression]="
                      entry.type === 'expression'
                    "
                    [value]="entryText(entry)"
                    [placeholder]="entry.placeholder ?? ''"
                    [disabled]="entry.disabled === true || !entry.set"
                    [attr.spellcheck]="
                      entry.type === 'expression' ? 'false' : null
                    "
                    [attr.aria-describedby]="
                      entry.description ? uid + '-d-' + entry.id : null
                    "
                    (change)="onEntryText(entry, $event)"
                    (keydown)="onFieldKeydown($event, entryText(entry))"
                  ></textarea>
                }
              </div>
            }
          }
          @if (entry.description) {
            <p class="oge-bpmn-props-description" [id]="uid + '-d-' + entry.id">
              {{ entry.description }}
            </p>
          }
        }
      </div>
    }
    @if (appearance(); as ap) {
      <h3 class="oge-bpmn-props-heading">{{ msg().appearanceHeading }}</h3>
      <div
        class="oge-bpmn-props-swatches"
        role="group"
        [attr.aria-label]="msg().appearanceHeading"
      >
        @for (color of colorPresets(); track color) {
          <button
            type="button"
            class="oge-bpmn-props-swatch"
            [style.background]="color"
            [attr.aria-label]="presetLabelFor(color)"
            [title]="presetLabelFor(color)"
            (click)="onPreset(ap.ids, color)"
          ></button>
        }
      </div>
      <div class="oge-bpmn-props-field">
        <label class="oge-bpmn-props-label" [for]="uid + '-fill'">
          {{ msg().fillLabel }}
        </label>
        <input
          [id]="uid + '-fill'"
          class="oge-bpmn-props-color"
          type="color"
          [value]="colorValue(ap.fill, '#ffffff')"
          (change)="onColor(ap.ids, 'fill', $event)"
        />
      </div>
      <div class="oge-bpmn-props-field">
        <label class="oge-bpmn-props-label" [for]="uid + '-stroke'">
          {{ msg().strokeLabel }}
        </label>
        <input
          [id]="uid + '-stroke'"
          class="oge-bpmn-props-color"
          type="color"
          [value]="colorValue(ap.stroke, '#000000')"
          (change)="onColor(ap.ids, 'stroke', $event)"
        />
      </div>
      <button
        type="button"
        class="oge-bpmn-props-clear"
        (click)="onClearColors(ap.ids)"
      >
        {{ msg().clearColors }}
      </button>
    }
  `,
})
export class OgeBpmnProperties {
  /** Unique per-instance prefix for field ids. */
  protected readonly uid = `oge-bpmn-props-${nextUid++}`;

  /** The current diagram model. */
  readonly diagram = input.required<BpmnDiagram>();
  /** The currently selected element ids. */
  readonly selection = input.required<readonly string[]>();
  /** The editor's merged messages. */
  readonly messages = input.required<OgeBpmnMessages>();
  /** Fill presets rendered as swatch buttons in the appearance section. */
  readonly colorPresets = input<readonly string[]>(
    OGE_DEFAULT_BPMN_COLOR_PRESETS,
  );

  /** Provider groups for the selection (built-in G5b fields included). */
  readonly groups = input<readonly OgeBpmnPropertiesGroup[]>([]);
  /** Templates of `custom` entries, by entry id. */
  readonly entryTemplates = input<
    ReadonlyMap<string, TemplateRef<OgeBpmnPropertiesEntryContext>>
  >(new Map());

  /**
   * The flowchart section (shape, line style, phase column, legend) for the
   * current selection, or null outside the flowchart profile.
   */
  readonly flowchart = input<BpmnFlowchartPropertiesView | null>(null);
  /** Flowchart profile: pools offer a background color per lane. */
  readonly flowchartProfile = input(false);

  /** An engine command a field commit wants executed (each one undoable). */
  readonly commandRequested = output<BpmnCommand>();

  /** The G5b extension strings (English-filled). */
  protected readonly extensions = computed(
    () => fillBpmnMessages(this.messages()).extensions,
  );

  /** The flowchart strings (English-filled). */
  protected readonly fmsg = computed(
    () => fillBpmnMessages(this.messages()).flowchart,
  );

  /** The properties messages block. */
  protected readonly msg = computed(() => this.messages().properties);

  /**
   * The whole panel model — view kind, selects, checkboxes and labels —
   * built by the engine's `buildBpmnPropertiesModel`, shared with the React
   * panel (ADR 0003).
   */
  private readonly model = computed(() =>
    buildBpmnPropertiesModel(this.diagram(), this.selection(), this.messages()),
  );

  /**
   * Accessible name of the region — the editor's canvas label composed with
   * the panel label, so several editors on one page expose distinguishable
   * landmarks.
   */
  protected readonly regionLabel = computed(() => this.model().regionLabel);

  /** What the panel shows for the current selection. */
  protected readonly view = computed<PropertiesView>(() => this.model().view);

  /** The appearance (colors) section state, or null when nothing colorable is selected. */
  protected readonly appearance = computed(() => this.model().appearance);

  /** The morph (type) select of a single selected flow node, or null. */
  protected readonly morphView = computed(() => this.model().morph);

  /** The event-definition select of a single selected event, or null. */
  protected readonly eventDefView = computed(
    () => this.model().eventDefinition,
  );

  /** The "Interrupting" checkbox of a single selected boundary event, or null. */
  protected readonly boundaryView = computed(() => this.model().boundary);

  /** The "Collapsed" checkbox of a single selected sub-process, or null. */
  protected readonly subProcessView = computed(() => this.model().subProcess);

  /** The marker select + compensation checkbox of a single selected activity, or null. */
  protected readonly markerView = computed(() => this.model().marker);

  /** The "Called element" field of a single selected call activity, or null. */
  protected readonly calledElementView = computed(
    () => this.model().calledElement,
  );

  /** Display name of the message-flow heading. */
  protected readonly messageFlowTypeName = computed(
    () => this.model().messageFlowTypeName,
  );

  protected readonly multiSummary = computed(() => this.model().multiSummary);

  // Narrowing helpers for the template (the @case guard guarantees the kind).
  protected nodeView(): Extract<PropertiesView, { kind: 'node' }> {
    return this.view() as Extract<PropertiesView, { kind: 'node' }>;
  }
  protected annotationView(): Extract<PropertiesView, { kind: 'annotation' }> {
    return this.view() as Extract<PropertiesView, { kind: 'annotation' }>;
  }
  protected flowView(): Extract<PropertiesView, { kind: 'flow' }> {
    return this.view() as Extract<PropertiesView, { kind: 'flow' }>;
  }
  protected otherView(): Extract<PropertiesView, { kind: 'other' }> {
    return this.view() as Extract<PropertiesView, { kind: 'other' }>;
  }
  protected poolView(): Extract<PropertiesView, { kind: 'pool' }> {
    return this.view() as Extract<PropertiesView, { kind: 'pool' }>;
  }
  protected messageFlowView(): Extract<
    PropertiesView,
    { kind: 'messageFlow' }
  > {
    return this.view() as Extract<PropertiesView, { kind: 'messageFlow' }>;
  }

  /** Aria label of a lane's name input. */
  protected laneNameLabel(lane: { id: string; name?: string }): string {
    return bpmnLaneNameLabel(this.messages(), lane);
  }

  /** Aria label / title of a lane's remove button. */
  protected removeLaneLabel(lane: { id: string; name?: string }): string {
    return bpmnRemoveLaneLabel(this.messages(), lane);
  }

  protected onAddLane(poolId: string): void {
    this.commandRequested.emit(addLaneCommand(poolId));
  }

  protected onRemoveLane(poolId: string, laneId: string): void {
    this.commandRequested.emit(removeLaneCommand(poolId, laneId));
  }

  protected onLaneName(poolId: string, laneId: string, event: Event): void {
    this.commandRequested.emit(
      renameLaneCommand(poolId, laneId, this.valueOf(event)),
    );
  }

  /** A lane's stored background color, or ''. */
  protected laneFill(laneId: string): string {
    return this.diagram().shapeDi[laneId]?.fill ?? '';
  }

  protected onFlowShape(id: string, event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.commandRequested.emit(
      setFlowShapeCommand(
        id,
        value === '' ? undefined : (value as BpmnFlowShape),
      ),
    );
  }

  protected onTerminator(id: string, event: Event): void {
    const terminator = (event.target as HTMLSelectElement).value as
      'start' | 'end';
    this.commandRequested.emit(
      setFlowShapeCommand(id, 'terminator', { terminator }),
    );
  }

  protected onLineStyle(ids: readonly string[], event: Event): void {
    const value = (event.target as HTMLSelectElement).value as BpmnLineStyle;
    this.commandRequested.emit(
      setEdgeStyleCommand(ids, {
        lineStyle: value === 'solid' ? null : value,
      }),
    );
  }

  protected onLabelPosition(ids: readonly string[], event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (Number.isFinite(value)) {
      this.commandRequested.emit(
        setEdgeStyleCommand(ids, { labelPosition: value }),
      );
    }
  }

  protected onPhaseName(id: string, event: Event): void {
    this.commandRequested.emit(
      renamePhaseCommand(id, this.valueOf(event).trim()),
    );
  }

  protected onPhaseWidth(id: string, event: Event): void {
    const value = Number(this.valueOf(event));
    if (Number.isFinite(value) && value > 0) {
      this.commandRequested.emit(resizePhaseCommand(id, Math.round(value)));
    }
  }

  protected onPhaseMove(id: string, toIndex: number): void {
    this.commandRequested.emit(movePhaseCommand(id, toIndex));
  }

  protected onPhaseDelete(id: string): void {
    this.commandRequested.emit(removePhasesCommand([id]));
  }

  protected onLegendVisible(event: Event): void {
    this.commandRequested.emit(
      setLegendCommand({ visible: (event.target as HTMLInputElement).checked }),
    );
  }

  protected onLegendPosition(event: Event): void {
    this.commandRequested.emit(
      setLegendCommand({
        position: (event.target as HTMLSelectElement).value as 'top' | 'bottom',
      }),
    );
  }

  protected onCalledElement(id: string, event: Event): void {
    const value = this.valueOf(event);
    this.commandRequested.emit(
      setCalledElementCommand(id, value === '' ? undefined : value),
    );
  }

  protected onProcessName(event: Event): void {
    this.commandRequested.emit(
      updateProcessCommand({ name: this.valueOf(event) }),
    );
  }

  protected onExecutable(event: Event): void {
    this.commandRequested.emit(
      updateProcessCommand({
        isExecutable: (event.target as HTMLInputElement).checked,
      }),
    );
  }

  protected onName(id: string, event: Event): void {
    this.commandRequested.emit(updateLabelCommand(id, this.valueOf(event)));
  }

  protected onCondition(flowId: string, event: Event): void {
    const value = this.valueOf(event);
    this.commandRequested.emit(
      setConditionCommand(flowId, value === '' ? undefined : value),
    );
  }

  protected onDefaultFlow(edge: BpmnSequenceFlow, event: Event): void {
    this.commandRequested.emit(
      bpmnDefaultFlowCommand(edge, (event.target as HTMLInputElement).checked),
    );
  }

  /** Aria label / title of a preset swatch button. */
  protected presetLabelFor(color: string): string {
    return bpmnPresetLabel(this.messages(), color);
  }

  /** Returns the color when it is a 6-digit hex (what `type="color"` accepts). */
  protected colorValue(color: string, fallback: string): string {
    return bpmnColorInputValue(color, fallback);
  }

  /** A preset swatch applies its color as fill only; the stroke is untouched. */
  protected onPreset(ids: readonly string[], color: string): void {
    this.commandRequested.emit(bpmnPresetCommand(ids, color));
  }

  protected onColor(
    ids: readonly string[],
    key: 'fill' | 'stroke',
    event: Event,
  ): void {
    this.commandRequested.emit(
      setElementColorsCommand(ids, { [key]: this.valueOf(event) }),
    );
  }

  protected onClearColors(ids: readonly string[]): void {
    this.commandRequested.emit(bpmnClearColorsCommand(ids));
  }

  protected onMorph(id: string, event: Event): void {
    const type = (event.target as HTMLSelectElement).value as BpmnFlowNodeType;
    this.commandRequested.emit(morphNodeCommand(id, type));
  }

  protected onEventDefinition(id: string, event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.commandRequested.emit(
      setEventDefinitionCommand(
        id,
        value === '' ? undefined : (value as BpmnEventDefinitionKind),
      ),
    );
  }

  protected onInterrupting(id: string, event: Event): void {
    this.commandRequested.emit(
      setBoundaryInterruptingCommand(
        id,
        (event.target as HTMLInputElement).checked,
      ),
    );
  }

  protected onCollapsed(id: string, event: Event): void {
    this.commandRequested.emit(
      toggleSubProcessCollapseCommand(
        id,
        (event.target as HTMLInputElement).checked,
      ),
    );
  }

  /** Marker select: swaps the loop-family marker, keeping the compensation flag. */
  protected onMarker(
    view: { readonly id: string; readonly compensation: boolean },
    event: Event,
  ): void {
    this.commandRequested.emit(
      bpmnMarkerCommand(view, (event.target as HTMLSelectElement).value),
    );
  }

  /** Compensation checkbox: toggles the flag, keeping the loop-family marker. */
  protected onForCompensation(
    view: { readonly id: string; readonly loopMarker: BpmnLoopMarker | null },
    event: Event,
  ): void {
    this.commandRequested.emit(
      bpmnCompensationCommand(view, (event.target as HTMLInputElement).checked),
    );
  }

  // ------------------------------------------------------ provider entries

  /** An entry's value as field text. */
  protected entryText(entry: OgeBpmnPropertiesEntry): string {
    return typeof entry.value === 'string' ? entry.value : '';
  }

  /** A `list` entry's rows. */
  protected entryRows(
    entry: OgeBpmnPropertiesEntry,
  ): readonly OgeBpmnListRow[] {
    return Array.isArray(entry.value)
      ? (entry.value as readonly OgeBpmnListRow[])
      : [];
  }

  protected cellLabel(
    entry: OgeBpmnPropertiesEntry,
    column: OgeBpmnListColumn,
    index: number,
  ): string {
    return bpmnListCellLabel(
      fillBpmnMessages(this.messages()),
      entry,
      column,
      index,
    );
  }

  protected removeRowLabel(
    entry: OgeBpmnPropertiesEntry,
    index: number,
  ): string {
    return bpmnListRemoveLabel(fillBpmnMessages(this.messages()), entry, index);
  }

  /** Commits a value through the entry's `set`. */
  protected commitEntry(
    entry: OgeBpmnPropertiesEntry,
    value: OgeBpmnPropertiesValue,
  ): void {
    const command = entry.set?.(value) ?? null;
    if (command !== null) this.commandRequested.emit(command);
  }

  protected onEntryText(entry: OgeBpmnPropertiesEntry, event: Event): void {
    this.commitEntry(entry, this.valueOf(event));
  }

  protected onEntryChecked(entry: OgeBpmnPropertiesEntry, event: Event): void {
    this.commitEntry(entry, (event.target as HTMLInputElement).checked);
  }

  protected onListCell(
    entry: OgeBpmnPropertiesEntry,
    index: number,
    key: string,
    event: Event,
  ): void {
    this.commitEntry(
      entry,
      bpmnListWithCell(this.entryRows(entry), index, key, this.valueOf(event)),
    );
  }

  protected onListRemove(entry: OgeBpmnPropertiesEntry, index: number): void {
    this.commitEntry(entry, bpmnListWithout(this.entryRows(entry), index));
  }

  protected onListAdd(entry: OgeBpmnPropertiesEntry): void {
    this.commitEntry(
      entry,
      bpmnListWithRow(this.entryRows(entry), entry.columns ?? []),
    );
  }

  /** The context handed to a custom entry's template. */
  protected customContext(
    entry: OgeBpmnPropertiesEntry,
  ): OgeBpmnPropertiesEntryContext {
    return {
      $implicit: entry,
      entry,
      commit: (value) => this.commitEntry(entry, value),
      inputId: `${this.uid}-x-${entry.id}`,
    };
  }

  /** Enter commits text inputs immediately; Escape reverts to the model value. */
  protected onFieldKeydown(event: KeyboardEvent, modelValue: string): void {
    event.stopPropagation();
    const target = event.target as HTMLInputElement | HTMLTextAreaElement;
    if (bpmnFieldKey(event.key, target, modelValue) !== null) {
      event.preventDefault();
    }
  }

  private valueOf(event: Event): string {
    return (event.target as HTMLInputElement | HTMLTextAreaElement).value;
  }
}
