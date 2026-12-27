import fs from 'node:fs';
import path from 'node:path';
import { Redis } from '@upstash/redis';
import { del as blobDel, put as blobPut } from '@vercel/blob';
import {
  buildSeedDatasets,
  createSeedAdminAccounts,
  getSeededFileMap,
} from './seed.mjs';

export const LOCAL_KV_DIR = path.join(process.cwd(), '.local-kv');
export const UPLOADS_DIR = path.join(process.cwd(), '.local-kv', 'uploads');

// Clean Namespaced Upstash Redis Keys
export const KEYS = {
  SITE_CONFIG: 'cfofirmlab:site_config',
  ADMINS: 'cfofirmlab:admins',
  BOOKINGS: 'cfofirmlab:bookings',
  CLIENTS: 'cfofirmlab:clients',
  INVOICES: 'cfofirmlab:invoices',
  ACTIVITY: 'cfofirmlab:activity',
  SEEDED: 'cfofirmlab:seeded:v2',
  session: (token) => `cfofirmlab:session:${token}`,
  slotLock: (date, time) => `cfofirmlab:slot_lock:${date}:${time}`,
  file: (docId) => `cfofirmlab:file:${docId}`,
  clientReports: (id) => `cfofirmlab:client:${id}:reports`,
  clientDocs: (id) => `cfofirmlab:client:${id}:docs`,
  clientRequests: (id) => `cfofirmlab:client:${id}:requests`,
  clientClose: (id) => `cfofirmlab:client:${id}:close`,
  clientTax: (id) => `cfofirmlab:client:${id}:tax`,
  clientMessages: (id) => `cfofirmlab:client:${id}:messages`,
};

const SESSION_TTL_SECONDS = 604800; // 7 days
const MAX_REDIS_FILE_BYTES = 3 * 1024 * 1024; // 3 MB cap when falling back to Redis base64

let redisClient = null;
const memoryFallbackKv = new Map();
const memoryFallbackFiles = new Map();

function cleanEnv(val) {
  return String(val || '')
    .trim()
    .replace(/^["']|["']$/g, '');
}

function getRedisCredentials() {
  if (process.env.CFOFIRMLAB_USE_LOCAL_KV === '1') return null;
  const url = cleanEnv(process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL);
  const token = cleanEnv(process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN);
  if (url && token) return { url, token };
  return null;
}

function getRedisClient() {
  if (redisClient) return redisClient;
  const creds = getRedisCredentials();
  if (!creds) return null;
  redisClient = new Redis({ url: creds.url, token: creds.token });
  return redisClient;
}

export function getStorageMode() {
  if (getRedisCredentials()) return 'upstash-redis';
  if (process.env.VERCEL) return 'memory-ephemeral';
  return 'local-kv';
}

export function getFileStorageMode() {
  if (cleanEnv(process.env.BLOB_READ_WRITE_TOKEN)) return 'vercel-blob';
  if (getRedisCredentials()) return 'upstash-redis-base64';
  if (process.env.VERCEL) return 'memory-ephemeral';
  return 'local-disk';
}

function localKeyPath(key) {
  const safe = key.replace(/[^a-zA-Z0-9._-]/g, '__');
  return path.join(LOCAL_KV_DIR, `${safe}.json`);
}

export async function kvGet(key) {
  const redis = getRedisClient();
  if (redis) {
    const val = await redis.get(key);
    if (typeof val === 'string') {
      try {
        return JSON.parse(val);
      } catch {
        return val;
      }
    }
    return val ?? null;
  }

  if (process.env.VERCEL) {
    const entry = memoryFallbackKv.get(key);
    if (!entry) return null;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      memoryFallbackKv.delete(key);
      return null;
    }
    return entry.value;
  }

  const filePath = localKeyPath(key);
  if (!fs.existsSync(filePath)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (parsed && parsed.__ttlEnvelope) {
      if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
        fs.unlinkSync(filePath);
        return null;
      }
      return parsed.value;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function kvSet(key, value, ttlSeconds = null) {
  const redis = getRedisClient();
  if (redis) {
    if (ttlSeconds && ttlSeconds > 0) {
      await redis.set(key, value, { ex: ttlSeconds });
    } else {
      await redis.set(key, value);
    }
    return value;
  }

  if (process.env.VERCEL) {
    memoryFallbackKv.set(key, {
      value,
      expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : null,
    });
    return value;
  }

  fs.mkdirSync(LOCAL_KV_DIR, { recursive: true });
  const filePath = localKeyPath(key);
  const payload = ttlSeconds
    ? { __ttlEnvelope: true, value, expiresAt: Date.now() + ttlSeconds * 1000 }
    : value;
  const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(payload, null, 2), 'utf8');
  fs.renameSync(tempPath, filePath);
  return value;
}

export async function kvDel(key) {
  const redis = getRedisClient();
  if (redis) {
    await redis.del(key);
    return;
  }

  if (process.env.VERCEL) {
    memoryFallbackKv.delete(key);
    return;
  }

  const filePath = localKeyPath(key);
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch {
      // ignore
    }
  }
}

let seedInitPromise = null;

export async function ensureSeeded(forceReseed = false) {
  if (!forceReseed) {
    const already = await kvGet(KEYS.SEEDED);
    if (already) return;
    if (seedInitPromise) {
      await seedInitPromise;
      return;
    }
  }

  const doSeed = async () => {
    const datasets = buildSeedDatasets();
    await Promise.all([
      kvSet(KEYS.SITE_CONFIG, datasets.siteConfig),
      kvSet(KEYS.ADMINS, datasets.admins),
      kvSet(KEYS.CLIENTS, datasets.clients),
      kvSet(KEYS.BOOKINGS, datasets.bookings),
      kvSet(KEYS.INVOICES, datasets.invoices),
      kvSet(KEYS.ACTIVITY, datasets.activity),
      ...Object.entries(datasets.clientData).flatMap(([clientId, sub]) => [
        kvSet(KEYS.clientReports(clientId), sub.reports),
        kvSet(KEYS.clientDocs(clientId), sub.docs),
        kvSet(KEYS.clientRequests(clientId), sub.requests),
        kvSet(KEYS.clientClose(clientId), sub.close),
        kvSet(KEYS.clientTax(clientId), sub.tax),
        kvSet(KEYS.clientMessages(clientId), sub.messages),
      ]),
      kvSet(KEYS.SEEDED, { version: 2, seededAt: new Date().toISOString() }),
    ]);
  };

  if (forceReseed) {
    await doSeed();
    return;
  }

  seedInitPromise = doSeed().finally(() => {
    seedInitPromise = null;
  });
  await seedInitPromise;
}

// ---------- High-level Namespaced Accessors ----------

export async function getSiteConfig() {
  await ensureSeeded();
  const cfg = await kvGet(KEYS.SITE_CONFIG);
  if (cfg) return cfg;
  const defaults = buildSeedDatasets().siteConfig;
  await kvSet(KEYS.SITE_CONFIG, defaults);
  return defaults;
}

export async function saveSiteConfig(cfg) {
  return kvSet(KEYS.SITE_CONFIG, cfg);
}

export async function getAdmins() {
  await ensureSeeded();
  const admins = (await kvGet(KEYS.ADMINS)) || [];
  const defaults = createSeedAdminAccounts();
  let changed = false;
  for (const acc of defaults) {
    if (!admins.some((a) => a.id === acc.id || a.email === acc.email)) {
      admins.push(acc);
      changed = true;
    }
  }
  // Ensure env override ADMIN_EMAIL / ADMIN_PASSWORD stays synchronized on Elena
  if (process.env.ADMIN_EMAIL || process.env.ADMIN_PASSWORD) {
    const primary = defaults[0];
    const idx = admins.findIndex((a) => a.id === 'admin_elena_vance');
    if (idx !== -1 && (admins[idx].email !== primary.email || process.env.ADMIN_PASSWORD)) {
      admins[idx] = { ...admins[idx], email: primary.email, passwordHash: primary.passwordHash };
      changed = true;
    }
  }
  if (changed) {
    await kvSet(KEYS.ADMINS, admins);
  }
  return admins;
}

export async function getBookings() {
  await ensureSeeded();
  return (await kvGet(KEYS.BOOKINGS)) || [];
}

export async function saveBookings(bookings) {
  return kvSet(KEYS.BOOKINGS, bookings);
}

export async function getClients() {
  await ensureSeeded();
  return (await kvGet(KEYS.CLIENTS)) || [];
}

export async function saveClients(clients) {
  return kvSet(KEYS.CLIENTS, clients);
}

export async function getInvoices() {
  await ensureSeeded();
  return (await kvGet(KEYS.INVOICES)) || [];
}

export async function saveInvoices(invoices) {
  return kvSet(KEYS.INVOICES, invoices);
}

export async function getActivity() {
  await ensureSeeded();
  return (await kvGet(KEYS.ACTIVITY)) || [];
}

export async function appendActivity(type, title, detail) {
  const list = await getActivity();
  list.unshift({
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    type,
    title,
    detail,
    createdAt: new Date().toISOString(),
  });
  const capped = list.slice(0, 100);
  await kvSet(KEYS.ACTIVITY, capped);
  return capped[0];
}

export async function getClientReports(clientId) {
  await ensureSeeded();
  return (await kvGet(KEYS.clientReports(clientId))) || [];
}
export async function saveClientReports(clientId, items) {
  return kvSet(KEYS.clientReports(clientId), items);
}

export async function getClientDocs(clientId) {
  await ensureSeeded();
  return (await kvGet(KEYS.clientDocs(clientId))) || [];
}
export async function saveClientDocs(clientId, items) {
  return kvSet(KEYS.clientDocs(clientId), items);
}

export async function getClientRequests(clientId) {
  await ensureSeeded();
  return (await kvGet(KEYS.clientRequests(clientId))) || [];
}
export async function saveClientRequests(clientId, items) {
  return kvSet(KEYS.clientRequests(clientId), items);
}

export async function getClientClose(clientId) {
  await ensureSeeded();
  return (await kvGet(KEYS.clientClose(clientId))) || [];
}
export async function saveClientClose(clientId, items) {
  return kvSet(KEYS.clientClose(clientId), items);
}

export async function getClientTax(clientId) {
  await ensureSeeded();
  return (await kvGet(KEYS.clientTax(clientId))) || [];
}
export async function saveClientTax(clientId, items) {
  return kvSet(KEYS.clientTax(clientId), items);
}

export async function getClientMessages(clientId) {
  await ensureSeeded();
  return (await kvGet(KEYS.clientMessages(clientId))) || [];
}
export async function saveClientMessages(clientId, items) {
  return kvSet(KEYS.clientMessages(clientId), items);
}

// ---------- Redis TTL Sessions (7 days) ----------

export async function setSessionRecord(token, record) {
  await kvSet(KEYS.session(token), record, SESSION_TTL_SECONDS);
}

export async function getSessionRecord(token) {
  if (!token) return null;
  return kvGet(KEYS.session(token));
}

export async function deleteSessionRecord(token) {
  if (!token) return;
  await kvDel(KEYS.session(token));
}

// ---------- Conflict-Safe Atomic Slot Locks ----------

export async function acquireSlotLocks(selections = [], ownerId = 'lock', ttlSeconds = 20) {
  const acquiredKeys = [];
  const redis = getRedisClient();

  for (const sel of selections) {
    const key = KEYS.slotLock(sel.date, sel.time);
    let ok = false;

    if (redis) {
      const res = await redis.set(key, ownerId, { nx: true, ex: ttlSeconds });
      ok = res === 'OK' || res === true;
    } else if (process.env.VERCEL) {
      const existing = memoryFallbackKv.get(key);
      if (!existing || (existing.expiresAt && Date.now() > existing.expiresAt)) {
        memoryFallbackKv.set(key, { value: ownerId, expiresAt: Date.now() + ttlSeconds * 1000 });
        ok = true;
      }
    } else {
      fs.mkdirSync(LOCAL_KV_DIR, { recursive: true });
      const filePath = localKeyPath(key);
      // Clean expired local lock if present
      if (fs.existsSync(filePath)) {
        try {
          const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
          if (parsed?.expiresAt && Date.now() > parsed.expiresAt) {
            fs.unlinkSync(filePath);
          }
        } catch {
          // ignore
        }
      }
      try {
        fs.writeFileSync(
          filePath,
          JSON.stringify({ __ttlEnvelope: true, value: ownerId, expiresAt: Date.now() + ttlSeconds * 1000 }),
          { flag: 'wx', encoding: 'utf8' }
        );
        ok = true;
      } catch {
        ok = false;
      }
    }

    if (!ok) {
      for (const prevKey of acquiredKeys) {
        await kvDel(prevKey);
      }
      return { acquired: false, conflict: { date: sel.date, time: sel.time } };
    }
    acquiredKeys.push(key);
  }

  return { acquired: true };
}

export async function releaseSlotLocks(selections = []) {
  await Promise.all(
    selections.map((sel) => kvDel(KEYS.slotLock(sel.date, sel.time)))
  );
}

// ---------- Serverless File Payload Storage (Vercel Blob -> Upstash Redis <=3MB -> Local Disk) ----------

export async function saveFilePayload(docId, storedFilename, buffer, contentType = 'application/octet-stream') {
  const blobToken = cleanEnv(process.env.BLOB_READ_WRITE_TOKEN);
  if (blobToken) {
    const uploaded = await blobPut(`cfofirmlab/${docId}-${storedFilename}`, buffer, {
      access: 'public',
      contentType,
      token: blobToken,
    });
    return { storage: 'vercel-blob', blobUrl: uploaded.url };
  }

  const redis = getRedisClient();
  if (redis) {
    if (buffer.length > MAX_REDIS_FILE_BYTES) {
      throw new Error(
        'File exceeds the 3 MB serverless Redis upload limit. Add BLOB_READ_WRITE_TOKEN for larger files.'
      );
    }
    await kvSet(KEYS.file(docId), {
      base64: buffer.toString('base64'),
      contentType,
      storedFilename,
    });
    return { storage: 'upstash-redis', blobUrl: null };
  }

  if (process.env.VERCEL) {
    if (buffer.length > MAX_REDIS_FILE_BYTES) {
      throw new Error('File exceeds the 3 MB serverless upload limit.');
    }
    memoryFallbackFiles.set(docId, { buffer, contentType, storedFilename });
    return { storage: 'memory', blobUrl: null };
  }

  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOADS_DIR, storedFilename), buffer);
  return { storage: 'local-disk', blobUrl: null };
}

export async function readFilePayload(doc) {
  // 1. Vercel Blob URL
  if (doc.blobUrl) {
    const res = await fetch(doc.blobUrl);
    if (res.ok) {
      const arrayBuf = await res.arrayBuffer();
      return {
        buffer: Buffer.from(arrayBuf),
        contentType: res.headers.get('content-type') || inferContentType(doc.filename),
      };
    }
  }

  // 2. Upstash Redis file key
  const redis = getRedisClient();
  if (redis) {
    const rec = await kvGet(KEYS.file(doc.id));
    if (rec && rec.base64) {
      return {
        buffer: Buffer.from(rec.base64, 'base64'),
        contentType: rec.contentType || inferContentType(doc.filename),
      };
    }
  }

  // 3. Memory fallback on Vercel without Redis
  if (memoryFallbackFiles.has(doc.id)) {
    return memoryFallbackFiles.get(doc.id);
  }

  // 4. Local disk file
  if (!process.env.VERCEL && doc.storedFilename) {
    const filePath = path.join(UPLOADS_DIR, doc.storedFilename);
    if (fs.existsSync(filePath)) {
      return {
        buffer: fs.readFileSync(filePath),
        contentType: inferContentType(doc.filename),
      };
    }
  }

  // 5. In-memory seeded demo PDF / CSV generator
  const seeded = getSeededFileMap().get(doc.storedFilename);
  if (seeded) return seeded;
  return null;
}

export async function deleteFilePayload(doc) {
  const blobToken = cleanEnv(process.env.BLOB_READ_WRITE_TOKEN);
  if (doc.blobUrl && blobToken) {
    try {
      await blobDel(doc.blobUrl, { token: blobToken });
    } catch {
      // ignore
    }
  }

  const redis = getRedisClient();
  if (redis) {
    await kvDel(KEYS.file(doc.id));
  }

  memoryFallbackFiles.delete(doc.id);

  if (!process.env.VERCEL && doc.storedFilename && !doc.storedFilename.startsWith('apex-')) {
    const filePath = path.join(UPLOADS_DIR, doc.storedFilename);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch {
        // ignore
      }
    }
  }
}

export async function exportFullBackup() {
  const [siteConfig, bookings, clients, invoices, activity] = await Promise.all([
    getSiteConfig(),
    getBookings(),
    getClients(),
    getInvoices(),
    getActivity(),
  ]);

  const perClient = {};
  for (const c of clients) {
    const [reports, docs, requests, close, tax, messages] = await Promise.all([
      getClientReports(c.id),
      getClientDocs(c.id),
      getClientRequests(c.id),
      getClientClose(c.id),
      getClientTax(c.id),
      getClientMessages(c.id),
    ]);
    perClient[c.id] = { reports, docs, requests, close, tax, messages };
  }

  return {
    exportedAt: new Date().toISOString(),
    storageMode: getStorageMode(),
    fileStorageMode: getFileStorageMode(),
    siteConfig,
    bookings,
    clients: clients.map(sanitizeClient),
    perClient,
    invoices,
    activity,
  };
}

function inferContentType(filename) {
  const ext = path.extname(filename || '').toLowerCase();
  switch (ext) {
    case '.pdf':
      return 'application/pdf';
    case '.csv':
      return 'text/csv; charset=utf-8';
    case '.txt':
      return 'text/plain; charset=utf-8';
    case '.png':
      return 'image/png';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.xlsx':
      return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    case '.docx':
      return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    default:
      return 'application/octet-stream';
  }
}

export function sanitizeClient(client) {
  if (!client) return null;
  const { passwordHash: _ignored, ...safe } = client;
  return safe;
}

export function sanitizeAdmin(admin) {
  if (!admin) return null;
  const { passwordHash: _ignored, ...safe } = admin;
  return safe;
}
