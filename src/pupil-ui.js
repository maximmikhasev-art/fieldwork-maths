// The picker only receives names remembered in this browser. Keep pass text in
// this component until submission and never include it in a URL or a label.
import { milestonesEarned, nextMilestone, supercarStudy } from './workshop.js';

export const pupilPicker = {
  components: {supercarStudy},
  props: {
    pupils: { type: Array, default: () => [] },
    initialPass: String,
    hasLegacy: Boolean,
    cloudEnabled: Boolean,
    busy: Boolean,
    error: String
  },
  emits: ['select', 'create', 'link'],
  data() {
    return {
      mode: this.initialPass && this.cloudEnabled ? 'link' : this.pupils.length ? 'select' : 'create',
      name: '', code: this.initialPass || '', remember: true, claimLegacy: false
    };
  },
  watch: {
    pupils(value) {
      if (!value.length && this.mode === 'select') this.mode = 'create';
    },
    initialPass(value) {
      if (value && this.cloudEnabled) {
        this.code = value;
        this.mode = 'link';
      }
    }
  },
  methods: {
    matches(name) {
      const normal = value => value.normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();
      return this.pupils.filter(pupil => normal(pupil.name) === normal(name)).length;
    },
    show(mode) {
      this.mode = mode;
      this.code = '';
      this.$nextTick(() => this.$refs.formTitle?.focus());
    },
    submit() {
      if (this.busy) return;
      if (this.mode === 'create') {
        this.$emit('create', {
          name: this.name.trim(),
          claimLegacy: this.remember && this.hasLegacy && this.claimLegacy,
          remember: this.remember
        });
      } else if (this.mode === 'link') {
        this.$emit('link', {code: this.code.trim(), remember: this.remember});
      }
    }
  },
  template: `<div class="pupil-entry">
    <section class="pupil-entry-form" aria-labelledby="entry-heading">
      <div class="overline"><i-glyph name="tools"/> ENGINEERING WORKSHOP</div>
      <h1 id="entry-heading" tabindex="-1">Open your workshop<span>.</span></h1>
      <p class="pupil-lead">Choose a project, use maths to build it and collect each stage as you go.</p>
      <div v-if="pupils.length && mode === 'select'" class="pupil-choice">
        <h2 ref="formTitle" tabindex="-1">Choose your name</h2>
        <p>Profiles remembered on this device</p>
        <ul class="pupil-names"><li v-for="p in pupils" :key="p.id">
          <button type="button" :disabled="busy" @click="$emit('select',p.id)">
            <span class="pupil-initial" aria-hidden="true">{{ Array.from(p.name)[0] }}</span>
            <span class="pupil-name-label"><b>{{ p.name }}</b><small v-if="matches(p.name)>1">Device tag {{ p.id.slice(-4).toUpperCase() }}</small></span>
            <i-glyph name="back" class="pupil-forward"/>
          </button>
        </li></ul>
        <div class="pupil-methods">
          <button class="secondary" type="button" :disabled="busy" @click="show('create')">Create a profile</button>
          <button v-if="cloudEnabled" class="secondary" type="button" :disabled="busy" @click="show('link')">Use a private pass</button>
        </div>
      </div>
      <div class="pupil-choice" v-else>
        <h2 ref="formTitle" tabindex="-1">{{ mode === 'link' ? 'Open an existing profile' : 'Create your profile' }}</h2>
        <form @submit.prevent="submit">
          <div v-if="mode === 'link'" class="pupil-field">
            <label for="pupil-pass">Private pass</label>
            <p id="pupil-pass-help">Find your pass under “My profile” on the device where you started.</p>
            <input id="pupil-pass" v-model="code" type="password" required maxlength="120" autocomplete="off"
              autocapitalize="none" spellcheck="false" aria-describedby="pupil-pass-help" :disabled="busy"/>
          </div>
          <div v-else class="pupil-field">
            <label for="pupil-name">First name or nickname</label>
            <input id="pupil-name" type="text" v-model="name" maxlength="40" required
              pattern=".*\\S.*" autocomplete="off" autocapitalize="words" spellcheck="false" :disabled="busy"/>
            <p v-if="remember && name.trim() && matches(name)">This name is already on this device. You can add an initial to tell the profiles apart.</p>
          </div>
          <label class="pupil-check" v-if="cloudEnabled">
            <input type="checkbox" v-model="remember" :disabled="busy"/>
            <span><b>Remember me on this device</b>
            <small>Anyone using this browser can open a remembered name. Untick on a shared device.</small></span>
          </label>
          <label v-if="mode === 'create' && hasLegacy && remember" class="pupil-check legacy-choice">
            <input type="checkbox" v-model="claimLegacy" :disabled="busy"/>
            <span><b>Add my earlier work from this device</b>
            <small>Choose this if the saved maths work here belongs to you.</small></span>
          </label>
          <p v-if="!cloudEnabled" class="pupil-local-note">This copy saves profiles in this browser. Use Progress &amp; backup to take a copy to another device.</p>
          <button class="primary" type="submit" :disabled="busy">
            <i-glyph name="tools"/>{{ mode === 'link' ? 'Open my profile' : 'Create my profile' }}
          </button>
        </form>
        <div class="pupil-methods">
          <button v-if="pupils.length" class="text-btn" type="button" :disabled="busy" @click="show('select')">Choose a remembered name</button>
          <button v-if="mode === 'create' && cloudEnabled" class="text-btn" type="button" :disabled="busy" @click="show('link')">I have a private pass</button>
          <button v-if="mode === 'link'" class="text-btn" type="button" :disabled="busy" @click="show('create')">Create a profile</button>
        </div>
      </div>
      <p v-if="error" class="pupil-error" role="alert">{{ error }}</p>
      <p class="pupil-busy" role="status">{{ busy ? 'Opening your profile…' : '' }}</p>
    </section>
    <aside class="pupil-entry-art" aria-label="Example engineering project">
      <div class="pupil-entry-caption"><span class="line-swatch"></span> Supercar engineering</div>
      <supercar-study :drawing-stage="1"/>
      <p><i-glyph name="flag"/> Five solved tasks unlock the supercar blueprint.</p>
    </aside>
  </div>`
};

export const pupilDashboard = {
  props: {
    pupil: { type: Object, required: true },
    projects: { type: Array, required: true },
    credits: { type: Function, required: true },
    units: { type: Array, required: true },
    labels: { type: Object, required: true },
    status: { type: Function, required: true },
    unfinished: Boolean, resumeLabel: String, syncLabel: String, cloudEnabled: Boolean,
    featuredId: String
  },
  emits: ['resume', 'manage', 'switch-pupil'],
  computed: {
    collection() {
      return this.projects.map(project => {
        const count = this.credits(project.id);
        const earned = milestonesEarned(count);
        return {project, earned, next: nextMilestone(project,count), rewards: project.stages.slice(0,earned)};
      });
    },
    featured() {
      return this.collection.find(item => item.project.id === this.featuredId) ||
        this.collection.find(item => this.credits(item.project.id) > 0 && item.next) || this.collection[0];
    },
    earnedCount() { return this.collection.reduce((total,item) => total + item.earned,0); },
    pinCount() { return this.units.filter(unit => this.status(unit) === 'Completed').length; }
  },
  methods: {
    image(id) { return FIELD_ASSETS['unit-' + id]; }
  },
  template: `<div class="pupil-dashboard">
    <header class="pupil-dash-heading">
      <div><div class="overline"><i-glyph name="journal"/> PUPIL DASHBOARD</div>
        <h1 id="pupil-dashboard-title">{{ pupil.name }}’s workshop<span>.</span></h1></div>
      <div class="pupil-account">
        <div class="pupil-account-actions">
          <button type="button" class="secondary" @click="$emit('manage')">My profile</button>
          <button type="button" class="text-btn" @click="$emit('switch-pupil')">Switch pupil</button>
        </div>
        <p v-if="syncLabel" class="pupil-sync" role="status"><i-glyph name="save"/>{{ syncLabel }}</p>
      </div>
    </header>
    <section v-if="featured" class="pupil-feature" aria-labelledby="pupil-feature-title">
      <div class="pupil-feature-copy">
        <div class="overline"><i-glyph :name="unfinished ? 'bookmark' : 'tools'"/>{{ unfinished ? 'SAVED SESSION' : 'PROJECT WORKSHOP' }}</div>
        <h2 id="pupil-feature-title">{{ featured.project.name }}</h2>
        <p v-if="unfinished && resumeLabel">{{ resumeLabel }}</p>
        <p v-else>{{ featured.project.description }}</p>
        <div class="pupil-next" v-if="featured.next"><i-glyph name="flag"/><span>{{ featured.next.remaining }} more solved {{ featured.next.remaining === 1 ? 'task unlocks' : 'tasks unlock' }} <b>{{ featured.next.name }}</b>.</span></div>
        <div class="pupil-next" v-else><i-glyph name="check"/>All four milestones earned.</div>
        <div class="pupil-feature-actions">
          <button type="button" class="primary start-build" @click="$emit('resume')"><i-glyph name="play"/>{{ unfinished ? 'Resume session' : 'Start a build task' }}</button>
          <a class="hero-link" href="#/workshop">Choose a project</a>
        </div>
      </div>
      <div class="pupil-feature-plate"><project-drawing :project-id="featured.project.id" :stage="featured.earned"/></div>
    </section>
    <section aria-labelledby="pupil-reward-heading" class="pupil-shelf">
      <div class="pupil-shelf-heading"><h2 id="pupil-reward-heading">My project rewards</h2><span>{{ earnedCount }} of {{ projects.length * 4 }} earned</span></div>
      <p>Open a project to see its next stage. Select an earned milestone to view it again.</p>
      <div class="pupil-build-grid">
        <article class="pupil-build-card" v-for="item in collection" :key="item.project.id">
          <a class="pupil-build-link" :href="'#/workshop/' + item.project.id">
            <div class="pupil-build-art" aria-hidden="true"><project-drawing :project-id="item.project.id" :stage="item.earned"/></div>
            <div><h3>{{ item.project.name }}</h3><span>{{ item.earned }} of 4 milestones</span></div>
          </a>
          <ul v-if="item.earned" class="pupil-earned">
            <li v-for="(reward,i) in item.rewards" :key="reward.name">
              <a :href="'#/workshop/' + item.project.id + '/' + (i+1)"><i-glyph name="check"/>{{ reward.name }}</a>
            </li>
          </ul>
        </article>
      </div>
    </section>
    <section aria-labelledby="pupil-pin-heading" class="pupil-shelf">
      <div class="pupil-shelf-heading"><h2 id="pupil-pin-heading">My maths pins</h2><span>{{ pinCount }} of {{ units.length }} earned</span></div>
      <p>Earn a pin by exploring a unit’s model, securing all its skills and finishing its challenge.</p>
      <ul class="pupil-pin-grid"><li v-for="u in units" :key="u.id">
        <a :href="'#/unit/' + u.id + '/explore'" :class="['pupil-pin','colour-'+u.id,{earned:status(u)==='Completed'}]">
          <span class="specimen"><img :src="image(u.id)" alt=""/></span>
          <span><b>{{ labels[u.id].pin }}</b><small>{{ labels[u.id].name }}</small>
            <strong>{{ status(u)==='Completed' ? 'Earned' : 'To earn' }}</strong></span>
        </a>
      </li></ul>
      <a class="secondary pupil-journal" href="#/journal"><i-glyph name="journal"/>View my skills and challenges</a>
    </section>
  </div>`
};
