#!/usr/bin/env node
'use strict';

/**
 * Route + trigger simulator (teaching-only)
 *
 * - Demonstrates how host/path routes can map requests to a Worker
 * - Demonstrates Cron trigger intuition by printing upcoming run times
 *
 * Notes:
 * - This is NOT Cloudflare's real routing engine.
 * - Cron parsing is intentionally simplified for learning.
 */

const { URL } = require('node:url');

function normalizeRoutePattern(pattern) {
  // Expected: "example.com/*" or "example.com/api/*".
  const trimmed = String(pattern).trim();
  const starIdx = trimmed.indexOf('*');
  const base = starIdx >= 0 ? trimmed.slice(0, starIdx) : trimmed;

  const slashIdx = base.indexOf('/');
  const host = slashIdx >= 0 ? base.slice(0, slashIdx) : base;
  const pathPrefix = slashIdx >= 0 ? base.slice(slashIdx) : '/';

  return {
    pattern: trimmed,
    host: host.toLowerCase(),
    pathPrefix,
  };
}

function matchRoute(route, urlStr) {
  const u = new URL(urlStr);
  const hostOk = u.hostname.toLowerCase() === route.host;
  const pathOk = u.pathname.startsWith(route.pathPrefix.replace(/\*+$/g, ''));
  return hostOk && pathOk;
}

function scoreSpecificity(route) {
  // Longer prefix = more specific (simple heuristic).
  return route.pathPrefix.replace(/\*+$/g, '').length;
}

function pickBestRoute(routes, urlStr) {
  const matches = routes.filter((r) => matchRoute(r, urlStr));
  if (!matches.length) return null;
  matches.sort((a, b) => scoreSpecificity(b) - scoreSpecificity(a));
  return matches[0];
}

function parseCronField(field, min, max) {
  // Supports:
  // - *
  // - */n
  // - n
  // - n1,n2
  const f = String(field).trim();
  const out = new Set();

  if (f === '*') {
    for (let i = min; i <= max; i++) out.add(i);
    return out;
  }

  if (f.startsWith('*/')) {
    const step = Number(f.slice(2));
    if (!Number.isFinite(step) || step <= 0) throw new Error(`Invalid step: ${field}`);
    for (let i = min; i <= max; i += step) out.add(i);
    return out;
  }

  for (const part of f.split(',')) {
    const n = Number(part.trim());
    if (!Number.isFinite(n) || n < min || n > max) throw new Error(`Invalid value: ${field}`);
    out.add(n);
  }

  return out;
}

function nextCronRuns(cron, startDate, count) {
  // Teaching-only: 5-field cron: "min hour dom mon dow".
  // We only support min/hour fields meaningfully; the others must be '*'.
  const parts = String(cron).trim().split(/\s+/);
  if (parts.length !== 5) throw new Error('Cron must have 5 fields: min hour dom mon dow');

  const [minF, hourF, domF, monF, dowF] = parts;
  if (domF !== '*' || monF !== '*' || dowF !== '*') {
    throw new Error('Teaching demo only supports dom/mon/dow as *');
  }

  const mins = parseCronField(minF, 0, 59);
  const hours = parseCronField(hourF, 0, 23);

  const results = [];
  // Search forward minute-by-minute (simple and clear for teaching).
  let cursor = new Date(startDate.getTime());
  cursor.setSeconds(0, 0);
  cursor = new Date(cursor.getTime() + 60 * 1000);

  while (results.length < count) {
    if (hours.has(cursor.getHours()) && mins.has(cursor.getMinutes())) {
      results.push(new Date(cursor.getTime()));
    }
    cursor = new Date(cursor.getTime() + 60 * 1000);

    // Safety cap: avoid infinite loops for weird input.
    if (results.length === 0 && cursor.getTime() - startDate.getTime() > 7 * 24 * 3600 * 1000) {
      throw new Error('No runs found within 7 days; check cron fields');
    }
  }

  return results;
}

function fmt(d) {
  return d.toISOString().replace('T', ' ').slice(0, 19) + 'Z';
}

function main() {
  console.log('Routes + Triggers simulator (teaching-only)');
  console.log('────────────────────────────────────────────');

  const routes = [
    { name: 'api-only', pattern: 'example.com/api/*' },
    { name: 'catch-all', pattern: 'example.com/*' },
    { name: 'v1-subdomain', pattern: 'api.example.com/v1/*' },
  ].map((r) => ({ ...r, ...normalizeRoutePattern(r.pattern) }));

  const testUrls = [
    'https://example.com/',
    'https://example.com/api/hello',
    'https://example.com/api/users?id=1',
    'https://example.com/assets/app.js',
    'https://api.example.com/v1/users',
    'https://api.example.com/v2/users',
  ];

  console.log('\nRoute matches:');
  for (const u of testUrls) {
    const best = pickBestRoute(routes, u);
    console.log(`- ${u}`);
    console.log(`  -> ${best ? best.name + ' (' + best.pattern + ')' : 'NO MATCH'}`);
  }

  console.log('\nCron upcoming runs:');
  const cron = '*/5 * * * *';
  console.log(`cron: ${cron}`);
  const start = new Date();
  const next = nextCronRuns(cron, start, 5);
  for (const d of next) console.log(`- ${fmt(d)}`);

  console.log('\nNotes:');
  console.log('- The cron parser here is simplified for learning (dom/mon/dow must be *).');
  console.log('- Real Cloudflare routing/priority rules are platform-defined; this demo uses "longer path prefix wins".');
}

main();
