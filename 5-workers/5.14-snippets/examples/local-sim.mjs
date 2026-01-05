import snippet from './snippet-demo.mjs';
import { runThroughSnippet } from './snippet-runner.mjs';
import { startOrigin } from './origin-server.mjs';

async function fetchOriginFactory(originBase) {
  return async (request) => {
    const url = new URL(request.url);
    const target = new URL(url.pathname + url.search, originBase);

    return fetch(target.toString(), {
      method: request.method,
      headers: request.headers,
    });
  };
}

async function print(label, response) {
  console.log(`\n${label}`);
  console.log(`status: ${response.status}`);
  for (const [k, v] of response.headers.entries()) {
    if (k.startsWith('x-') || k === 'location') console.log(`${k}: ${v}`);
  }
  const text = await response.text();
  console.log('body:');
  console.log(text);
}

async function scenario(fetchOrigin, url) {
  const req = new Request(url, { method: 'GET', headers: { 'user-agent': 'SnippetSim', accept: 'application/json' } });
  return runThroughSnippet({ snippet, request: req, fetchOrigin });
}

async function main() {
  console.log('Snippets local sim');
  console.log('─────────────────');

  const origin = await startOrigin();
  const fetchOrigin = await fetchOriginFactory(origin.baseUrl);

  console.log(`Origin: ${origin.baseUrl}`);

  // 1) Rewrite /old -> /new then origin returns /new
  await print('GET /old (should rewrite to /new)', await scenario(fetchOrigin, 'http://edge.test/old'));

  // 2) Block /admin
  await print('GET /admin (should block)', await scenario(fetchOrigin, 'http://edge.test/admin'));

  // 3) Redirect /docs
  await print('GET /docs (should redirect)', await scenario(fetchOrigin, 'http://edge.test/docs'));

  await origin.close();
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
