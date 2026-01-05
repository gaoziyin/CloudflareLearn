const MAX_LABEL_KEYS = 6;
const MAX_LABEL_VALUE_LEN = 64;

function stableLabelString(labels) {
  const entries = Object.entries(labels || {}).sort(([a], [b]) => a.localeCompare(b));
  if (entries.length > MAX_LABEL_KEYS) {
    throw new Error(`too many label keys: ${entries.length}`);
  }
  return entries
    .map(([k, v]) => {
      const key = String(k);
      const val = String(v);
      if (val.length > MAX_LABEL_VALUE_LEN) throw new Error(`label value too long for ${key}`);
      return `${key}=${val}`;
    })
    .join(',');
}

function labelsToProm(labels) {
  const entries = Object.entries(labels || {}).sort(([a], [b]) => a.localeCompare(b));
  if (entries.length === 0) return '';
  const parts = entries.map(([k, v]) => `${sanitizeLabelKey(k)}="${escapeLabelValue(v)}"`);
  return `{${parts.join(',')}}`;
}

function sanitizeMetricName(name) {
  return String(name).replace(/[^a-zA-Z0-9_:]/g, '_');
}

function sanitizeLabelKey(name) {
  return String(name).replace(/[^a-zA-Z0-9_]/g, '_');
}

function escapeLabelValue(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/"/g, '\\"');
}

class Counter {
  constructor(name) {
    this.name = sanitizeMetricName(name);
    this.map = new Map();
  }

  inc(labels = {}, n = 1) {
    const key = stableLabelString(labels);
    const cur = this.map.get(key) || { labels, value: 0 };
    cur.value += n;
    this.map.set(key, cur);
  }

  toProm() {
    const lines = [];
    for (const { labels, value } of this.map.values()) {
      lines.push(`${this.name}${labelsToProm(labels)} ${value}`);
    }
    return lines.join('\n');
  }
}

class Gauge {
  constructor(name) {
    this.name = sanitizeMetricName(name);
    this.map = new Map();
  }

  set(labels = {}, value = 0) {
    const key = stableLabelString(labels);
    this.map.set(key, { labels, value });
  }

  inc(labels = {}, n = 1) {
    const key = stableLabelString(labels);
    const cur = this.map.get(key) || { labels, value: 0 };
    cur.value += n;
    this.map.set(key, cur);
  }

  dec(labels = {}, n = 1) {
    this.inc(labels, -n);
  }

  toProm() {
    const lines = [];
    for (const { labels, value } of this.map.values()) {
      lines.push(`${this.name}${labelsToProm(labels)} ${value}`);
    }
    return lines.join('\n');
  }
}

class Histogram {
  constructor(name, buckets) {
    this.name = sanitizeMetricName(name);
    this.buckets = buckets || [5, 10, 25, 50, 100, 250, 500, 1000, 2500];
    this.map = new Map();
  }

  observe(labels = {}, value) {
    const key = stableLabelString(labels);
    const cur = this.map.get(key) || {
      labels,
      count: 0,
      sum: 0,
      bucketCounts: new Array(this.buckets.length).fill(0),
    };

    cur.count += 1;
    cur.sum += value;

    for (let i = 0; i < this.buckets.length; i++) {
      if (value <= this.buckets[i]) {
        cur.bucketCounts[i] += 1;
      }
    }

    this.map.set(key, cur);
  }

  toProm() {
    const lines = [];
    for (const cur of this.map.values()) {
      let cumulative = 0;
      for (let i = 0; i < this.buckets.length; i++) {
        cumulative += cur.bucketCounts[i];
        lines.push(
          `${this.name}_bucket${labelsToProm({ ...cur.labels, le: this.buckets[i] })} ${cumulative}`
        );
      }
      lines.push(`${this.name}_bucket${labelsToProm({ ...cur.labels, le: '+Inf' })} ${cur.count}`);
      lines.push(`${this.name}_count${labelsToProm(cur.labels)} ${cur.count}`);
      lines.push(`${this.name}_sum${labelsToProm(cur.labels)} ${cur.sum}`);
    }
    return lines.join('\n');
  }
}

export class MetricRegistry {
  constructor() {
    this.counters = new Map();
    this.gauges = new Map();
    this.histograms = new Map();
  }

  counter(name) {
    const key = sanitizeMetricName(name);
    if (!this.counters.has(key)) this.counters.set(key, new Counter(key));
    return this.counters.get(key);
  }

  gauge(name) {
    const key = sanitizeMetricName(name);
    if (!this.gauges.has(key)) this.gauges.set(key, new Gauge(key));
    return this.gauges.get(key);
  }

  histogram(name, buckets) {
    const key = sanitizeMetricName(name);
    if (!this.histograms.has(key)) this.histograms.set(key, new Histogram(key, buckets));
    return this.histograms.get(key);
  }

  toProm() {
    const blocks = [];
    for (const c of this.counters.values()) blocks.push(c.toProm());
    for (const g of this.gauges.values()) blocks.push(g.toProm());
    for (const h of this.histograms.values()) blocks.push(h.toProm());
    return blocks.filter(Boolean).join('\n');
  }
}

export function ensureTraceId(request) {
  const hdr = request.headers.get('x-trace-id');
  if (hdr && hdr.trim()) return hdr.trim();
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  const bytes = new Uint8Array(16);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function createSpan({ traceId, name }) {
  const start = Date.now();
  const spanId = globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : String(start);
  return {
    traceId,
    spanId,
    name,
    start,
    end() {
      return { traceId, spanId, name, ms: Date.now() - start };
    },
  };
}

export function createLogger({ traceId, base = {} } = {}) {
  function write(level, obj) {
    const payload = { ts: new Date().toISOString(), level, traceId, ...base, ...obj };
    console.log(JSON.stringify(payload));
  }
  return {
    info: (obj) => write('info', obj),
    warn: (obj) => write('warn', obj),
    error: (obj) => write('error', obj),
  };
}
