function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function ensureStore(env) {
  if (!env.__WF_STORE) env.__WF_STORE = new Map();
  return env.__WF_STORE;
}

function getState(store, id) {
  const raw = store.get(`wf:${id}`);
  return raw ? JSON.parse(raw) : null;
}

function putState(store, id, state) {
  store.set(`wf:${id}`, JSON.stringify(state));
}

function nowIso() {
  return new Date().toISOString();
}

function transientError(message) {
  const e = new Error(message);
  e.name = 'TransientError';
  return e;
}

export function loadWorkflow(env, workflowId) {
  const store = ensureStore(env);
  return getState(store, workflowId);
}

export function startWorkflow(env, workflowId, input) {
  const store = ensureStore(env);
  const existing = getState(store, workflowId);
  if (existing) return existing;

  const state = {
    id: workflowId,
    status: 'running',
    stepIndex: 0,
    input,
    trace: [],
    attempts: {},
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  putState(store, workflowId, state);
  return state;
}

export async function runWorkflow(env, workflowId, { crashAtStep = null } = {}) {
  const store = ensureStore(env);
  const state = getState(store, workflowId);
  if (!state) throw new Error('workflow not found');
  if (state.status === 'completed') return state;
  if (state.status === 'failed') return state;

  const steps = [
    {
      name: 'validate',
      fn: async () => {
        if (!state.input || typeof state.input.userId !== 'string') throw new Error('invalid input');
        await sleep(10);
        return { ok: true };
      },
    },
    {
      name: 'reserveInventory',
      fn: async () => {
        await sleep(15);
        return { reserved: true };
      },
    },
    {
      name: 'charge',
      fn: async () => {
        // Deterministic: fail the first time for each workflow
        const key = 'charge';
        const n = (state.attempts[key] || 0) + 1;
        state.attempts[key] = n;
        putState(store, workflowId, { ...state, updatedAt: nowIso() });

        if (n === 1) throw transientError('payment processor timeout');
        await sleep(20);
        return { charged: true, amount: state.input.amount || 0 };
      },
    },
    {
      name: 'sendEmail',
      fn: async () => {
        await sleep(10);
        return { emailed: true };
      },
    },
  ];

  while (state.stepIndex < steps.length) {
    const step = steps[state.stepIndex];

    // Save checkpoint before step runs
    state.updatedAt = nowIso();
    putState(store, workflowId, state);

    if (crashAtStep !== null && Number(crashAtStep) === state.stepIndex) {
      throw new Error(`simulated crash at step ${state.stepIndex} (${step.name})`);
    }

    const maxAttempts = 3;
    let attempt = 0;
    while (true) {
      try {
        attempt += 1;
        const result = await step.fn();
        state.trace.push({ at: nowIso(), step: step.name, attempt, result });
        state.stepIndex += 1;
        state.updatedAt = nowIso();
        putState(store, workflowId, state);
        break;
      } catch (e) {
        const name = e instanceof Error ? e.name : 'Error';
        const message = e instanceof Error ? e.message : String(e);

        state.trace.push({ at: nowIso(), step: step.name, attempt, error: { name, message } });
        state.updatedAt = nowIso();
        putState(store, workflowId, state);

        const isTransient = name === 'TransientError';
        if (!isTransient || attempt >= maxAttempts) {
          state.status = 'failed';
          state.error = { name, message };
          state.updatedAt = nowIso();
          putState(store, workflowId, state);
          return state;
        }

        // backoff
        await sleep(30 * attempt);
      }
    }
  }

  state.status = 'completed';
  state.updatedAt = nowIso();
  putState(store, workflowId, state);
  return state;
}
