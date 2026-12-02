import "server-only";

interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_STORE_ENTRIES = 5000;
const WINDOW_MS = 60_000;
const DUPLICATE_TRACK_COOLDOWN_MS = 15_000;

// Límites diferenciados para lectura (búsqueda/playlist) y escritura (agregar canción)
const READ_LIMITS = {
  globalPerMin: 600,
  clientPerMin: 45,
  scopePerMin: 120,
} as const;

const WRITE_LIMITS = {
  globalPerMin: 180,
  clientPerMin: 10,
  scopePerMin: 30,
} as const;

const readClientBuckets = new Map<string, Bucket>();
const readScopeBuckets = new Map<string, Bucket>();
const writeClientBuckets = new Map<string, Bucket>();
const writeScopeBuckets = new Map<string, Bucket>();
const duplicateTrackBuckets = new Map<string, Bucket>();

let readGlobalBucket: Bucket = { count: 0, resetAt: Date.now() + WINDOW_MS };
let writeGlobalBucket: Bucket = { count: 0, resetAt: Date.now() + WINDOW_MS };

function sweepExpired(store: Map<string, Bucket>, now: number) {
  if (store.size < MAX_STORE_ENTRIES) return;
  for (const [key, bucket] of store.entries()) {
    if (bucket.resetAt <= now) {
      store.delete(key);
    }
  }
  while (store.size >= MAX_STORE_ENTRIES) {
    const oldestKey = store.keys().next().value;
    if (oldestKey === undefined) break;
    store.delete(oldestKey);
  }
}

function consumeBucket(
  store: Map<string, Bucket>,
  key: string,
  limit: number,
  windowMs: number,
  now: number
): { allowed: boolean; retryAfterSeconds?: number } {
  sweepExpired(store, now);
  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true };
  }
  if (existing.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }
  existing.count += 1;
  return { allowed: true };
}

export function checkSpotifyReadRateLimit(params: {
  scopeKey: string;
  clientKey: string;
  now?: number;
}): { allowed: boolean; retryAfterSeconds?: number } {
  const now = params.now ?? Date.now();

  if (readGlobalBucket.resetAt <= now) {
    readGlobalBucket = { count: 1, resetAt: now + WINDOW_MS };
  } else if (readGlobalBucket.count >= READ_LIMITS.globalPerMin) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((readGlobalBucket.resetAt - now) / 1000)),
    };
  } else {
    readGlobalBucket.count += 1;
  }

  const clientCheck = consumeBucket(
    readClientBuckets,
    params.clientKey,
    READ_LIMITS.clientPerMin,
    WINDOW_MS,
    now
  );
  if (!clientCheck.allowed) return clientCheck;

  return consumeBucket(
    readScopeBuckets,
    params.scopeKey,
    READ_LIMITS.scopePerMin,
    WINDOW_MS,
    now
  );
}

export function checkSpotifyWriteRateLimit(params: {
  eventKey: string;
  clientKey: string;
  songId: string;
  now?: number;
}): { allowed: boolean; retryAfterSeconds?: number } {
  const now = params.now ?? Date.now();

  if (writeGlobalBucket.resetAt <= now) {
    writeGlobalBucket = { count: 1, resetAt: now + WINDOW_MS };
  } else if (writeGlobalBucket.count >= WRITE_LIMITS.globalPerMin) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((writeGlobalBucket.resetAt - now) / 1000)),
    };
  } else {
    writeGlobalBucket.count += 1;
  }

  const dupKey = `${params.clientKey}:${params.eventKey}:${params.songId}`;
  const dupCheck = consumeBucket(
    duplicateTrackBuckets,
    dupKey,
    1,
    DUPLICATE_TRACK_COOLDOWN_MS,
    now
  );
  if (!dupCheck.allowed) return dupCheck;

  const clientCheck = consumeBucket(
    writeClientBuckets,
    params.clientKey,
    WRITE_LIMITS.clientPerMin,
    WINDOW_MS,
    now
  );
  if (!clientCheck.allowed) return clientCheck;

  return consumeBucket(
    writeScopeBuckets,
    params.eventKey,
    WRITE_LIMITS.scopePerMin,
    WINDOW_MS,
    now
  );
}

export function resetSpotifyRateLimiterForTests(): void {
  readClientBuckets.clear();
  readScopeBuckets.clear();
  writeClientBuckets.clear();
  writeScopeBuckets.clear();
  duplicateTrackBuckets.clear();
  readGlobalBucket = { count: 0, resetAt: Date.now() + WINDOW_MS };
  writeGlobalBucket = { count: 0, resetAt: Date.now() + WINDOW_MS };
}
