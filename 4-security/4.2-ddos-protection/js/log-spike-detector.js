/**
 * Log Spike Detector (防护/排障用途)
 *
 * 读取 Nginx/Apache 常见访问日志（尽量兼容 combined 样式），按分钟聚合：
 * - 每分钟请求数
 * - Top IP
 * - Top 路径
 *
 * 用法：
 *   node log-spike-detector.js [access.log]
 *
 * 说明：
 * - 这是防护分析工具，不包含任何攻击/压测逻辑。
 */

const fs = require('fs');

function pad2(n) {
  return String(n).padStart(2, '0');
}

function toMinuteKey(date) {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())} ${pad2(
    date.getUTCHours()
  )}:${pad2(date.getUTCMinutes())}`;
}

function safeTopN(map, n) {
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
}

// Rough parser for lines like:
// 1.2.3.4 - - [04/Jan/2026:12:34:56 +0000] "GET /path?q=1 HTTP/1.1" 200 123 "-" "UA"
function parseLine(line) {
  const m = line.match(
    /^(?<ip>\S+)\s+\S+\s+\S+\s+\[(?<ts>[^\]]+)\]\s+"(?<method>\S+)\s+(?<path>\S+)\s+(?<proto>[^"]+)"\s+(?<status>\d{3})\s+(?<bytes>\S+)/
  );
  if (!m || !m.groups) return null;

  const ip = m.groups.ip;
  const rawTs = m.groups.ts;
  const path = m.groups.path;
  const status = Number(m.groups.status);

  // Convert "04/Jan/2026:12:34:56 +0000" to a Date.
  const ts = rawTs.replace(':', ' ');
  const dm = ts.match(/^(\d{2})\/(\w{3})\/(\d{4})\s+(\d{2}):(\d{2}):(\d{2})\s+([+-]\d{4})$/);
  if (!dm) return null;

  const day = Number(dm[1]);
  const monStr = dm[2];
  const year = Number(dm[3]);
  const hh = Number(dm[4]);
  const mm = Number(dm[5]);
  const ss = Number(dm[6]);
  const tz = dm[7];

  const months = {
    Jan: 0,
    Feb: 1,
    Mar: 2,
    Apr: 3,
    May: 4,
    Jun: 5,
    Jul: 6,
    Aug: 7,
    Sep: 8,
    Oct: 9,
    Nov: 10,
    Dec: 11,
  };
  const month = months[monStr];
  if (month == null) return null;

  // Build UTC time then apply timezone offset.
  const baseUtc = Date.UTC(year, month, day, hh, mm, ss);
  const sign = tz.startsWith('-') ? -1 : 1;
  const tzh = Number(tz.slice(1, 3));
  const tzm = Number(tz.slice(3, 5));
  const offsetMs = sign * (tzh * 60 + tzm) * 60 * 1000;
  const date = new Date(baseUtc - offsetMs);

  return { ip, path, status, date };
}

function sampleLines() {
  return [
    '203.0.113.10 - - [04/Jan/2026:12:00:01 +0000] "GET / HTTP/1.1" 200 1234 "-" "Mozilla/5.0"',
    '203.0.113.10 - - [04/Jan/2026:12:00:02 +0000] "GET /assets/app.js HTTP/1.1" 200 54321 "-" "Mozilla/5.0"',
    '198.51.100.7 - - [04/Jan/2026:12:01:03 +0000] "GET /api/search?q=x HTTP/1.1" 200 345 "-" "curl/8.0"',
    '198.51.100.8 - - [04/Jan/2026:12:01:03 +0000] "GET /api/search?q=y HTTP/1.1" 200 345 "-" "curl/8.0"',
    '198.51.100.9 - - [04/Jan/2026:12:01:03 +0000] "GET /api/search?q=z HTTP/1.1" 200 345 "-" "curl/8.0"',
    '198.51.100.7 - - [04/Jan/2026:12:01:04 +0000] "GET /api/search?q=x HTTP/1.1" 200 345 "-" "curl/8.0"',
    '198.51.100.8 - - [04/Jan/2026:12:01:04 +0000] "GET /api/search?q=y HTTP/1.1" 200 345 "-" "curl/8.0"',
    '198.51.100.9 - - [04/Jan/2026:12:01:04 +0000] "GET /api/search?q=z HTTP/1.1" 200 345 "-" "curl/8.0"',
    '192.0.2.55 - - [04/Jan/2026:12:02:10 +0000] "GET /login HTTP/1.1" 200 999 "-" "Mozilla/5.0"',
    '192.0.2.55 - - [04/Jan/2026:12:02:11 +0000] "POST /login HTTP/1.1" 429 50 "-" "Mozilla/5.0"',
  ];
}

function increment(map, key) {
  map.set(key, (map.get(key) || 0) + 1);
}

function main() {
  const file = process.argv[2];
  const lines = file ? fs.readFileSync(file, 'utf8').split(/\r?\n/) : sampleLines();

  const perMinute = new Map();
  const ipCounts = new Map();
  const pathCounts = new Map();

  let parsed = 0;
  for (const line of lines) {
    if (!line || !line.trim()) continue;
    const item = parseLine(line);
    if (!item) continue;
    parsed++;

    const minuteKey = toMinuteKey(item.date);
    increment(perMinute, minuteKey);

    increment(ipCounts, item.ip);

    // Normalize path: strip query to aggregate endpoints.
    const normalizedPath = item.path.split('?')[0];
    increment(pathCounts, normalizedPath);
  }

  console.log(`\nParsed lines: ${parsed}`);
  if (!file) console.log('(Using built-in sample log lines)');

  console.log('\nTop minutes:');
  for (const [k, v] of safeTopN(perMinute, 5)) {
    console.log(`  ${k}Z  count=${v}`);
  }

  console.log('\nTop IPs:');
  for (const [k, v] of safeTopN(ipCounts, 5)) {
    console.log(`  ${k}  count=${v}`);
  }

  console.log('\nTop paths:');
  for (const [k, v] of safeTopN(pathCounts, 5)) {
    console.log(`  ${k}  count=${v}`);
  }

  console.log('\nTips:');
  console.log('- 如果某一分钟请求暴涨，先看 Top path 是否集中在昂贵接口（/login /api/search 等）。');
  console.log('- 若 IP 很分散，可能是代理池/僵尸网络；这时更依赖行为挑战/限速/规则。');
}

main();
