// The four milestones are permanent. Rendering a design or replay must never
// mutate the task ledger; scoring belongs to the engine.
import { getProjectArt } from './project-art.js';

export function milestonesEarned(credits) {
  return Math.min(4, Math.floor(Math.max(0, credits) / 5));
}
export function nextMilestone(project, credits) {
  const earned = milestonesEarned(credits);
  if (earned === project.stages.length) return null;
  return { ...project.stages[earned], number: earned + 1, remaining: (earned + 1) * 5 - credits };
}
export const projectDrawing = {
  props: { projectId: String, stage: {type:Number, default:0} },
  computed: { drawing(){ return getProjectArt(this.projectId, this.stage); } },
  template:'<div class="project-drawing" v-html="drawing"></div>'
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
export const stageFilm = {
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
    <div class="film-caption"><span>{{ stage === 0 ? 'Concept drawing' : project.stages[stage-1].name }}</span>
    <button v-if="stage && !reduced && !playing" type="button" class="film-play" @click="requestPlay"><i-glyph name="play"/>{{ motion ? 'Play animation' : 'Enable motion & play' }}</button>
    <button v-if="playing" type="button" class="film-play" @click="stop">Stop animation</button>
    <span v-if="stage && reduced">Reduced motion · still view</span></div>
  </div>`
};
