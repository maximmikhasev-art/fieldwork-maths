import { createPupilStore, normalisePupilCode } from './profiles.js';
import { makePupilTransfer, consumePupilTransfer } from './pupil-transfer.js';
import { createPupilSync } from './pupil-sync.js';
import { createCloudClient } from './cloud.js';
import { CLOUD_ENDPOINT, CLOUD_SITE_ORIGIN } from './cloud-config.js';
import { pupilPicker, pupilDashboard } from './pupil-ui.js';
import { unitsA } from './units-a.js';
import { unitsB } from './units-b.js';
import { projects } from './projects.js';
import { projectDrawing, buildMeter, stageFilm, milestonesEarned, nextMilestone } from './workshop.js';
import { placeValueGuide } from './place-support.js';
import { testBench } from './test-bench.js';
import { getProjectId, setProjectId, projectCredits } from './engine.js';
import { mountModel } from './models.js';
import { loadProgress, saveProgress, exportProgress, importProgress, unitProgress, markExplored, startSession, currentQuestion, markHint, submitAnswer, revealSolution, nextQuestion, startNextPracticeSet } from './engine.js';

const units = [...unitsA, ...unitsB];
const labels = {
  1:{name:'Place value & ordering',desc:'Compare decimals, read scales and explore powers of ten.',pin:'Compass'},
  2:{name:'Properties of number',desc:'Discover primes, factor pairs and common multiples.',pin:'Crystal'},
  3:{name:'Arithmetic procedures',desc:'Build strategies for calculating with integers and decimals.',pin:'Pine sprig'},
  4:{name:'Expressions & equations',desc:'Collect like terms, substitute values and solve equations.',pin:'Moth'},
  5:{name:'Plotting coordinates',desc:'Plot points, trace lines and find midpoints on a grid.',pin:'Telescope'},
  6:{name:'Perimeter & area',desc:'Measure boundaries and find the area of composite shapes.',pin:'Mountains'}
};
const projectById = Object.fromEntries(projects.map(project=>[project.id,project]));
const glyphs = {
  tools:'<path d="m5 20 8-8m-4-3 6 6m-3-11 3-2 3 1-3 3 3 3 3-3 1 3-3 4-4-1-8 8-3-3 8-8z"/>',
  play:'<path d="m7 4 13 8-13 8z"/>',
  lock:'<path d="M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3"/>',
  rose:'<path d="m12 1 2.4 7.5L21 4l-4.5 6.5L23 12l-7 2 4 6-6-3.6L12 23l-2.1-7-5.9 4 3.7-6L1 12l6.8-2L4 4l6 4z"/><path d="m12 4 0 8 6-6-6 6 8 0-8 0v8-8l-6 6 6-6H4h8z"/>',
  atlas:'<path d="m2 5 6-2 8 3 6-2v15l-6 2-8-3-6 2zM8 3v15m8-12v15"/>',
  journal:'<path d="M5 3h13a2 2 0 0 1 2 2v16H6a2 2 0 0 1-2-2V5a2 2 0 0 1 1-2zm-1 15h16M8 3v15m3-10h6m-6 4h4"/>',
  settings:'<path d="m9 3 1-1h4l1 3 2 1 3-.5 2 3-2 2v3l2 2-2 3-3-.5-2 1-1 3h-4l-1-3-2-1-3 .5-2-3 2-2v-3l-2-2 2-3 3 .5 2-1z"/><circle cx="12" cy="12" r="3"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="m16.5 7.5-2.8 6.3-6.2 2.7 2.8-6.3z"/>',
  needle:'<path d="m12 1 4 17-4-3-4 3zM12 1v14"/>',
  route:'<circle cx="5" cy="17" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 17h6c4 0 4-5 0-5h-2c-4 0-4-6 0-6h6"/>',
  filter:'<path d="M3 6h18M6 12h12M9 18h6"/>',down:'<path d="m6 9 6 6 6-6"/>',back:'<path d="m14 5-7 7 7 7"/>',
  layers:'<path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  book:'<path d="M12 6c-2-2-6-2-10-2v15c4-1 8 0 10 2 2-2 6-3 10-2V4c-4 0-8 0-10 2zm0 0v15"/>',
  bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>', check:'<path d="m4 12 5 5L20 6"/>',
  flag:'<path d="M5 22V3m0 1c5-4 7 3 14 0v10c-7 3-9-4-14-1"/>', pencil:'<path d="m4 16 12-12 4 4L8 20l-5 1zm9-9 4 4"/>',
  pause:'<path d="M8 4v16m8-16v16"/>',bulb:'<path d="M8 15c-5-5-2-12 4-12s9 7 4 12l-1 3H9zm2 6h4"/>',
  save:'<path d="M4 3h13l4 4v14H3V3zm3 0v7h10V3m-10 18v-7h10v7"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>'
};
const mainSave = 'fieldwork-maths.progress.v1';
const canonical = value => JSON.stringify(importProgress(JSON.stringify(value),units));
const learnerDesk = {
  props: {pupil:Object,store:Object,client:Object,remembered:Boolean,newProfile:Boolean},
  emits: ['exit','cancel-transfer'],
  setup(props,{emit}) {
    const {reactive,ref,computed,watch,nextTick,onMounted,onBeforeUnmount} = Vue;
    const adapter = props.store.storageFor(props.pupil.id);
    const loaded = loadProgress(adapter,units);
    let diskSnapshot = adapter.getItem(mainSave);
    const cloudEnabled = Boolean(props.client);
    const pupilDetails = {id:props.pupil.id,name:props.pupil.name};
    const syncPhase = ref(cloudEnabled?'pending':'local');
    const syncLabel = ref(cloudEnabled?'Checking your online save…':'Saved on this device only.');
    const passKept=ref(!props.newProfile||props.remembered);
    const passShown = ref(false),passMessage = ref(''),forgetConfirm = ref(false),leaving = ref(false);
    const matchingDisk = () => {
      if (adapter.getItem(mainSave) !== diskSnapshot) throw new Error('Another tab changed this pupil’s work. Export this copy if needed, then choose the pupil again.');
    };
    const state = reactive(loaded.state);
    const warning=ref(loaded.warning),page=ref('atlas'),stage=ref('explore'),unitId=ref(1),filter=ref('All units'),modal=ref(''),modelKey=ref(0);
    const dialog=ref(null),file=ref(null),answerInput=ref(null),questionTitle=ref(null),hintOpen=ref(false),revealed=ref(false),message=ref('');
    const selectedSkill=ref(null),pendingImport=ref(null),importMessage=ref(''),pending=ref(null);
    const unit=computed(()=>units.find(u=>u.id===unitId.value)),session=computed(()=>state.session);
    const sessionUnit=computed(()=>units.find(u=>u.id===state.session?.unitId));
    const unfinished=computed(()=>Boolean(state.session&&!state.session.done));
    const question=computed(()=>sessionUnit.value?currentQuestion(state,sessionUnit.value):null);
    const progress=u=>unitProgress(state,u);
    const justEarned=ref(false);
    const workshopId=ref(''),workshopStage=ref(null),workshopUnit=ref(1);
    const credits=id=>projectCredits(state,id);
    const projectFor=u=>projectById[getProjectId(state,u.id)];
    const currentBuild=computed(()=>projectById[session.value?.projectId] || (sessionUnit.value && projectFor(sessionUnit.value)) || projectFor(units[0]));
    const workshopProject=computed(()=>projectById[workshopId.value]);
    const workshopEarned=computed(()=>workshopProject.value ? milestonesEarned(credits(workshopId.value)) : 0);
    const viewedStage=computed(()=>Math.min(workshopStage.value ?? workshopEarned.value,workshopEarned.value));
    const sessionStage=computed(()=>Number(session.value?.unlockedStage)||0);
    const activeUnit=computed(()=>units.find(u=>u.id===Number(workshopUnit.value))||units[0]);
    function workshopPath(project,stageNumber){return '#/workshop/'+project.id+(stageNumber===undefined?'':'/'+stageNumber);}
    function enableMotion(){if(!state.settings.motion){state.settings.motion=true;persist();}}
    function chooseUnitProject(e){setProjectId(state,unit.value.id,e.target.value);persist();}
    function buildWith(project,chosenUnit){
      if(unfinished.value && session.value.unitId===chosenUnit.id && currentBuild.value.id===project.id)return go('session');
      requestSession(chosenUnit,'practice',null,project.id);
    }
    // A saved practice set from an older release can still open on its summary.
    function continueProject(){
      if(!session.value?.done || !sessionUnit.value)return;
      startNextPracticeSet(state,sessionUnit.value);
      afterAdvance();
    }
    function launchFeatured(){if(unfinished.value)return go('session');buildWith(currentBuild.value,sessionUnit.value||units[0]);}
    function status(u) {
      const p=progress(u);
      if(p.mastered===p.total && p.explored && p.challenge.independent+p.challenge.assisted>0)return 'Completed';
      if(p.explored || p.skills.some(s=>s.independent+s.assisted>0) || p.challenge.independent+p.challenge.assisted>0 || state.models[u.id] || state.session?.unitId===u.id)return 'In progress';
      return 'Not started';
    }
    const skillsTotal=units.reduce((sum,u)=>sum+u.skills.length,0);
    const secureTotal=computed(()=>units.reduce((sum,u)=>sum+progress(u).mastered,0));
    const exploredTotal=computed(()=>units.filter(u=>progress(u).explored).length);
    const challengeTotal=computed(()=>units.filter(u=>{const c=progress(u).challenge;return c.assisted+c.independent>0;}).length);
    const startedCount=computed(()=>units.filter(u=>status(u)!=='Not started').length);
    const filteredUnits=computed(()=>units.filter(u=>filter.value==='All units'||status(u)===filter.value));
    const modes={explore:'Explore',practice:'Guided practice',challenge:'Field challenge'};
    const stageIcons={explore:'compass',practice:'pencil',challenge:'flag'};
    const switches=[{key:'sound',name:'Answer sounds',description:'A short tone after a correct answer'},{key:'motion',name:'Gentle motion',description:'Short project animations and interface transitions'},{key:'contrast',name:'High contrast',description:'Darker text and stronger outlines'}];
    const modalTitles={transfer:'Open another pupil?',profile:'Pupil profile',settings:'Learning settings',pin:'Your field pin',backup:'Progress & backup',replace:'Choose a session'};
    const lastInSet=computed(()=>session.value?.index+1===session.value?.items.length);
    const nextLabel=computed(()=>{
      if(session.value?.mode==='challenge')return lastInSet.value?'See challenge result':'Next step';
      return lastInSet.value?'Start next practice set':'Next question';
    });
    const nextButton=ref(null),milestoneTitle=ref(null);
    const paceOptions=computed(()=>[...new Set([1,3,5,8,state.settings.pace])].sort((a,b)=>a-b));
    const formatHelp=computed(()=>question.value?.placeValue ? 'Enter the value as a decimal or fraction.' : ({number:'Enter a number. Use a minus sign for a negative value.',pair:'Enter the horizontal coordinate first, then the vertical coordinate. Example: (2, −3).',expression:'Use x for the variable. You can type x^2 for x².',text:'Type your answer in the format requested.'})[question.value?.kind||'number']);
    const report=(phase,text)=>{syncPhase.value=phase;syncLabel.value=text;};
    const sync=createPupilSync({
      client:props.client,pass:props.pupil.code,name:props.pupil.name,
      read:()=>{matchingDisk();return canonical(Vue.toRaw(state));}, normalise:canonical,
      metadata:()=>props.store.getSync(props.pupil.id),acknowledge:meta=>props.store.setSync(props.pupil.id,meta),report,
      apply:json=>{
        matchingDisk();
        const original={...Vue.toRaw(state)};
        Object.assign(state,importProgress(json,units));
        const result=saveProgress(Vue.toRaw(state),adapter);
        if(!result.ok){Object.assign(state,original);throw new Error(result.warning);}
        diskSnapshot=adapter.getItem(mainSave);modelKey.value++;pendingImport.value=null;
        hintOpen.value=false;revealed.value=false;message.value='';
        if(page.value==='session'&&!state.session)go('dashboard');
      }
    });
    const persist=()=>{
      const result=saveProgress(Vue.toRaw(state),adapter);
      if(!result.ok){warning.value=result.warning;report('error',result.warning);return false;}
      diskSnapshot=adapter.getItem(mainSave);sync.changed();return true;
    };
    const transfer=computed(()=>{
      if(!passShown.value||!cloudEnabled||syncPhase.value!=='saved')return null;
      try{return makePupilTransfer(props.pupil.code);}catch{return null;}
    });
    const resumeLabel=computed(()=>unfinished.value?labels[session.value.unitId].name+' · Question '+(session.value.index+1)+' of '+session.value.items.length:'');
    function showPass(){passShown.value=!passShown.value;passMessage.value='';}
    async function copyPass(){
      try{await navigator.clipboard.writeText(props.pupil.code);passMessage.value='Pupil pass copied.';}
      catch{passShown.value=true;passMessage.value='Select and copy the pass below.';}
    }
    function refreshOnline(){return sync.refresh();}
    function resolveOnline(action){return sync.resolve(action);}
    async function leaveProfile(forget=false){
      if(leaving.value)return;
      leaving.value=true;
      try{
        if(!passKept.value && !forgetConfirm.value){
          if(modal.value!=='profile')openModal('profile');
          passMessage.value='Keep your private pass before leaving. This device will forget your name when you leave.';return;
        }
        if(cloudEnabled && ['pending','working'].includes(syncPhase.value))await sync.refresh();
        if(!props.remembered && syncPhase.value!=='saved' && !forgetConfirm.value){
          if(modal.value!=='profile')openModal('profile');
          forgetConfirm.value=true;passMessage.value='Your latest changes have not reached the online save. Export a copy before leaving this device.';return;
        }
        if(forget && props.remembered) props.store.forget(props.pupil.id);
        sync.stop();emit('exit');
      }catch(e){warning.value=e.message;}
      finally{leaving.value=false;}
    }
    function watchOnline(){if(document.visibilityState!=='hidden' && cloudEnabled && syncPhase.value!=='conflict')sync.refresh();}
    function onHide(){if(cloudEnabled && syncPhase.value==='pending')sync.refresh();}
    function watchVisibility(){if(document.visibilityState==='hidden')onHide();else watchOnline();}
    function applySettings(){document.documentElement.dataset.contrast=state.settings.contrast?'high':'normal';document.documentElement.dataset.motion=state.settings.motion?'on':'off';}
    watch(()=>[state.settings.contrast,state.settings.motion],applySettings,{immediate:true,flush:'sync'});
    function go(path){const h='#/'+path;if(location.hash!==h)location.hash=h;else route();}
    const focusMain=()=>nextTick(()=>document.getElementById('main')?.focus({preventScroll:true}));
    function route(){
      const parts=location.hash.replace(/^#\/?/,'').split('/');
      if(parts[0]==='session' && sessionUnit.value){page.value='session';}
      else if(parts[0]==='journal'){page.value='journal';}
      else if(parts[0]==='workshop'){
        const chosen=Object.hasOwn(projectById,parts[1])?projectById[parts[1]]:null;
        if(chosen && (workshopId.value!==chosen.id || page.value!=='workshop'))workshopUnit.value=chosen.unitId;
        workshopId.value=chosen?.id||'';
        workshopStage.value=chosen && /^[0-4]$/.test(parts[2]) ? Number(parts[2]) : null;
        page.value='workshop';
      }
      else if(parts[0]==='unit' && units.some(u=>u.id===Number(parts[1]))){const id=Number(parts[1]);if(unitId.value!==id)selectedSkill.value=null;unitId.value=id;stage.value=Object.hasOwn(modes,parts[2])?parts[2]:'explore';page.value='unit';}
      else if(parts[0]==='atlas')page.value='atlas';
      else page.value='dashboard';
      justEarned.value=false;hintOpen.value=false;message.value='';revealed.value=false;
      document.title=(page.value==='dashboard'?props.pupil.name+'’s dashboard':page.value==='atlas'?'Learning atlas':page.value==='workshop'?(workshopProject.value?.name||'Engineering workshop'):page.value==='journal'?'Field journal':page.value==='unit'?labels[unitId.value].name:'Maths session')+' · Fieldwork Maths';
    }
    function handleHash(){route();window.scrollTo(0,0);focusMain();}
    route();
    onMounted(()=>{
      window.addEventListener('hashchange',handleHash);
      window.addEventListener('online',watchOnline);window.addEventListener('focus',watchOnline);
      document.addEventListener('visibilitychange',watchVisibility);
      if(cloudEnabled)sync.refresh();
      if(cloudEnabled&&props.newProfile&&!props.remembered)openModal('profile');
      else focusMain();
    });
    onBeforeUnmount(()=>{
      window.removeEventListener('hashchange',handleHash);window.removeEventListener('online',watchOnline);
      window.removeEventListener('focus',watchOnline);document.removeEventListener('visibilitychange',watchVisibility);
      sync.stop();
    });
    function primaryAction(){if(unfinished.value)return go('session');const suggested=units.find(u=>status(u)==='In progress')||units.find(u=>status(u)==='Not started')||units[0];go('unit/'+suggested.id+'/explore');}
    function openModal(value){passShown.value=false;passMessage.value='';forgetConfirm.value=false;modal.value=value;importMessage.value='';pendingImport.value=null;nextTick(()=>{if(!dialog.value.open)dialog.value.showModal();});}
    function cancelModal(){if(modal.value==='transfer')emit('cancel-transfer');passShown.value=false;modal.value='';}
    function closeModal(){if(modal.value==='transfer')emit('cancel-transfer');dialog.value.close();passShown.value=false;passMessage.value='';forgetConfirm.value=false;modal.value='';}
    function backdrop(e){if(e.target!==dialog.value)return;const box=dialog.value.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)closeModal();}
    function toggle(key){state.settings[key]=!state.settings[key];persist();}
    function setPace(e){state.settings.pace=Number(e.target.value);persist();}
    function setPin(id){state.settings.pin=id;persist();}
    function saveModel(value){state.models[unit.value.id]=value;markExplored(state,unit.value);persist();}
    function recordExploration(){markExplored(state,unit.value);persist();}
    function sameSession(mode){return unfinished.value&&session.value.unitId===unit.value.id&&session.value.mode===mode;}
    function requestSession(chosen,mode,skill,projectId){
      pending.value={id:chosen.id,mode,skill,projectId};
      // A completed practice answer already belongs to the journal. Switching
      // projects here should not ask the pupil to discard that recorded answer.
      const current=session.value;
      if(unfinished.value && (!current.solved || (current.mode==='challenge' && !lastInSet.value))){
        return openModal('replace');
      }
      startPending();
    }
    function begin(mode,skill=null){requestSession(unit.value,mode,skill,projectFor(unit.value).id);}
    function startPending(){const p=pending.value;if(!p)return;const chosen=units.find(u=>u.id===p.id);if(dialog.value.open)closeModal();setProjectId(state,chosen.id,p.projectId);startSession(state,chosen,p.mode,state.settings.pace,p.skill);pending.value=null;persist();go('session');}
    function resumeExisting(){closeModal();pending.value=null;go('session');}
    function draft(e){session.value.draft=e.target.value;message.value='';persist();}
    function pause(){persist();go('journal');}
    let audioContext;
    function tone(){if(!state.settings.sound)return;try {audioContext ||= new (window.AudioContext||window.webkitAudioContext)();audioContext.resume().catch(()=>{});const o=audioContext.createOscillator(),g=audioContext.createGain(),t=audioContext.currentTime;o.frequency.value=466;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.055,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.18);o.connect(g);g.connect(audioContext.destination);o.start(t);o.stop(t+.2);}catch{/* Text feedback works independently of audio. */}}
    function focusInLesson(target){
      if(!target)return;
      target.focus({preventScroll:true});
      const bounds=target.getBoundingClientRect();
      if(bounds.top<0 || bounds.bottom>window.innerHeight)target.scrollIntoView({block:'nearest'});
    }
    function focusResult(){
      nextTick(()=>focusInLesson(milestoneTitle.value || nextButton.value));
    }
    function check(){
      if(!session.value || session.value.done || session.value.solved)return;
      const result=submitAnswer(state,sessionUnit.value,session.value.draft);
      message.value=result.message;justEarned.value=Boolean(result.unlockedStage);persist();
      if(result.correct){tone();focusResult();}
      else answerInput.value?.focus();
    }
    function hint(){hintOpen.value=!hintOpen.value;if(hintOpen.value){markHint(state);persist();}}
    function reveal(){
      if(!session.value || session.value.done || session.value.solved)return;
      revealSolution(state,sessionUnit.value);
      revealed.value=true;message.value='';persist();focusResult();
    }
    function afterAdvance(){
      justEarned.value=false;hintOpen.value=false;message.value='';revealed.value=false;
      persist();
      nextTick(()=>focusInLesson(questionTitle.value));
    }
    function next(){
      if(!session.value?.solved || session.value.done)return;
      nextQuestion(state,sessionUnit.value);
      afterAdvance();
    }
    function backup(){const a=document.createElement('a');const url=URL.createObjectURL(new Blob([exportProgress(state)],{type:'application/json'}));a.href=url;a.download='fieldwork-maths-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);importMessage.value='Your backup is ready to save.';}
    async function readBackup(e){const f=e.target.files?.[0];e.target.value='';pendingImport.value=null;if(!f)return;try{if(f.size>500000)throw Error('This file is too large for a progress backup.');pendingImport.value=importProgress(await f.text(),units);importMessage.value='Valid progress backup found.';}catch(err){importMessage.value=err.message;}}
    function cancelImport(){pendingImport.value=null;importMessage.value='Current progress kept.';}
    function applyBackup(){if(!pendingImport.value)return;Object.assign(state,pendingImport.value);modelKey.value++;pendingImport.value=null;warning.value='';persist();closeModal();go('journal');}
    return {lastInSet,nextLabel,nextButton,milestoneTitle,pupilDetails,transfer,passKept,cloudEnabled,syncPhase,syncLabel,passShown,passMessage,forgetConfirm,leaving,resumeLabel,requestTransfer:()=>openModal('transfer'),showPass,copyPass,refreshOnline,resolveOnline,leaveProfile,justEarned,projects,credits,projectFor,currentBuild,workshopId,workshopProject,workshopEarned,viewedStage,sessionStage,workshopUnit,activeUnit,workshopPath,milestonesEarned,nextMilestone,enableMotion,chooseUnitProject,buildWith,continueProject,launchFeatured,state,units,labels,image:n=>FIELD_ASSETS[n],pad:n=>String(n).padStart(2,'0'),warning,page,stage,unit,filter,filteredUnits,status,startedCount,progress,session,sessionUnit,unfinished,question,skillsTotal,secureTotal,exploredTotal,challengeTotal,modes,stageIcons,modal,modalTitles,dialog,file,answerInput,questionTitle,hintOpen,revealed,message,selectedSkill,pendingImport,importMessage,modelKey,switches,paceOptions,formatHelp,focusMain,go,primaryAction,openModal,closeModal,backdrop,toggle,setPace,setPin,cancelModal,saveModel,recordExploration,sameSession,begin,startPending,resumeExisting,draft,pause,check,hint,reveal,next,backup,readBackup,applyBackup,cancelImport};
  },
  template:document.getElementById('interface').innerHTML
};
function temporaryStorage(){
  const values=new Map();
  return {get length(){return values.size;},key:i=>[...values.keys()][i]??null,getItem:k=>values.get(k)??null,
    setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)};
}
const app=Vue.createApp({
  setup(){
    const {ref,shallowRef,onMounted,onBeforeUnmount,nextTick,markRaw}=Vue;
    const initialPass=ref(consumePupilTransfer()||'');
    const desk=ref(null);
    const saved=createPupilStore(), active=shallowRef(null), pupils=ref([]), hasLegacy=ref(false), error=ref(''), busy=ref(false);
    const testEndpoint=CLOUD_ENDPOINT&&['localhost','127.0.0.1','[::1]'].includes(new URL(CLOUD_ENDPOINT).hostname);
    const client=CLOUD_ENDPOINT&&window.isSecureContext&&location.protocol!=='file:'&&(location.origin===CLOUD_SITE_ORIGIN||testEndpoint)
      ? markRaw(createCloudClient(CLOUD_ENDPOINT)) : null;
    function readNames(){
      try{pupils.value=saved.list();hasLegacy.value=saved.hasLegacy();}
      catch{error.value='This browser could not read saved pupil names. Check that website storage is allowed.';}
    }
    function enter(pupil,store,remembered,newProfile=false){initialPass.value='';active.value={pupil,store:markRaw(store),remembered,newProfile};error.value='';}
    function select(id){try{enter(saved.get(id),saved,true);}catch(e){error.value=e.message;readNames();}}
    function chooseStore(remember){return remember?saved:createPupilStore(temporaryStorage());}
    function create({name,claimLegacy,remember=true}){
      if(busy.value)return;
      try{
        const remembered=Boolean(remember||!client),store=chooseStore(remembered);
        const pupil=store.create(name,{claimLegacy:Boolean(claimLegacy&&remembered)});
        enter(pupil,store,remembered,true);
      }catch(e){error.value=e.name==='QuotaExceededError'?'This device has no space to save another pupil.':e.message;}
    }
    async function link({code,remember=true}){
      if(!client||busy.value)return;
      busy.value=true;error.value='';
      let created,store;
      try{
        const pass=normalisePupilCode(code);
        store=chooseStore(remember);
        const existing=store.findByCode(pass);
        if(existing){enter(existing,store,remember);return;}
        const online=await client.load(pass);
        if(!online)throw new Error('No online profile was found for that pass. Check the pass or open the original device and check its save status.');
        const data=importProgress(JSON.stringify(online.data.state),units);
        created=store.create(online.data.name,{code:pass});
        const adapter=store.storageFor(created.id), loaded=loadProgress(adapter,units);
        Object.assign(loaded.state,data);
        const written=saveProgress(loaded.state,adapter);
        if(!written.ok)throw new Error(written.warning);
        store.setSync(created.id,{revision:online.revision,base:canonical(data)});
        enter(created,store,remember);
      }catch(e){
        if(created){try{store.forget(created.id);}catch{/* Surface the original error. */}}
        error.value=e.code==='network'?'Connect to the internet to open a pupil pass for the first time.':e.message;
      }finally{busy.value=false;}
    }
    function exit(){
      active.value=null;
      try{history.replaceState(null,'',location.pathname+location.search+'#/dashboard');}
      catch{location.hash='/dashboard';}
      document.documentElement.dataset.contrast='normal';document.documentElement.dataset.motion='off';
      document.title='Choose a pupil · Fieldwork Maths';readNames();window.scrollTo(0,0);
      nextTick(()=>document.querySelector('h1')?.focus({preventScroll:true}));
    }
    readNames();
    document.title='Choose a pupil · Fieldwork Maths';
    function incomingPass(){
      const pass=consumePupilTransfer();if(!pass)return;
      initialPass.value=pass;
      if(active.value)desk.value?.requestTransfer();
    }
    onMounted(()=>{window.addEventListener('storage',readNames);window.addEventListener('hashchange',incomingPass,true);});
    onBeforeUnmount(()=>{window.removeEventListener('storage',readNames);window.removeEventListener('hashchange',incomingPass,true);});
    return {desk,initialPass,active,pupils,hasLegacy,client,error,busy,select,create,link,exit};
  },
  template:`<learner-desk v-if="active" ref="desk" :key="active.pupil.id" :pupil="active.pupil" :store="active.store" :remembered="active.remembered" :new-profile="active.newProfile" :client="client" @cancel-transfer="initialPass=''" @exit="exit"/>
    <template v-else><a class="skip" href="#picker-main">Skip to main content</a><header class="topbar"><div class="topin picker-topbar"><div class="brand"><span class="brandmark"><i-glyph name="rose"/></span><span>Fieldwork <i>Maths</i></span></div></div></header>
    <main id="picker-main" tabindex="-1" aria-labelledby="entry-heading"><pupil-picker :initial-pass="initialPass" :pupils="pupils" :has-legacy="hasLegacy" :cloud-enabled="!!client" :busy="busy" :error="error" @select="select" @create="create" @link="link"/></main></template>`
});
app.component('learner-desk',learnerDesk);
app.component('pupil-picker',pupilPicker);
app.component('pupil-dashboard',pupilDashboard);
app.component('i-glyph',{props:['name'],template:'<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" v-html="drawing"></svg>',computed:{drawing(){return glyphs[this.name]||'';}}});
app.component('model-lab',{props:['unit','initial'],emits:['change'],template:'<div ref="holder"></div>',mounted(){this.controller=mountModel(this.$refs.holder,this.unit.id,this.initial||{},value=>this.$emit('change',value));},beforeUnmount(){this.controller?.destroy();}});
app.component('project-drawing',projectDrawing);
app.component('build-meter',buildMeter);
app.component('stage-film',stageFilm);
app.component('place-value-guide',placeValueGuide);
app.component('test-bench',testBench);
app.mount('#app');
