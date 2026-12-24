import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Redis } from '@upstash/redis';
import {
  buildDemoSeedDatabase,
  createSeedAdminAccount,
  ensureSeededFiles,
  getSeededFileMap,
} from './seed.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

// Auto-load local .env.local / .env when present (Node 20.12+ / 24 native)
for (const envName of ['.env.local', '.env']) {
  const envPath = path.join(ROOT_DIR, envName);
  if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
    try {
      process.loadEnvFile(envPath);
    } catch {
      // Ignore malformed optional local env file
    }
  }
}

export const DATA_DIR = path.join(__dirname, 'data');
export const DB_PATH = path.join(DATA_DIR, 'db.json');
export const UPLOADS_DIR = path.join(__dirname, 'uploads');

const REDIS_DB_KEY = 'cfofirmlab:db:v1';
const REDIS_FILE_PREFIX = 'cfofirmlab:file:';

let redisClient = null;
let memoryFallbackDb = null;
const memoryFallbackFiles = new Map();

function getRedisCredentials() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
  if (url && token) {
    return { url, token };
  }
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
  return 'local-json';
}

function ensureSchemaUpgrades(db) {
  let dirty = false;
  if (!Array.isArray(db.admins) || db.admins.length === 0) {
    db.admins = [createSeedAdminAccount()];
    dirty = true;
  }
  if (!Array.isArray(db.adminSessions)) {
    db.adminSessions = [];
    dirty = true;
  }
  if (!Array.isArray(db.activities)) {
    db.activities = [];
    dirty = true;
  }
  if (Array.isArray(db.bookings)) {
    for (const b of db.bookings) {
      if (!b.status) {
        b.status = b.convertedClientId ? 'Converted to Retainer' : 'Scheduled';
        dirty = true;
      }
      if (typeof b.advisorNotes !== 'string') {
        b.advisorNotes = '';
        dirty = true;
      }
    }
  }
  return { db, dirty };
}

function writeLocalAtomic(data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, DB_PATH);
}

export async function getDb() {
  const redis = getRedisClient();

  if (redis) {
    let existing = await redis.get(REDIS_DB_KEY);
    if (typeof existing === 'string') {
      existing = JSON.parse(existing);
    }
    if (!existing) {
      const seeded = buildDemoSeedDatabase(null);
      await redis.set(REDIS_DB_KEY, seeded);
      return seeded;
    }
    const { db, dirty } = ensureSchemaUpgrades(existing);
    if (dirty) {
      await redis.set(REDIS_DB_KEY, db);
    }
    return db;
  }

  // Vercel without Upstash env vars yet: safe read-only in-memory fallback
  if (process.env.VERCEL) {
    if (!memoryFallbackDb) {
      memoryFallbackDb = buildDemoSeedDatabase(null);
    }
    return memoryFallbackDb;
  }

  // Local development / self-hosted JSON file persistence
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  ensureSeededFiles(UPLOADS_DIR);

  if (!fs.existsSync(DB_PATH)) {
    const initial = buildDemoSeedDatabase(UPLOADS_DIR);
    writeLocalAtomic(initial);
    return initial;
  }

  const raw = fs.readFileSync(DB_PATH, 'utf8');
  const { db, dirty } = ensureSchemaUpgrades(JSON.parse(raw));
  if (dirty) {
    writeLocalAtomic(db);
  }
  return db;
}

export async function saveDb(data) {
  const redis = getRedisClient();
  if (redis) {
    await redis.set(REDIS_DB_KEY, data);
    return data;
  }

  if (process.env.VERCEL) {
    memoryFallbackDb = data;
    return data;
  }

  writeLocalAtomic(data);
  return data;
}

export async function saveFileBuffer(storedFilename, buffer, contentType = 'application/octet-stream') {
  const redis = getRedisClient();
  if (redis) {
    await redis.set(`${REDIS_FILE_PREFIX}${storedFilename}`, {
      base64: buffer.toString('base64'),
      contentType,
    });
    return;
  }

  if (process.env.VERCEL) {
    memoryFallbackFiles.set(storedFilename, { buffer, contentType });
    return;
  }

  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOADS_DIR, storedFilename), buffer);
}

export async function readFileBuffer(storedFilename) {
  const redis = getRedisClient();
  if (redis) {
    let record = await redis.get(`${REDIS_FILE_PREFIX}${storedFilename}`);
    if (typeof record === 'string') {
      record = JSON.parse(record);
    }
    if (record && record.base64) {
      return {
        buffer: Buffer.from(record.base64, 'base64'),
        contentType: record.contentType || 'application/octet-stream',
      };
    }
    const seeded = getSeededFileMap().get(storedFilename);
    if (seeded) return seeded;
    return null;
  }

  if (process.env.VERCEL) {
    const mem = memoryFallbackFiles.get(storedFilename);
    if (mem) return mem;
    const seeded = getSeededFileMap().get(storedFilename);
    if (seeded) return seeded;
    return null;
  }

  const filePath = path.join(UPLOADS_DIR, storedFilename);
  if (fs.existsSync(filePath)) {
    return {
      buffer: fs.readFileSync(filePath),
      contentType: inferContentType(storedFilename),
    };
  }
  const seeded = getSeededFileMap().get(storedFilename);
  if (seeded) return seeded;
  return null;
}

export async function deleteFileBuffer(storedFilename) {
  const redis = getRedisClient();
  if (redis) {
    await redis.del(`${REDIS_FILE_PREFIX}${storedFilename}`);
    return;
  }

  if (process.env.VERCEL) {
    memoryFallbackFiles.delete(storedFilename);
    return;
  }

  const filePath = path.join(UPLOADS_DIR, storedFilename);
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch {
      // Ignore cleanup error
    }
  }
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
