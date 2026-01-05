function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// Teaching-only in-memory KV-like store
function ensureStore(env) {
  if (!env.__STORE) env.__STORE = new Map();
  return env.__STORE;
}

async function getJson(store, key) {
  const raw = store.get(key);
  return raw ? JSON.parse(raw) : null;
}

async function putJson(store, key, value) {
  store.set(key, JSON.stringify(value));
}

function hourBucket(tsMs) {
  const d = new Date(tsMs);
  d.setMinutes(0, 0, 0);
  return d.toISOString();
}

export default {
  // Simulate Cron Trigger
  async scheduled(event, env, ctx) {
    const store = ensureStore(env);
    const cron = event?.cron || '*/5 * * * *';
    const scheduledTime = Number(event?.scheduledTime || Date.now());

    // Idempotency key: same cron + same hour bucket -> only run once
    const runKey = `run:${cron}:${hourBucket(scheduledTime)}`;

    const already = await getJson(store, runKey);
    if (already) {
      console.log(JSON.stringify({ level: 'info', msg: 'skip_duplicate', runKey }));
      return;
    }

    await putJson(store, runKey, { at: new Date().toISOString() });

    // Side effect: increment a counter (represents sending emails, refreshing cache, etc.)
    const stateKey = 'state';
    const state = (await getJson(store, stateKey)) || { runs: 0, lastRun: null };

    // Simulated work
    await sleep(20);

    state.runs += 1;
    state.lastRun = new Date(scheduledTime).toISOString();
    await putJson(store, stateKey, state);

    console.log(JSON.stringify({ level: 'info', msg: 'cron_ran', cron, scheduledTime, runKey, state }));

    // ctx.waitUntil example (no-op in local sim)
    if (ctx?.waitUntil) ctx.waitUntil(Promise.resolve());
  },

  // Optional fetch endpoint for introspection in local sims
  async fetch(request, env) {
    const store = ensureStore(env);
    const url = new URL(request.url);

    if (url.pathname === '/health') return new Response('ok', { status: 200 });

    if (url.pathname === '/state') {
      const state = (await getJson(store, 'state')) || { runs: 0, lastRun: null };
      return new Response(JSON.stringify(state, null, 2), {
        status: 200,
        headers: { 'content-type': 'application/json; charset=utf-8' },
      });
    }

    return new Response('not found', { status: 404 });
  },
};
