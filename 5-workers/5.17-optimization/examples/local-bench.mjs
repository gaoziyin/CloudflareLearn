import worker from './optimized-worker.mjs';

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor((p / 100) * sorted.length)));
  return sorted[idx];
}

async function hit(path) {
  const req = new Request(`http://edge.test${path}`, { method: 'GET' });
  const start = performance.now();
  const res = await worker.fetch(req);
  await res.arrayBuffer();
  const end = performance.now();

  return {
    ms: end - start,
    cacheHit: res.headers.get('x-cache-hit') === '1',
    status: res.status,
  };
}

async function runSeries({ label, path, n, warmup = 10 }) {
  // warmup
  for (let i = 0; i < warmup; i++) {
    await hit(path);
  }

  const times = [];
  let cacheHits = 0;

  for (let i = 0; i < n; i++) {
    const out = await hit(path);
    if (out.status !== 200) throw new Error(`${label} got status ${out.status}`);
    times.push(out.ms);
    if (out.cacheHit) cacheHits += 1;
  }

  times.sort((a, b) => a - b);

  const avg = times.reduce((a, b) => a + b, 0) / times.length;

  return {
    label,
    n,
    avg: Number(avg.toFixed(2)),
    p50: Number(percentile(times, 50).toFixed(2)),
    p95: Number(percentile(times, 95).toFixed(2)),
    cacheHitRate: Number(((cacheHits / n) * 100).toFixed(1)),
  };
}

function print(r) {
  console.log(`\n${r.label}`);
  console.log(`n=${r.n} avg=${r.avg}ms p50=${r.p50}ms p95=${r.p95}ms cacheHitRate=${r.cacheHitRate}%`);
}

async function main() {
  console.log('Optimization local bench');
  console.log('───────────────────────');

  const n = 60;

  // Use fixed seed to let optimized path cache.
  const seed = 'demo';

  const naive = await runSeries({ label: 'GET /naive', path: `/naive?seed=${seed}`, n });
  const opt = await runSeries({ label: 'GET /optimized', path: `/optimized?seed=${seed}`, n });

  print(naive);
  print(opt);

  console.log('\nNotes');
  console.log('-----');
  console.log('- /optimized should show higher cacheHitRate and lower avg/p95.');
  console.log('- Real Workers performance depends heavily on upstream RTT and cache layers; this is CPU-focused.');
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
