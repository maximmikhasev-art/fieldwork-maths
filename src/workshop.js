// The four milestones are permanent. Rendering a design or replay must never
// mutate the task ledger; scoring belongs to the engine.
import { getProjectArt } from './project-art.js';
import { projects } from './projects.js';

export function milestonesEarned(credits) {
  return Math.min(4, Math.floor(Math.max(0, credits) / 5));
}
export function nextMilestone(project, credits) {
  const earned = milestonesEarned(credits);
  if (earned === project.stages.length) return null;
  return { ...project.stages[earned], number: earned + 1, remaining: (earned + 1) * 5 - credits };
}
export const projectDrawing = {
  props: {projectId:String, stage:{type:Number,default:0}, thumbnail:Boolean},
  computed: {
    drawing(){ return this.thumbnail ? '' : getProjectArt(this.projectId,this.stage); },
    thumbnailUrl(){
      const view = ['hero','hero','test','prototype','trial'][this.stage] || 'hero';
      return FIELD_ASSETS['manual-'+this.projectId+'-'+view];
    }
  },
  template:`<div class="project-drawing" v-if="!thumbnail" v-html="drawing"></div>
    <img v-else class="project-thumb-illustration" loading="lazy" decoding="async" :src="thumbnailUrl" alt=""/>`
};
export const buildMeter = {
  props:{project:Object,credits:Number},
  computed:{
    goal(){ return nextMilestone(this.project,this.credits); },
    progress(){ return this.goal ? 5-this.goal.remaining : 5; }
  },
  template:`<div class="build-meter">
    <div class="build-meter-title"><strong>{{ goal ? goal.name : 'All four milestones earned' }}</strong>
      <span>{{ goal ? goal.remaining+' more '+(goal.remaining===1?'task':'tasks') : 'Project complete' }}</span></div>
    <div class="build-meter-pips" aria-hidden="true"><span v-for="i in 5" :class="{filled:i<=progress}"></span></div>
  </div>`
};
// The reader enlarges the same annotated plate the pupil sees in the workshop.
const blueprintReader = {
  components: {projectDrawing},
  props: {project: Object},
  data() { return {open:false, zoomed:false}; },
  methods: {
    inspect() {
      this.zoomed=false;
      this.open=true;
      this.$nextTick(() => this.$refs.reader.showModal());
    },
    switchZoom() {
      this.zoomed=!this.zoomed;
      this.$nextTick(() => {
        const frame=this.$refs.frame;
        frame.scrollLeft=this.zoomed?(frame.scrollWidth-frame.clientWidth)/2:0;
        frame.focus({preventScroll:true});
      });
    }
  },
  template: `<button type="button" class="film-play" @click="inspect">Inspect blueprint</button>
    <dialog v-if="open" ref="reader" class="blueprint-reader" :aria-label="project.stages[0].name" @close="open=false">
      <div class="reader-tools">
        <strong>{{ project.stages[0].name }}</strong>
        <button type="button" class="secondary" :aria-pressed="zoomed" @click="switchZoom">{{ zoomed ? 'Fit drawing' : 'Zoom in' }}</button>
        <button type="button" class="secondary" @click="$refs.reader.close()">Close</button>
      </div>
      <div ref="frame" class="reader-frame" :class="{'reader-zoomed':zoomed}" tabindex="0" role="region" aria-label="Blueprint drawing">
        <project-drawing :project-id="project.id" :stage="1"/>
      </div>
    </dialog>`
};
export const projectStudy = {
  components:{projectDrawing,blueprintReader},
  data(){ return {projects, selectedId:'car', view:1}; },
  computed:{
    project(){ return this.projects.find(project => project.id === this.selectedId); }
  },
  template:`<aside class="pupil-entry-art" aria-label="Preview the engineering projects">
      <div class="study-heading"><label for="study-project">Explore a project</label>
        <select id="study-project" v-model="selectedId">
          <option v-for="p in projects" :key="p.id" :value="p.id">{{ p.name }}</option>
        </select>
      </div>
      <div class="study-frame"><project-drawing :project-id="selectedId" :stage="view"/></div>
      <div class="study-controls">
        <div class="study-switch" role="group" aria-label="Project illustration">
          <button type="button" :aria-pressed="view===1" @click="view=1">Blueprint</button>
          <button type="button" :aria-pressed="view===0" @click="view=0">Design study</button>
        </div>
        <blueprint-reader v-if="view===1" :project="project"/>
      </div>
    </aside>`
};
export const stageFilm = {
  components: {projectDrawing, blueprintReader},
  props:{project:Object,stage:Number,motion:Boolean,autoPlay:Boolean},
  emits:['enable-motion'],
  data(){return {playing:false,revision:0,reduced:false,timer:0,media:null};},
  methods:{
    stop(){clearTimeout(this.timer);this.timer=0;this.playing=false;},
    play(){this.stop();if(this.reduced || !this.motion)return;this.revision++;this.playing=true;this.timer=setTimeout(()=>this.stop(),5700);},
    requestPlay(){if(this.reduced)return;if(!this.motion){this.$emit('enable-motion');this.$nextTick(()=>this.play());}else this.play();},
    preference(){this.reduced=this.media.matches;if(this.reduced)this.stop();}
  },
  mounted(){this.media=window.matchMedia('(prefers-reduced-motion: reduce)');this.preference();this.media.addEventListener?.('change',this.preference);if(this.autoPlay)this.play();},
  beforeUnmount(){this.stop();this.media?.removeEventListener?.('change',this.preference);},
  watch:{motion(value){if(!value)this.stop();},stage(){this.stop();},'project.id'(){this.stop();}},
  template:`<div class="stage-film">
    <div :class="['film-screen',{'is-playing':playing}]" :key="revision"><project-drawing :project-id="project.id" :stage="stage"/></div>
    <div class="film-caption"><span>{{ stage === 0 ? 'Concept design' : project.stages[stage-1].name }}</span>
    <blueprint-reader v-if="stage===1" :project="project"/>
    <button v-if="stage && !reduced && !playing" type="button" class="film-play" @click="requestPlay"><i-glyph name="play"/>{{ motion ? 'Play animation' : 'Enable motion & play' }}</button>
    <button v-if="playing" type="button" class="film-play" @click="stop">Stop animation</button>
    <span v-if="stage && reduced">Reduced motion · still view</span></div>
  </div>`
};
