import { missionQuestion, projects } from './projects.js';
import { unitsA } from './units-a.js';
import { unitsB } from './units-b.js';

// All marking and learner records stay on the device. Question text is regenerated
// from its unit, skill and seed, so saved answers never have to contain HTML.
const MAIN_KEY = 'fieldwork-maths.progress.v1';
const BACKUP_KEY = MAIN_KEY + '.previous';
const previousSnapshots = new WeakMap();
const MAX_ANSWER = 200;
const MAX_SEED = 1000000;
const MAX_COUNT = 10000000;
const unitIds = [1, 2, 3, 4, 5, 6];
const curriculum = new Map([...unitsA, ...unitsB].map(unit => [unit.id, unit]));
const defaultProjects = new Map(projects.map(project => [project.unitId, project.id]));
const projectIds = new Set(projects.map(project => project.id));
export const TASKS_PER_STAGE = 5;
export const PROJECT_STAGES = 4;

function cleanNotation(value) {
  return String(value ?? '').trim().replace(/[−–﹣]/g, '-').replace(/[×·⋅]/g, '*')
    .replace(/÷/g, '/').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, digits => '^' +
      [...digits].map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)).join(''));
}
const formatText = value => cleanNotation(value).toLowerCase().replace(/\s+/g, '');
const equalNumber = (a, b) => a === b || Math.abs(a - b) <=
  Math.min(1e-8, Math.max(Math.abs(a), Math.abs(b)) * 1e-12);

function readNumber(input) {
  const text = cleanNotation(input);
  const parts = text.split('/');
  if (parts.length > 2) return null;
  const ns = parts.map(part => {
    const s = part.trim();
    if (!/^[+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s)) return NaN;
    return Number(s.replace(/,/g, ''));
  });
  const value = ns.length === 2 ? ns[0] / ns[1] : ns[0];
  return ns.every(Number.isFinite) && Number.isFinite(value) ? value : null;
}
function readPair(input) {
  let s = cleanNotation(input);
  if (s.startsWith('(') && s.endsWith(')')) s = s.slice(1, -1);
  const entries = s.split(',');
  if (entries.length !== 2) return null;
  const values = entries.map(readNumber);
  return values.every(v => v !== null) ? values : null;
}

// Small grammar for one-variable school polynomials. Coefficients are stored
// in ascending power order. Division is permitted by a non-zero constant.
function readPolynomial(input) {
  const s = cleanNotation(input).toLowerCase();
  if (!s || s.length > MAX_ANSWER) return null;
  const tokens = s.match(/(?:\d+\.?\d*|\.\d+)|[x+*/^()-]|\S/g) || [];
  if (tokens.length > 100) return null;
  let i = 0;
  const invalid = () => { throw new Error('Invalid expression'); };
  const bounded = arr => {
    if (arr.length > 13 || arr.some(n => !Number.isFinite(n) || Math.abs(n) > 1e14)) invalid();
    while (arr.length > 1 && arr.at(-1) === 0) arr.pop();
    return arr;
  };
  const multiply = (left, right) => {
    const result = Array(left.length + right.length - 1).fill(0);
    for (let a = 0; a < left.length; a++) {
      for (let b = 0; b < right.length; b++) result[a + b] += left[a] * right[b];
    }
    return bounded(result);
  };
  function atom() {
    const t = tokens[i++];
    if (t === 'x') return [0, 1];
    if (t === '(') {
      const result = sum();
      if (tokens[i++] !== ')') invalid();
      return result;
    }
    if (t && /^(?:\d+\.?\d*|\.\d+)$/.test(t)) return bounded([Number(t)]);
    invalid();
  }
  function power() {
    let value = atom();
    if (tokens[i] === '^') {
      i++;
      const t = tokens[i++];
      if (!/^\d+$/.test(t || '') || Number(t) > 12) invalid();
      const base = value;
      value = [1];
      for (let j = 0; j < Number(t); j++) value = multiply(value, base);
    }
    return value;
  }
  function signed() {
    if (tokens[i] === '+' || tokens[i] === '-') {
      const sign = tokens[i++] === '-' ? -1 : 1;
      return signed().map(n => n * sign);
    }
    return power();
  }
  function product() {
    let result = signed();
    while (i < tokens.length) {
      const op = tokens[i];
      if (op === '*' || op === '/') i++;
      else if (op !== 'x' && op !== '(') break;
      const right = signed();
      if (op === '/') {
        if (right.length !== 1 || right[0] === 0) invalid();
        result = bounded(result.map(n => n / right[0]));
      } else result = multiply(result, right);
    }
    return result;
  }
  function sum() {
    let result = product();
    while (tokens[i] === '+' || tokens[i] === '-') {
      const sign = tokens[i++] === '+' ? 1 : -1;
      const rhs = product();
      result = bounded(Array.from({length: Math.max(result.length, rhs.length)}, (_, j) =>
        (result[j] || 0) + sign * (rhs[j] || 0)));
    }
    return result;
  }
  try {
    const result = sum();
    return i === tokens.length ? result : null;
  } catch { return null; }
}

function isCollected(input) {
  const source = formatText(input);
  const terms = source.match(/[+-]?[^+-]+/g) || [];
  if (!terms.length || terms.join('') !== source) return false;
  const powers = new Set();
  for (const term of terms) {
    const match = /^([+-]?)(?:(\d+(?:\.\d+)?|\.\d+)(?:\/(\d+))?)?(\*?x)?(?:\^(\d+))?$/.exec(term);
    if (!match) return false;
    const [, , coefficient, denominator, variable, exponent] = match;
    if (!coefficient && !variable || exponent && !variable || variable === '*x' && !coefficient) return false;
    const power = variable ? Number(exponent || 1) : 0;
    if (exponent && power < 2) return false;
    const scalar = Number(coefficient ?? 1) / Number(denominator ?? 1);
    if (coefficient && variable && scalar === 1 || scalar === 0 && (variable || terms.length > 1)) return false;
    if (powers.has(power)) return false;
    powers.add(power);
  }
  return true;
}
function parseAnswer(kind, input) {
  if (kind === 'pair') return readPair(input);
  if (kind === 'expression') return readPolynomial(input);
  if (kind === 'text') return formatText(input) || null;
  return readNumber(input);
}
function same(kind, left, right) {
  if (left == null || right == null) return false;
  if (kind === 'pair' || kind === 'expression') {
    return left.length === right.length && left.every((n, i) => equalNumber(n, right[i]));
  }
  return kind === 'text' ? left === right : equalNumber(left, right);
}
export function validateAnswer(question, input) {
  const raw = String(input ?? '').trim();
  const kind = question.kind || 'number';
  if (!raw) return {correct:false, valid:false, message:'Enter an answer when you are ready.'};
  if (raw.length > MAX_ANSWER) return {correct:false, valid:false, message:'Use a shorter answer.'};
  const actual = parseAnswer(kind, raw);
  if (actual === null) {
    const directions = {
      pair:'Write two numbers separated by a comma, for example (3, −2).',
      expression:'Use numbers, x, brackets and the signs +, −, *, / or ^.',
      number:'Enter a number, such as −2, 0.5 or 1/2. Use the answer box for the value.',
      text:'Enter the requested answer.'
    };
    return {correct:false, valid:false, message:directions[kind] || directions.number};
  }
  if (same(kind, actual, parseAnswer(kind, question.answer))) {
    if (kind === 'expression' && question.simplified && !isCollected(raw)) {
      return {correct:false, valid:true, message:'Your expression has the right value. Collect like terms and write each power of x once in its simplest form.'};
    }
    return {correct:true, valid:true, message:'Correct. ' + (question.solution || '')};
  }
  for (const [mistake, feedback] of Object.entries(question.wrong || {})) {
    if (same(kind, actual, parseAnswer(kind, mistake)) || formatText(raw) === formatText(mistake)) {
      return {correct:false, valid:true, message:feedback};
    }
  }
  return {correct:false, valid:true, message:question.hint || 'Check your steps and try again.'};
}

export const defaultSettings = Object.freeze({sound:false,motion:false,contrast:false,pace:3,theme:'pine',pin:1});
export function freshState() {
  return {version:1,settings:{...defaultSettings},units:{},models:{},projects:{choices:{},credits:{}},session:null};
}
const emptyCount = () => ({independent:0,assisted:0});
const isObject = o => o !== null && typeof o === 'object' && !Array.isArray(o);
function record(state, unit) {
  let r = state.units[unit.id];
  if (!r) r = state.units[unit.id] = {skills:[],challenge:emptyCount(),explored:false};
  while (r.skills.length < unit.skills.length) r.skills.push(emptyCount());
  return r;
}
export function unitProgress(state, unit) {
  const r = state.units[unit.id];
  const skills = unit.skills.map((_, i) => ({...(r?.skills[i] || emptyCount())}));
  return {skills,challenge:{...(r?.challenge || emptyCount())},explored:Boolean(r?.explored),
    mastered:skills.filter(s => s.independent >= 2).length,total:skills.length};
}
export function markExplored(state, unit) { record(state, unit).explored = true; }
// Units can contribute to the same project. A session snapshots its project so
// changing a preference never moves a paused question or its earned credits.
export function getProjectId(state, unitId) {
  return state.projects.choices[unitId] ?? defaultProjects.get(unitId);
}
export function setProjectId(state, unitId, projectId) {
  if (!defaultProjects.has(unitId) || !projectIds.has(projectId)) throw new RangeError('Choose a listed unit and project.');
  state.projects.choices[unitId] = projectId;
}
export function projectCredits(state, projectId) {
  return state.projects.credits[projectId] ?? 0;
}
function nextProjectStage(state, projectId) {
  return Math.min(PROJECT_STAGES, 1 + Math.floor(projectCredits(state, projectId) / TASKS_PER_STAGE));
}

const freshSeed = () => Math.floor(Math.random() * MAX_SEED);
function skillSeed(state, id, skill, scheduled = 0) {
  const evidence = state.units[id]?.skills?.[skill] || emptyCount();
  return (101 * id + 23 * skill + evidence.independent + evidence.assisted + scheduled) % MAX_SEED;
}

// Select skills with least independent evidence first. Within a session a small
// scheduling cost gives different skills a turn. Assisted items get a new example.
function chooseSkills(state, unit, count, preferred) {
  const stats = unitProgress(state, unit).skills;
  if (Number.isInteger(preferred) && stats[preferred]) return Array(count).fill(preferred);
  const scheduled = stats.map(() => 0);
  return Array.from({length:count}, () => {
    let min = Infinity;
    let best = 0;
    stats.forEach((s, i) => {
      const score = Math.min(s.independent, 100) + scheduled[i] - Math.min(s.assisted, 10) * 0.001;
      if (score < min) { min = score; best = i; }
    });
    scheduled[best]++;
    return best;
  });
}
export function startSession(state, unit, mode='practice', count=state.settings.pace, preferredSkill=null, projectId=getProjectId(state,unit.id)) {
  if (!unitIds.includes(unit.id) || !unit.skills?.length || !['practice','challenge'].includes(mode)) throw new Error('Select a valid unit and activity.');
  if (!projectIds.has(projectId)) throw new Error('Select a valid project.');
  const seed = freshSeed();
  const length = Math.max(1,Math.min(12, Math.trunc(Number(count)) || defaultSettings.pace));
  const planned = unit.skills.map(() => 0);
  const items = mode === 'challenge' ? unit.challenge(seed).steps.map((_, i) => ({skill:i,seed}))
    : chooseSkills(state,unit,length,preferredSkill).map(skill =>
        ({skill,seed:skillSeed(state, unit.id, skill, planned[skill]++)}));
  if (!items.length) throw new Error('This activity has no questions.');
  state.session = {unitId:unit.id,mode,seed,items,index:0,assisted:false,solved:false,attempts:0,
    bank:1,projectId,projectStage:nextProjectStage(state,projectId),outcome:'pending',unlockedStage:0,
    challengeAssisted:false,answer:'',draft:'',done:false};
  // Mixed sets omit the field, so older saves keep the same canonical snapshot.
  if (mode === 'practice' && Number.isInteger(preferredSkill) && unit.skills[preferredSkill]) {
    state.session.focusSkill = preferredSkill;
  }
  return state.session;
}
export function currentQuestion(state, unit) {
  const s = state.session;
  if (!s || s.done || unit.id !== s.unitId) return null;
  const item = s.items[s.index];
  if (s.mode === 'challenge') return unit.challenge(s.seed).steps[s.index];
  const skill = unit.skills[item.skill];
  // Custom question banks keep their authored generators even when their unit
  // and skill indices match a skill in the shipped curriculum.
  if (s.bank === 1 && curriculum.get(unit.id)?.skills[item.skill]?.make === skill.make) {
    const task = missionQuestion(s.projectId, unit, item.skill, item.seed, s.projectStage);
    if (task) return task;
  }
  return skill.make(item.seed);
}
export function markHint(state) {
  const s = state.session;
  if (s && !s.done && !s.solved) s.assisted = true;
}
function completeItem(state, unit, outcome) {
  const s = state.session;
  if (s.solved) return;
  s.solved = true;
  s.outcome = outcome;
  if (outcome === 'answered') {
    const before = projectCredits(state, s.projectId);
    const after = Math.min(MAX_COUNT, before + 1);
    state.projects.credits[s.projectId] = after;
    if (after !== before && after <= PROJECT_STAGES * TASKS_PER_STAGE && after % TASKS_PER_STAGE === 0) {
      s.unlockedStage = after / TASKS_PER_STAGE;
    }
  }
  const r = record(state,unit);
  const item = s.items[s.index];
  if (s.mode === 'practice') {
    r.skills[item.skill][s.assisted ? 'assisted' : 'independent']++;
    if (s.assisted && s.index + 1 < s.items.length) s.items[s.index+1].skill = item.skill;
  } else {
    s.challengeAssisted ||= s.assisted;
    if (s.index === s.items.length - 1) r.challenge[s.challengeAssisted ? 'assisted' : 'independent']++;
  }
}
export function submitAnswer(state, unit, input) {
  const q = currentQuestion(state,unit);
  if (!q) return {correct:false, valid:false, creditEarned:false, unlockedStage:0, message:'Open an activity first.'};
  const s = state.session;
  if (s.solved) return {correct:true, valid:true, creditEarned:false, unlockedStage:0, message:'This answer is already recorded.'};
  const result = {...validateAnswer(q,input), creditEarned:false, unlockedStage:0};
  s.draft = String(input ?? '').slice(0,MAX_ANSWER);
  if (!result.valid) return result;
  s.attempts++;
  if (result.correct) {
    s.answer = s.draft;
    completeItem(state,unit,'answered');
    result.creditEarned = true;
    result.unlockedStage = s.unlockedStage;
  } else {
    s.assisted = true;
    // The place-value chart already expands the learner’s own number on a retry.
    if (s.mode === 'practice' && s.attempts >= 2 && !q.placeValue) {
      const example = unit.skills[s.items[s.index].skill].worked;
      if (example) result.message += ' Compare this worked example. ' + example;
    }
  }
  return result;
}
export function revealSolution(state, unit) {
  const q = currentQuestion(state,unit);
  if (!q) return null;
  const s = state.session;
  if (!s.solved) {
    s.assisted = true;
    s.answer = String(q.answer);
    completeItem(state,unit,'revealed');
  }
  return {correct:true, creditEarned:false, unlockedStage:0, message:q.solution,answer:q.answer};
}
export function startNextPracticeSet(state, unit) {
  const previous = state.session;
  if (!previous?.done || previous.unitId !== unit.id) return previous;
  return startSession(state, unit, 'practice', state.settings.pace, previous.focusSkill, previous.projectId);
}

// A practice view can opt straight into the next set. Explicitly finishing a
// set still works for callers that request a single session, and challenges
// always end after their authored final step.
export function nextQuestion(state, continuePracticeIn) {
  const s = state.session;
  if (!s || !s.solved || s.done) return s;
  if (s.index === s.items.length - 1) {
    s.done = true;
    if (s.mode === 'practice' && continuePracticeIn?.id === s.unitId) {
      return startNextPracticeSet(state, continuePracticeIn);
    }
  } else {
    s.index++;
    if (s.mode === 'practice') {
      const item = s.items[s.index];
      item.seed = skillSeed(state, s.unitId, item.skill);
    }
    Object.assign(s,{assisted:false,solved:false,attempts:0,answer:'',draft:'',outcome:'pending',
      unlockedStage:0,projectStage:nextProjectStage(state,s.projectId)});
  }
  return s;
}
// Validate an entire import before replacing any progress. Only known fields and
// plain bounded model settings are retained. Older version-1 files may omit models.
const invalidFile = () => { throw new Error('This file does not contain valid Fieldwork Maths progress.'); };
function integer(value, min, max) {
  if (!Number.isSafeInteger(value) || value < min || value > max) invalidFile();
  return value;
}
function boolean(value) {
  if (typeof value !== 'boolean') invalidFile();
  return value;
}
function string(value, max) {
  if (typeof value !== 'string' || value.length > max) invalidFile();
  return value;
}
function counter(value) {
  if (!isObject(value)) invalidFile();
  return {independent:integer(value.independent,0,MAX_COUNT),assisted:integer(value.assisted,0,MAX_COUNT)};
}
function cleanSettings(value) {
  if (!isObject(value)) invalidFile();
  const settings = {...defaultSettings};
  for (const key of ['sound','motion','contrast']) if (key in value) settings[key] = boolean(value[key]);
  if ('pace' in value) settings.pace = integer(value.pace,1,12);
  if ('pin' in value) settings.pin = integer(value.pin,1,6);
  if ('theme' in value && /^[a-z][a-z0-9-]{0,30}$/.test(string(value.theme,31))) settings.theme = value.theme;
  return settings;
}
function cleanModels(models) {
  const result = {};
  if (models === undefined) return result;
  if (!isObject(models) || Object.keys(models).length > 6) invalidFile();
  for (const [unit, obj] of Object.entries(models)) {
    if (!/^[1-6]$/.test(unit) || !isObject(obj) || Object.keys(obj).length > 24) invalidFile();
    const saved = {};
    for (const [key, val] of Object.entries(obj)) {
      if (!/^[a-zA-Z][a-zA-Z0-9_]{0,30}$/.test(key) || ['constructor','prototype','__proto__'].includes(key)) invalidFile();
      if (typeof val === 'boolean' || typeof val === 'number' && Number.isFinite(val) && Math.abs(val) <= 1e8) saved[key] = val;
      else if (typeof val === 'string' && val.length <= 80) saved[key] = val;
      else invalidFile();
    }
    result[unit] = saved;
  }
  return result;
}
function cleanProjects(value, units) {
  const result = {choices:{},credits:{}};
  if (value === undefined) {
    // Legacy records combined solved-after-help and revealed items in one
    // count. Only independent evidence proves that the learner gave an answer.
    // The shipped legacy challenges all consist of three steps.
    for (const [unitId, record] of Object.entries(units)) {
      const earned = record.skills.reduce((sum, skill) => sum + skill.independent, 0)
        + 3 * record.challenge.independent;
      if (earned) result.credits[defaultProjects.get(Number(unitId))] = Math.min(MAX_COUNT, earned);
    }
    return result;
  }
  if (!isObject(value) || !isObject(value.choices) || !isObject(value.credits)) invalidFile();
  for (const [unitId, projectId] of Object.entries(value.choices)) {
    if (!/^[1-6]$/.test(unitId) || !projectIds.has(projectId)) invalidFile();
    result.choices[unitId] = projectId;
  }
  for (const [projectId, count] of Object.entries(value.credits)) {
    if (!projectIds.has(projectId)) invalidFile();
    result.credits[projectId] = integer(count,0,MAX_COUNT);
  }
  return result;
}
function cleanSession(value, units, state) {
  if (value === null) return null;
  if (!isObject(value) || !['practice','challenge'].includes(value.mode) || !Array.isArray(value.items)) invalidFile();
  const id = integer(value.unitId,1,6);
  const unit = units?.find(u => u.id === id);
  if (units && !unit) invalidFile();
  const seed = integer(value.seed,0,MAX_SEED - 1);
  const length = integer(value.items.length,1,20);
  const challengeSteps = unit && value.mode === 'challenge' ? unit.challenge(seed).steps.length : null;
  if (challengeSteps !== null && length !== challengeSteps) invalidFile();
  const items = value.items.map((item,i) => {
    if (!isObject(item)) invalidFile();
    const skill = integer(item.skill,0,value.mode === 'challenge' ? length-1 : (unit?.skills.length ?? 64)-1);
    if (value.mode === 'challenge' && skill !== i) invalidFile();
    return {skill,seed:integer(item.seed,0,MAX_SEED-1)};
  });
  const session = {unitId:id,mode:value.mode,seed,items,index:integer(value.index,0,length-1),
    assisted:boolean(value.assisted),solved:boolean(value.solved),attempts:integer(value.attempts,0,MAX_COUNT),
    challengeAssisted:boolean(value.challengeAssisted ?? false),answer:string(value.answer,MAX_ANSWER),
    draft:string(value.draft,MAX_ANSWER),done:boolean(value.done)};
  if (session.done && (!session.solved || session.index !== length-1)) invalidFile();
  // Preserve the generator used to write the original question, even if a
  // learner imports their file after the project's default changes.
  session.bank = value.bank === undefined ? 0 : integer(value.bank,0,1);
  session.projectId = value.projectId === undefined && session.bank === 0
    ? defaultProjects.get(id) : value.projectId;
  if (!projectIds.has(session.projectId)) invalidFile();
  session.projectStage = value.projectStage === undefined && session.bank === 0
    ? nextProjectStage(state,session.projectId) : integer(value.projectStage,1,PROJECT_STAGES);
  session.outcome = value.outcome === undefined && session.bank === 0
    ? (session.solved ? 'legacy' : 'pending') : value.outcome;
  session.unlockedStage = value.unlockedStage === undefined && session.bank === 0
    ? 0 : integer(value.unlockedStage,0,PROJECT_STAGES);
  const allowedOutcomes = session.bank === 0 ? ['pending','answered','revealed','legacy'] : ['pending','answered','revealed'];
  if (!allowedOutcomes.includes(session.outcome) || session.solved === (session.outcome === 'pending') ||
    session.outcome === 'revealed' && !session.assisted ||
    session.unlockedStage && (session.outcome !== 'answered' ||
        projectCredits(state,session.projectId) < session.unlockedStage * TASKS_PER_STAGE)) invalidFile();
  if (value.focusSkill !== undefined) {
    if (session.mode !== 'practice') invalidFile();
    session.focusSkill = integer(value.focusSkill, 0, (unit?.skills.length ?? 64) - 1);
  }
  return session;
}
export function exportProgress(state) {
  return JSON.stringify(state,null,2);
}
export function importProgress(json, units) {
  if (typeof json !== 'string' || json.length > 500000) invalidFile();
  let value;
  try { value = JSON.parse(json); } catch { invalidFile(); }
  if (!isObject(value)) invalidFile();
  if (value.version !== 1) throw new Error('This file uses an unrecognised progress version.');
  if (!isObject(value.units) || Object.keys(value.units).length > 6) invalidFile();
  const result = freshState();
  result.settings = cleanSettings(value.settings);
  for (const [key, obj] of Object.entries(value.units)) {
    const unit = units?.find(u => u.id === Number(key));
    if (!/^[1-6]$/.test(key) || units && !unit || !isObject(obj) || !Array.isArray(obj.skills) ||
      obj.skills.length > (unit?.skills.length ?? 64)) invalidFile();
    result.units[key] = {skills:obj.skills.map(counter),challenge:counter(obj.challenge),explored:boolean(obj.explored)};
  }
  result.models = cleanModels(value.models);
  result.projects = cleanProjects(value.projects,result.units);
  result.session = cleanSession(value.session,units,result);
  return result;
}
export function loadProgress(storage, units) {
  const fallback = freshState();
  try {
    const target = storage ?? globalThis.localStorage;
    const raw = target.getItem(MAIN_KEY);
    const backup = target.getItem(BACKUP_KEY);
    const stored = [raw,backup];
    for (let i = 0; i < stored.length; i++) {
      if (!stored[i]) continue;
      try {
        const state = importProgress(stored[i], units);
        previousSnapshots.set(state,raw);
        return {state,warning:i === 1 ? 'The latest save could not be read. Your previous save has been restored.' : ''};
      } catch { /* Try the other snapshot. */ }
    }
    previousSnapshots.set(fallback, raw);
    return {state:fallback,warning:raw || backup ? 'The saved progress could not be read. You can import a backup.' : ''};
  } catch {
    return {state:fallback,warning:'Browser saving is unavailable. Export your progress before leaving.'};
  }
}
export function saveProgress(state, storage) {
  try {
    const target = storage ?? globalThis.localStorage;
    const raw = target.getItem(MAIN_KEY);
    const json = JSON.stringify(state);
    if (previousSnapshots.has(state) && previousSnapshots.get(state) !== raw && json !== raw) {
      return {ok:false,warning:'Another tab saved newer progress. Export this tab’s progress before reloading.'};
    }
    if (raw && raw !== json) {
      // A backup is optional if storage is nearly full. Never rotate an unreadable
      // snapshot into the recovery slot.
      try { importProgress(raw); target.setItem(BACKUP_KEY,raw); } catch { /* Keep the existing recovery copy. */ }
    }
    target.setItem(MAIN_KEY,json);
    previousSnapshots.set(state,json);
    return {ok:true,warning:''};
  } catch {
    return {ok:false,warning:'Progress could not be saved on this device. Export your progress before leaving.'};
  }
}
