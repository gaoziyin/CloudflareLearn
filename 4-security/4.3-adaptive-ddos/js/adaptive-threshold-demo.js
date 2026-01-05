/**
 * Adaptive Threshold Demo
 *
 * 目的：用“移动基线 + 倍数阈值”的方式，演示自适应异常检测。
 * - 输入：每分钟请求量 time series（脚本内置样例）
 * - 输出：哪些分钟被判定为异常（当前值 > baseline * mult）
 *
 * 用法：
 *   node adaptive-threshold-demo.js [--window 10] [--mult 5]
 */

function parseArgs(argv) {
  const args = { window: 10, mult: 5 };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--window') args.window = Number(argv[++i]);
    else if (a === '--mult') args.mult = Number(argv[++i]);
  }
  if (!Number.isFinite(args.window) || args.window < 3) args.window = 10;
  if (!Number.isFinite(args.mult) || args.mult < 2) args.mult = 5;
  return args;
}

function avg(arr) {
  if (arr.length === 0) return 0;
  return arr.reduce((s, x) => s + x, 0) / arr.length;
}

// Sample: 60 minutes of traffic with a burst around minute 35-37.
function sampleSeries() {
  const base = [];
  for (let i = 0; i < 60; i++) {
    // day-night like wave + small noise
    const wave = 80 + 40 * Math.sin((i / 60) * Math.PI * 2);
    const noise = (i % 7) * 3;
    base.push(Math.round(wave + noise));
  }
  base[35] = 1200;
  base[36] = 1800;
  base[37] = 900;
  return base;
}

function main() {
  const { window, mult } = parseArgs(process.argv);
  const series = sampleSeries();

  console.log(`\nAdaptive threshold demo`);
  console.log(`window(min): ${window}`);
  console.log(`mult: ${mult}`);
  console.log('─'.repeat(90));

  for (let i = 0; i < series.length; i++) {
    const start = Math.max(0, i - window);
    const hist = series.slice(start, i);
    const baseline = avg(hist);
    const value = series[i];

    // Avoid early minutes being too sensitive.
    const effectiveBaseline = baseline < 1 ? 1 : baseline;
    const threshold = effectiveBaseline * mult;
    const isAnomaly = i >= 5 && value > threshold;

    const tag = isAnomaly ? '🚨 anomaly' : 'ok';
    console.log(
      `min=${String(i).padStart(2, '0')} value=${String(value).padStart(5, ' ')} baseline=${baseline
        .toFixed(1)
        .padStart(6, ' ')} thr=${threshold.toFixed(1).padStart(7, ' ')}  ${tag}`
    );
  }

  console.log('\nTips:');
  console.log('- window 越大：基线越平滑，但对突变响应更慢。');
  console.log('- mult 越小：越敏感，告警更多，也更容易误伤。');
  console.log('- 真实系统会按路径/地区/ASN/UA 分组建基线，并结合更多信号。');
}

main();
