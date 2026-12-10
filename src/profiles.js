// An entry belongs to this browser. Only a pupil's private pass can identify
// the same profile on another device. Display names are never storage keys.
const ROOT = 'fieldwork-maths.pupil.v1.';
const ENTRY = ROOT + 'entry.';
const LEGACY = 'fieldwork-maths.progress.v1';
const PREVIOUS = LEGACY + '.previous';
const CLAIMED = ROOT + 'legacy-claimed';
const ID = /^[0-9a-f]{32}$/;

function randomHex() {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

export function normalisePupilCode(value) {
  const hex = String(value ?? '').replace(/[-\s]/g, '').toLowerCase();
  if (!ID.test(hex)) throw new Error('Enter the 32 letters and digits from your pupil pass.');
  return hex.match(/.{4}/g).join('-');
}

export function makePupilCode() {
  return normalisePupilCode(randomHex());
}

function pupilName(value) {
  if (typeof value !== 'string' || /[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(value)) {
    throw new Error('Enter a first name or nickname.');
  }
  const name = value.normalize('NFC').trim().replace(/\s+/g, ' ');
  if (!name.length || [...name].length > 40) throw new Error('Use a first name or nickname of 1 to 40 characters.');
  return name;
}

export function createPupilStore(storage) {
  // Accessing the localStorage property itself can throw when storage is blocked.
  const target = () => storage ?? globalThis.localStorage;
  const dataKey = (id,key) => ROOT + 'data.' + id + '.' + key;
  const syncKey = id => ROOT + 'cloud.' + id;

  function readEntry(id) {
    if (typeof id !== 'string' || !ID.test(id)) throw new Error('Choose a pupil saved on this device.');
    const raw = target().getItem(ENTRY + id);
    if (raw === null) throw new Error('This pupil is no longer saved on this device.');
    const entry = JSON.parse(raw);
    if (entry.id !== id) throw new Error('The saved pupil details could not be read.');
    return {id, name:pupilName(entry.name), code:normalisePupilCode(entry.code), claimedLegacy:entry.claimedLegacy === true};
  }

  function entries() {
    const store = target();
    const result = [];
    for (let i = 0; i < store.length; i++) {
      const key = store.key(i);
      if (key?.startsWith(ENTRY)) result.push(readEntry(key.slice(ENTRY.length)));
    }
    return result.sort((a,b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  }

  function details({id,name,code}) { return {id,name,code}; }

  function hasLegacy() {
    return !target().getItem(CLAIMED) && !!(target().getItem(LEGACY) || target().getItem(PREVIOUS)) &&
      !entries().some(entry => entry.claimedLegacy);
  }

  function findByCode(code) {
    const normalised = normalisePupilCode(code);
    const entry = entries().find(candidate => candidate.code === normalised);
    return entry ? details(entry) : null;
  }

  function create(value, {claimLegacy = false, code} = {}) {
    const name = pupilName(value);
    const pass = code === undefined ? makePupilCode() : normalisePupilCode(code);
    const existing = findByCode(pass);
    if (existing) return existing;
    const id = randomHex();
    const store = target();
    if (store.getItem(ENTRY + id) !== null) throw new Error('Please create the pupil profile again.');
    const claim = claimLegacy && hasLegacy();
    // The entry becomes visible only after both snapshots have been copied.
    // Keeping the originals intact also protects a pre-upgrade tab's work.
    try {
      if (claim) {
        for (const key of [LEGACY,PREVIOUS]) {
          const snapshot = store.getItem(key);
          if (snapshot !== null) store.setItem(dataKey(id,key),snapshot);
        }
      }
      store.setItem(ENTRY + id,JSON.stringify({id,name,code:pass,claimedLegacy:claim}));
    } catch (error) {
      for (const key of [LEGACY,PREVIOUS]) {
        try { store.removeItem(dataKey(id,key)); } catch { /* Storage may be unavailable. */ }
      }
      throw error;
    }
    return {id,name,code:pass};
  }

  function forget(id) {
    const entry = readEntry(id);
    const store = target();
    // Forgetting a migrated pupil must never offer their old work to another child.
    if (entry.claimedLegacy) {
      store.setItem(CLAIMED,'1');
      store.removeItem(LEGACY);
      store.removeItem(PREVIOUS);
    }
    store.removeItem(syncKey(id));
    store.removeItem(dataKey(id,PREVIOUS));
    store.removeItem(dataKey(id,LEGACY));
    store.removeItem(ENTRY + id);
  }

  function storageFor(id) {
    readEntry(id);
    function keyFor(key) {
      if (key !== LEGACY && key !== PREVIOUS) throw new Error('Unknown pupil save.');
      return dataKey(id,key);
    }
    return {
      getItem(key) { return target().getItem(keyFor(key)); },
      setItem(key,value) {
        // A second tab could still hold an adapter after this device forgot a pupil.
        if (target().getItem(ENTRY + id) === null) throw new Error('This device forgot the pupil profile.');
        target().setItem(keyFor(key),value);
      }
    };
  }

  function parseSync(value) {
    if (!value || !Number.isSafeInteger(value.revision) || value.revision < 0 ||
        !(value.base === null || typeof value.base === 'string' && value.base.length <= 500000)) {
      throw new Error('The saved sync details could not be read. Keep this device’s progress before continuing.');
    }
    return {revision:value.revision,base:value.base};
  }

  function getSync(id) {
    readEntry(id);
    const raw = target().getItem(syncKey(id));
    return raw === null ? {revision:0,base:null} : parseSync(JSON.parse(raw));
  }

  function setSync(id,value) {
    const record = parseSync(value);
    const previous = getSync(id);
    // A slower tab can finish its network request after a newer save.
    if (previous.revision > record.revision ||
        previous.revision === record.revision && previous.base !== null && previous.base !== record.base) {
      throw new Error('Another tab saved newer progress. Open the pupil profile again.');
    }
    target().setItem(syncKey(id),JSON.stringify(record));
  }

  return {create,forget,findByCode,hasLegacy,storageFor,getSync,setSync,
    get:id => details(readEntry(id)),list:() => entries().map(({id,name}) => ({id,name}))};
}
