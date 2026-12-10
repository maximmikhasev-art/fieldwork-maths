// A pupil's random pass stays on their devices. HKDF produces separate keys for
// database access and encryption. The service receives only a bearer and ciphertext.
const utf8 = new TextEncoder();
const prefix = 'fieldwork-maths/progress/v1/';
const maxPlainBytes = 128 * 1024;

function cloudError(code) {
  const error = new Error('Profile sync: ' + code);
  error.code = code;
  return error;
}

function base64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 4096) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 4096));
  }
  return btoa(binary);
}

function unbase64(value) {
  if (typeof value !== 'string' || value.length > 180000) throw cloudError('invalid');
  return Uint8Array.from(atob(value), character => character.charCodeAt(0));
}

async function pupilKeys(pass) {
  if (!globalThis.crypto?.subtle) throw cloudError('unavailable');
  const hex = String(pass).toLowerCase().replace(/[\s-]/g, '');
  if (!/^[0-9a-f]{32}$/.test(hex)) throw cloudError('invalid');
  const bytes = Uint8Array.from(hex.match(/../g), part => parseInt(part, 16));
  const material = await crypto.subtle.importKey('raw', bytes, 'HKDF', false, ['deriveBits', 'deriveKey']);
  const params = purpose => ({
    name: 'HKDF', hash: 'SHA-256', salt: utf8.encode(prefix), info: utf8.encode(purpose)
  });
  const [token, key] = await Promise.all([
    crypto.subtle.deriveBits(params('record-access'), material, 256),
    crypto.subtle.deriveKey(params('encryption'), material, {name:'AES-GCM', length:256}, false, ['encrypt', 'decrypt'])
  ]);
  const bearer = [...new Uint8Array(token)].map(byte => byte.toString(16).padStart(2, '0')).join('');
  return {bearer, key};
}

function algorithm(iv, revision) {
  return {name:'AES-GCM', iv, additionalData:utf8.encode(prefix + revision), tagLength:128};
}

function validRevision(value) {
  return Number.isSafeInteger(value) && value >= 0 && value < Number.MAX_SAFE_INTEGER;
}

function validData(data) {
  return data && typeof data.name === 'string' && data.name.trim().length > 0 &&
    data.name.length <= 128 && typeof data.state === 'object' && data.state !== null && !Array.isArray(data.state);
}

export function createCloudClient(endpoint, fetchImpl = globalThis.fetch) {
  let address;
  try { address = new URL(endpoint); } catch { throw cloudError('unavailable'); }
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(address.hostname);
  if ((address.protocol !== 'https:' && !(address.protocol === 'http:' && loopback)) ||
      address.username || address.password || address.search || address.hash) throw cloudError('unavailable');
  const profileUrl = address.href.replace(/\/$/, '') + '/v1/profile';

  async function request(method, bearer, revision, body) {
    const headers = {Authorization:'Bearer ' + bearer};
    if (revision !== undefined) headers['If-Match'] = '"' + revision + '"';
    if (body) headers['Content-Type'] = 'application/json';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetchImpl(profileUrl, {
        method, headers, body, cache:'no-store', credentials:'omit', referrerPolicy:'no-referrer',
        redirect:'error', signal:controller.signal
      });
      if (response.status === 404 && method === 'GET') return null;
      if (!response.ok) {
        const codes = {400:'invalid', 403:'unavailable', 409:'conflict', 413:'too-large', 429:'rate'};
        throw cloudError(codes[response.status] || 'unavailable');
      }
      try { return await response.json(); } catch { throw cloudError('invalid'); }
    } catch (error) {
      if (typeof error.code === 'string') throw error;
      throw cloudError('network');
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    async load(pass) {
      const {bearer, key} = await pupilKeys(pass);
      const reply = await request('GET', bearer);
      if (reply === null) return null;
      if (!validRevision(reply?.revision) || !reply.revision) throw cloudError('invalid');
      try {
        const iv = unbase64(reply.iv);
        if (iv.length !== 12) throw cloudError('invalid');
        const clear = await crypto.subtle.decrypt(algorithm(iv, reply.revision), key, unbase64(reply.box));
        const data = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(clear));
        if (!validData(data)) throw cloudError('invalid');
        return {revision:reply.revision, data};
      } catch { throw cloudError('invalid'); }
    },
    async save(pass, expectedRevision, data) {
      if (!validRevision(expectedRevision) || !validData(data)) throw cloudError('invalid');
      const clear = utf8.encode(JSON.stringify({name:data.name, state:data.state}));
      if (clear.length > maxPlainBytes) throw cloudError('too-large');
      const {bearer, key} = await pupilKeys(pass);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const revision = expectedRevision + 1;
      const encrypted = await crypto.subtle.encrypt(algorithm(iv, revision), key, clear);
      const reply = await request('PUT', bearer, expectedRevision, JSON.stringify({
        iv:base64(iv), box:base64(new Uint8Array(encrypted))
      }));
      if (reply?.revision !== revision) throw cloudError('invalid');
      return {revision};
    },
    async remove(pass, expectedRevision) {
      if (!validRevision(expectedRevision) || !expectedRevision) throw cloudError('invalid');
      const {bearer} = await pupilKeys(pass);
      const reply = await request('DELETE', bearer, expectedRevision);
      if (reply?.removed !== true) throw cloudError('invalid');
    }
  };
}
