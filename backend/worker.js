// The only pupil route is fixed. The request bearer never appears in a URL, log
// or database field. All reads, updates and deletion address one derived key.
const maxBox = 174784; // base64 of 128 KiB plus the GCM tag
const maxRequest = maxBox + 256;
const newProfilesPerDay = 500;
const utf8 = new TextEncoder();
const defaultOrigin = 'https://maximmikhasev-art.github.io';
const ready = new WeakMap();

// Embedded so pasting this module into the dashboard only needs a DB binding.
// The migration in migrations/0001_profiles.sql uses the same statements.
const schema = [
  `CREATE TABLE IF NOT EXISTS pupil_records (
    lookup TEXT PRIMARY KEY NOT NULL,
    revision INTEGER NOT NULL CHECK (revision > 0),
    iv TEXT NOT NULL CHECK (length(iv) = 16),
    box TEXT NOT NULL CHECK (length(box) BETWEEN 24 AND 174784)
) WITHOUT ROWID`,
  `CREATE TABLE IF NOT EXISTS creation_budget (
    singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
    day TEXT NOT NULL,
    total INTEGER NOT NULL
)`,
  `INSERT OR IGNORE INTO creation_budget VALUES (1, '', 0)`,
  `CREATE TRIGGER IF NOT EXISTS count_new_record AFTER INSERT ON pupil_records
BEGIN
    UPDATE creation_budget
    SET total = CASE WHEN day = date('now') THEN total + 1 ELSE 1 END,
        day = date('now')
    WHERE singleton = 1;
END`,
  `CREATE TABLE IF NOT EXISTS request_budget (
    bucket INTEGER PRIMARY KEY CHECK (bucket BETWEEN 0 AND 8191),
    minute INTEGER NOT NULL,
    total INTEGER NOT NULL
)`
];

async function ensureSchema(db) {
  if (!db) throw new Error('Missing D1 binding');
  if (!ready.has(db)) {
    const check = (async () => {
      try {
        await db.prepare(`SELECT (SELECT lookup FROM pupil_records LIMIT 0),
          (SELECT singleton FROM creation_budget LIMIT 0), (SELECT bucket FROM request_budget LIMIT 0)`).first();
      } catch (error) {
        if (!String(error?.message || error).includes('no such table')) throw error;
        await db.batch(schema.map(statement => db.prepare(statement)));
      }
    })().catch(error => {ready.delete(db); throw error;});
    ready.set(db, check);
  }
  return ready.get(db);
}

async function admitted(env, rateKey, create) {
  const binding = create ? env.CREATE_LIMIT : env.REQUEST_LIMIT;
  if (binding) return (await binding.limit({key:rateKey})).success;
  // A dashboard Worker can use D1 alone. Only a 12-bit, daily-rotating network
  // bucket is kept; old counters reset as the fixed slots are reused.
  const bucket = parseInt(rateKey.slice(0, 3), 16) + (create ? 4096 : 0);
  const minute = Math.floor(Date.now() / 60000);
  const result = await env.DB.prepare(`
    INSERT INTO request_budget (bucket, minute, total) VALUES (?, ?, 1)
    ON CONFLICT(bucket) DO UPDATE SET minute = excluded.minute,
      total = CASE WHEN request_budget.minute = excluded.minute THEN request_budget.total + 1 ELSE 1 END
    WHERE request_budget.minute <> excluded.minute OR request_budget.total < ?
  `).bind(bucket, minute, create ? 60 : 750).run();
  return result.meta.changes === 1;
}


async function digest(value) {
  const bytes = await crypto.subtle.digest('SHA-256', utf8.encode(value));
  return [...new Uint8Array(bytes)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

async function bodyWithinLimit(request) {
  if (Number(request.headers.get('Content-Length')) > maxRequest) return {status:413};
  const reader = request.body?.getReader();
  if (!reader) return {status:400};
  const chunks = [];
  let count = 0;
  while (true) {
    const {done, value} = await reader.read();
    if (done) break;
    count += value.byteLength;
    if (count > maxRequest) {
      await reader.cancel();
      return {status:413};
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(count);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try { return {value:JSON.parse(new TextDecoder().decode(bytes))}; }
  catch { return {status:400}; }
}

function validEnvelope(value) {
  return value && typeof value.iv === 'string' && /^[a-zA-Z0-9+/]{16}$/.test(value.iv) &&
    typeof value.box === 'string' && value.box.length >= 24 && value.box.length <= maxBox &&
    value.box.length % 4 === 0 && /^[a-zA-Z0-9+/]+={0,2}$/.test(value.box);
}

function revisionHeader(request) {
  const match = /^"(0|[1-9][0-9]{0,15})"$/.exec(request.headers.get('If-Match') || '');
  const revision = match ? Number(match[1]) : NaN;
  return Number.isSafeInteger(revision) && revision < Number.MAX_SAFE_INTEGER ? revision : null;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const headers = {
      'Cache-Control':'no-store', 'Vary':'Origin', 'X-Content-Type-Options':'nosniff',
      'Referrer-Policy':'no-referrer'
    };
    const json = (data, status = 200) => Response.json(data, {status, headers});
    const fail = status => json({error:status}, status);
    const url = new URL(request.url);
    if (url.pathname === '/health' && request.method === 'GET') {
      return json({service:'fieldwork-maths-sync', protocol:1});
    }
    if (url.pathname !== '/v1/profile' || url.search) return fail(404);
    const origins = (env.ALLOWED_ORIGINS ?? defaultOrigin).split(',').map(value => value.trim()).filter(Boolean);
    if (!origin || origin === 'null' || !origins.includes(origin)) return fail(403);
    headers['Access-Control-Allow-Origin'] = origin;
    if (request.method === 'OPTIONS') {
      Object.assign(headers, {
        'Access-Control-Allow-Methods':'GET, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers':'Authorization, Content-Type, If-Match',
        'Access-Control-Max-Age':'600'
      });
      return new Response(null, {status:204, headers});
    }
    if (!['GET', 'PUT', 'DELETE'].includes(request.method)) return fail(405);
    const auth = /^Bearer ([0-9a-f]{64})$/.exec(request.headers.get('Authorization') || '');
    if (!auth) return fail(401);

    try {
      // This rate key is ephemeral; the database never receives a network address.
      const rateKey = await digest(new Date().toISOString().slice(0, 10) + '/' +
        (request.headers.get('CF-Connecting-IP') || 'local'));
      await ensureSchema(env.DB);
      if (!(await admitted(env, rateKey, false))) return fail(429);
      const lookup = await digest('fieldwork-maths/v1/lookup/' + auth[1]);
      if (request.method === 'GET') {
        const row = await env.DB.prepare('SELECT revision, iv, box FROM pupil_records WHERE lookup = ?')
          .bind(lookup).first();
        return row ? json(row) : fail(404);
      }

      const revision = revisionHeader(request);
      if (revision === null) return fail(400);
      if (request.method === 'DELETE') {
        if (!revision) return fail(400);
        const result = await env.DB.prepare('DELETE FROM pupil_records WHERE lookup = ? AND revision = ?')
          .bind(lookup, revision).run();
        return result.meta.changes === 1 ? json({removed:true}) : fail(409);
      }

      if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return fail(415);
      if (revision === 0 && !(await admitted(env, rateKey, true))) return fail(429);
      const body = await bodyWithinLimit(request);
      if (body.status) return fail(body.status);
      if (!validEnvelope(body.value)) return fail(400);
      const {iv, box} = body.value;
      if (revision === 0) {
        // Admission, insertion and the budget trigger run in one SQLite statement.
        const result = await env.DB.prepare(`
          INSERT INTO pupil_records (lookup, revision, iv, box)
          SELECT ?, 1, ?, ? FROM creation_budget
          WHERE singleton = 1 AND (day <> date('now') OR total < ?)
          ON CONFLICT(lookup) DO NOTHING
        `).bind(lookup, iv, box, newProfilesPerDay).run();
        if (result.meta.changes > 0) return json({revision:1}, 201);
        const exists = await env.DB.prepare('SELECT 1 AS present FROM pupil_records WHERE lookup = ?').bind(lookup).first();
        return fail(exists ? 409 : 429);
      }

      const result = await env.DB.prepare(`
        UPDATE pupil_records SET revision = revision + 1, iv = ?, box = ?
        WHERE lookup = ? AND revision = ?
      `).bind(iv, box, lookup, revision).run();
      return result.meta.changes === 1 ? json({revision:revision + 1}) : fail(409);
    } catch {
      // Even binding errors must leave personal data out of logs and responses.
      return fail(503);
    }
  }
};
