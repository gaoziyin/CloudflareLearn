#!/usr/bin/env node
'use strict';

/**
 * Wrangler doctor (teaching-only)
 *
 * Checks whether Node/npm/npx are available and whether wrangler can run.
 * Does NOT install anything.
 */

const { execFileSync } = require('node:child_process');

function tryRun(cmd, args) {
  try {
    const out = execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    return { ok: true, out: out.trim() };
  } catch (e) {
    const stderr = (e && e.stderr ? String(e.stderr) : '').trim();
    const stdout = (e && e.stdout ? String(e.stdout) : '').trim();
    const msg = (e && e.message ? e.message : String(e)).trim();
    return { ok: false, out: [stdout, stderr, msg].filter(Boolean).join('\n') };
  }
}

function main() {
  console.log('Wrangler doctor (teaching-only)');
  console.log('──────────────────────────────');

  const nodeV = tryRun('node', ['--version']);
  console.log(`node: ${nodeV.ok ? nodeV.out : 'NOT FOUND'}`);
  if (!nodeV.ok) {
    console.log('Next: Install Node.js LTS from the official website, then reopen terminal.');
    process.exit(1);
  }

  const npmV = tryRun('npm', ['--version']);
  console.log(`npm:  ${npmV.ok ? npmV.out : 'NOT FOUND'}`);
  if (!npmV.ok) {
    console.log('Next: npm should come with Node. Reinstall Node.js or fix PATH.');
  }

  const npxV = tryRun('npx', ['--version']);
  console.log(`npx:  ${npxV.ok ? npxV.out : 'NOT FOUND'}`);
  if (!npxV.ok) {
    console.log('Next: npx should come with npm. Try upgrading npm or reinstall Node.js.');
  }

  console.log('\nChecking wrangler via npx (may download on first run)...');
  const wranglerV = tryRun('npx', ['--yes', 'wrangler', '--version']);
  if (wranglerV.ok) {
    console.log(`wrangler: ${wranglerV.out}`);
    console.log('\nOK: You can run:');
    console.log('- npx wrangler init my-worker');
    console.log('- npx wrangler dev');
    console.log('- npx wrangler login');
    console.log('- npx wrangler deploy');
    return;
  }

  console.log('wrangler: FAILED');
  console.log(wranglerV.out ? '\nDetails:\n' + wranglerV.out : '');

  console.log('\nHints:');
  console.log('- If you are behind a corporate proxy/firewall, npx downloads may fail.');
  console.log('- Try a different network (e.g., mobile hotspot) to compare.');
  console.log('- Ensure your DNS/proxy settings allow access to npm registry.');
  console.log('- You can also install globally: npm i -g wrangler (optional).');

  process.exit(2);
}

main();
