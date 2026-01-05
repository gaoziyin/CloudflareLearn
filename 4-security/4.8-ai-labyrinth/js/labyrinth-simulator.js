#!/usr/bin/env node
'use strict';

/**
 * AI Labyrinth concept demo (offline simulation)
 *
 * This script does NOT crawl the internet.
 * It builds a synthetic site graph with normal pages + decoy "labyrinth" pages,
 * then simulates a Human vs a Bot traversal strategy.
 */

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildSiteGraph() {
  // Node id -> { type: 'normal'|'decoy', links: [id...] }
  const graph = new Map();

  function add(id, type) {
    graph.set(id, { id, type, links: [] });
  }

  // Normal pages
  add('home', 'normal');
  add('list', 'normal');
  add('article-1', 'normal');
  add('article-2', 'normal');
  add('article-3', 'normal');
  add('about', 'normal');

  // Decoy labyrinth pages (not meant to be reached by normal navigation)
  for (let i = 1; i <= 10; i++) add(`decoy-${i}`, 'decoy');

  // Normal navigation links
  graph.get('home').links.push('list', 'about');
  graph.get('list').links.push('article-1', 'article-2', 'article-3');
  graph.get('article-1').links.push('list');
  graph.get('article-2').links.push('list');
  graph.get('article-3').links.push('list');
  graph.get('about').links.push('home');

  // "Hidden" decoy links: appear in HTML but not in human navigation.
  // In reality: could be inserted into responses in a way humans won't traverse.
  // Here we model it as: normal pages also contain 1-2 decoy links.
  for (const id of ['home', 'list', 'article-1', 'article-2', 'article-3']) {
    graph.get(id).links.push(pick(['decoy-1', 'decoy-2', 'decoy-3', 'decoy-4', 'decoy-5']));
  }

  // Labyrinth pages link to more labyrinth pages (a "maze")
  for (let i = 1; i <= 10; i++) {
    const n = graph.get(`decoy-${i}`);
    n.links.push(pick(['decoy-6', 'decoy-7', 'decoy-8', 'decoy-9', 'decoy-10']));
    n.links.push(pick(['decoy-1', 'decoy-2', 'decoy-3', 'decoy-4', 'decoy-5']));
  }

  return graph;
}

function simulateHuman(graph) {
  // Human follows only obvious nav: home -> list -> some article -> back.
  const path = ['home', 'list', pick(['article-1', 'article-2', 'article-3']), 'list', 'home'];
  return summarizeRun(graph, path);
}

function simulateBot(graph, budget) {
  // Bot tries to fetch everything it discovers (BFS-ish), including decoy links.
  const visited = new Set();
  const queue = ['home'];
  const order = [];

  while (queue.length && order.length < budget) {
    const id = queue.shift();
    if (visited.has(id)) continue;
    visited.add(id);
    order.push(id);

    const node = graph.get(id);
    if (!node) continue;

    for (const next of node.links) {
      if (!visited.has(next)) queue.push(next);
    }
  }

  return summarizeRun(graph, order);
}

function summarizeRun(graph, order) {
  let decoyHits = 0;
  let normalHits = 0;

  for (const id of order) {
    const node = graph.get(id);
    if (!node) continue;
    if (node.type === 'decoy') decoyHits++;
    else normalHits++;
  }

  const total = decoyHits + normalHits;
  const decoyRate = total === 0 ? 0 : decoyHits / total;

  return { order, decoyHits, normalHits, total, decoyRate };
}

function printResult(label, r) {
  console.log(`${label}`);
  console.log(`  total=${r.total} normal=${r.normalHits} decoy=${r.decoyHits} decoyRate=${(r.decoyRate * 100).toFixed(0)}%`);
}

function main() {
  const graph = buildSiteGraph();
  const human = simulateHuman(graph);
  const bot = simulateBot(graph, 50);

  console.log('AI Labyrinth simulator (offline)');
  console.log('────────────────────────────────────────────────────────');
  printResult('Human traversal', human);
  printResult('Bot traversal', bot);

  console.log('\nInterpretation:');
  console.log('- Human 通常不会“系统性遍历”页面，因此命中诱饵比例低。');
  console.log('- Bot 往往会抓取所有可见链接，因此更容易进入迷宫，命中诱饵比例显著上升。');
  console.log('- 这类差异可以作为更稳的证据，帮助你在不误伤人的前提下收紧策略。');
}

main();
