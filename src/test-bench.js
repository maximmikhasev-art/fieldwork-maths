// These are deterministic classroom models. Each rig changes one independent
// variable and makes its assumptions explicit on the instrument itself.
const number = value => Number(value.toFixed(3));
const format = (value, unit) => String(number(value)) + (unit ? ' ' + unit : '');

const rigs = {
  car: {
    title: 'Wind-tunnel console', control: 'Air speed', inputUnit: 'm/s',
    result: 'Model drag force', outputUnit: 'N', min: 0, max: 30, step: 5, start: 10, chartMax: 18,
    description: 'In this model tunnel, the car shape stays fixed. Double the air speed and the drag force becomes four times as large.',
    calculate: speed => 0.02 * speed ** 2,
    formula: speed => '0.02 × ' + speed + '²',
  },
  space: {
    title: 'Solar-array console', control: 'Panels connected', inputUnit: 'panels', singular: 'panel',
    result: 'Electrical power', outputUnit: 'W', min: 0, max: 8, step: 1, start: 2, chartMax: 100,
    description: 'In this bench test, every panel receives the same light and supplies 12.5 watts. Connect panels to change the total power.',
    calculate: panels => panels * 12.5,
    formula: panels => panels + ' × 12.5',
  },
  drill: {
    title: 'Core-recovery console', control: 'Complete core runs', inputUnit: 'runs', singular: 'run',
    result: 'Length of core recovered', outputUnit: 'm', min: 0, max: 12, step: 1, start: 4, chartMax: 9,
    description: 'This test assumes each run recovers an intact 0.75-metre core. Add runs to see how much material reaches the sample tray.',
    calculate: runs => runs * 0.75,
    formula: runs => runs + ' × 0.75',
  },
  plane: {
    title: 'Wing-load console', control: 'Test mass', inputUnit: 'g',
    result: 'Wingtip deflection', outputUnit: 'mm', min: 0, max: 200, step: 25, start: 50, chartMax: 8,
    description: 'In this small wing model, each 25 grams of added mass bends the tip down by 1 millimetre. Change the mass and measure the bend from the unloaded position.',
    calculate: mass => mass / 25,
    formula: mass => mass + ' ÷ 25',
  },
  undersea: {
    title: 'Pressure-chamber console', control: 'Simulated water depth', inputUnit: 'm',
    result: 'Gauge pressure', outputUnit: 'kPa', min: 0, max: 20, step: 2, start: 6, chartMax: 200,
    description: 'The chamber gauge reads zero at the surface. This model adds 10 kilopascals of water pressure per metre of depth. Change the depth to test the gauge.',
    calculate: depth => depth * 10,
    formula: depth => depth + ' × 10',
  },
  rail: {
    title: 'Braking-test console', control: 'Time after braking starts', inputUnit: 's',
    result: 'Wheel rim speed', outputUnit: 'm/s', min: 0, max: 8, step: 1, start: 2, chartMax: 2,
    description: 'The wheel rim starts at 2 metres per second on this model test stand. Braking reduces its speed by 0.25 metres per second each second. Select a time to see when it stops.',
    calculate: seconds => 2 - 0.25 * seconds,
    formula: seconds => '2 − (0.25 × ' + seconds + ')',
  },
};

export function benchReading(projectId, setting) {
  if (!Object.hasOwn(rigs, projectId)) return null;
  const rig = rigs[projectId];
  const input = typeof setting === 'number' || (typeof setting === 'string' && setting.trim()) ? Number(setting) : NaN;
  const rounded = Number.isFinite(input) ? rig.min + Math.round((input - rig.min) / rig.step) * rig.step : rig.start;
  const selected = Math.min(rig.max, Math.max(rig.min, rounded));
  const value = number(rig.calculate(selected));
  return {
    setting: selected, value,
    inputText: format(selected, selected === 1 && rig.singular ? rig.singular : rig.inputUnit),
    outputText: format(value, rig.outputUnit),
    formula: rig.formula(selected),
  };
}

// Charts use fixed axes for the entire trial so changing a control or pinning
// a reference never rescales a measurement.
function coordinates(rig, reading) {
  return {
    x: 22 + 276 * (reading.setting - rig.min) / (rig.max - rig.min),
    y: 81 - 68 * reading.value / rig.chartMax,
  };
}

export const testBench = {
  props: {projectId: {type: String, required: true}},
  data() { return {setting: undefined, referenceSetting: null}; },
  computed: {
    rig() { return Object.hasOwn(rigs, this.projectId) ? rigs[this.projectId] : null; },
    reading() { return benchReading(this.projectId, this.setting); },
    reference() { return this.referenceSetting === null ? null : benchReading(this.projectId, this.referenceSetting); },
    comparison() {
      if (!this.reference || !this.reading) return '';
      const change = number(this.reading.value - this.reference.value);
      if (change === 0) return 'Same result as the reference.';
      return format(Math.abs(change), this.rig.outputUnit) + (change > 0 ? ' higher' : ' lower') + ' than the reference.';
    },
    marker() { return this.rig ? coordinates(this.rig, this.reading) : null; },
    referenceMarker() { return this.reference ? coordinates(this.rig, this.reference) : null; },
    measuredLine() {
      return this.lineTo(this.reading?.setting);
    },
    chartLine() {
      return this.lineTo(this.rig?.max);
    },
  },
  methods: {
    lineTo(end) {
      if (!this.rig) return '';
      const points = [];
      for (let v = this.rig.min; v <= end; v += this.rig.step) {
        const point = coordinates(this.rig, benchReading(this.projectId, v));
        points.push(point.x + ',' + point.y);
      }
      return points.join(' ');
    },
    move(direction) {
      this.setting = benchReading(this.projectId, this.reading.setting + direction * this.rig.step).setting;
    },
  },
  watch: {
    projectId() { this.setting = undefined; this.referenceSetting = null; }
  },
  template: `
    <section v-if="rig" class="engineering-bench" :data-rig="projectId" :aria-label="rig.title">
      <h3>{{ rig.title }}</h3>
      <p class="bench-brief">{{ rig.description }}</p>
      <div class="bench-instruments">
        <div>
          <div class="bench-input"><strong>{{ rig.control }}</strong><span>{{ reading.inputText }}</span></div>
          <div class="bench-dial">
            <button type="button" :aria-label="'Decrease ' + rig.control.toLowerCase()"
              :aria-disabled="reading.setting === rig.min" @click="move(-1)">−</button>
            <input type="range" :aria-label="rig.control" :aria-valuetext="reading.inputText"
              :min="rig.min" :max="rig.max" :step="rig.step" :value="reading.setting"
              @input="setting=Number($event.target.value)">
            <button type="button" :aria-label="'Increase ' + rig.control.toLowerCase()"
              :aria-disabled="reading.setting === rig.max" @click="move(1)">+</button>
          </div>
          <div class="bench-ends" aria-hidden="true"><span>{{ rig.min }}</span><span>{{ rig.max }}</span></div>
          <p class="bench-result" role="status" aria-atomic="true"><span>{{ rig.result }}</span>
            <strong>{{ reading.outputText }}</strong><small>{{ reading.formula }} = {{ reading.value }}</small>
          </p>
        </div>
        <div class="bench-graph">
          <span>{{ rig.result }} ({{ rig.outputUnit }})</span>
          <svg viewBox="0 0 320 100" aria-hidden="true" focusable="false">
            <path class="bench-grid" d="M22 13H298 M22 47H298 M91 13V81 M160 13V81 M229 13V81 M298 13V81"/>
            <path class="bench-axis" d="M22 13V81H298"/>
            <text class="bench-tick" x="18" y="16" text-anchor="end">{{ rig.chartMax }}</text>
            <text class="bench-tick" x="18" y="84" text-anchor="end">0</text>
            <text class="bench-tick" x="22" y="96" text-anchor="middle">{{ rig.min }}</text>
            <text class="bench-tick" x="298" y="96" text-anchor="middle">{{ rig.max }}</text>
            <polyline class="bench-scale-line" :points="chartLine"/>
            <polyline class="bench-trace" :points="measuredLine"/>
            <path class="bench-guide" :d="'M'+marker.x+' 81V'+marker.y"/>
            <circle v-if="referenceMarker" class="bench-reference" :cx="referenceMarker.x" :cy="referenceMarker.y" r="7"/>
            <circle class="bench-cursor" :cx="marker.x" :cy="marker.y" r="4"/>
          </svg>
          <small>{{ rig.control }}<template v-if="rig.inputUnit"> ({{ rig.inputUnit }})</template></small>
        </div>
      </div>
      <div class="bench-memory">
        <button class="secondary compact" type="button" @click="referenceSetting=reading.setting">
          {{ reference ? 'Replace reference' : 'Keep reference reading' }}
        </button>
        <p role="status" aria-live="polite">
          <template v-if="reference">Reference at {{ reference.inputText }}: {{ reference.outputText }}. {{ comparison }}</template>
          <template v-else>Keep one reading, then change the control to compare two trials.</template>
        </p>
      </div>
    </section>`,
};
