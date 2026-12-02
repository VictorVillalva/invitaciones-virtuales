import "server-only";

interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_STORE_ENTRIES = 5000;
const WINDOW_MS = 60_000;
const MAX_PER_CODE_PER_MIN = 30;
const MAX_PER_CLIENT_PER_MIN = 60;
const MAX_GLOBAL_PER_MIN = 600;

const codeBuckets = new Map<string, Bucket>();
const clientBuckets = new Map<string, Bucket>();
let globalBucket: Bucket = { count: 0, resetAt: Date.now() + WINDOW_MS };

function sweepExpired(store: Map<string, Bucket>, now: number) {
  if (store.size < MAX_STORE_ENTRIES) return;
  for (const [key, bucket] of store.entries()) {
    if (bucket.resetAt <= now) {
      store.delete(key);
    }
  }
  // Si aún supera el límite, descarta las entradas más antiguas para acotar memoria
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
  now: number
): boolean {
  sweepExpired(store, now);
  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (existing.count >= limit) {
    return false;
  }
  existing.count += 1;
  return true;
}

export function checkRsvpRateLimit(params: {
  code: string;
  clientKey: string;
  now?: number;
}): { allowed: boolean; retryAfterSeconds?: number } {
  const now = params.now ?? Date.now();

  if (globalBucket.resetAt <= now) {
    globalBucket = { count: 1, resetAt: now + WINDOW_MS };
  } else if (globalBucket.count >= MAX_GLOBAL_PER_MIN) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((globalBucket.resetAt - now) / 1000)),
    };
  } else {
    globalBucket.count += 1;
  }

  const clientOk = consumeBucket(
    clientBuckets,
    params.clientKey,
    MAX_PER_CLIENT_PER_MIN,
    now
  );
  if (!clientOk) {
    return { allowed: false, retryAfterSeconds: 60 };
  }

  const codeOk = consumeBucket(
    codeBuckets,
    params.code,
    MAX_PER_CODE_PER_MIN,
    now
  );
  if (!codeOk) {
    return { allowed: false, retryAfterSeconds: 60 };
  }

  return { allowed: true };
}

export function resetRsvpRateLimiterForTests(): void {
  codeBuckets.clear();
  clientBuckets.clear();
  globalBucket = { count: 0, resetAt: Date.now() + WINDOW_MS };
}
