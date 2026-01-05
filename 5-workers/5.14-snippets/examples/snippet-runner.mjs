export function createCtx() {
  return {
    log(obj) {
      // Keep logs structured and safe.
      console.log(JSON.stringify(obj, null, 2));
    },
  };
}

export async function runThroughSnippet({ snippet, request, fetchOrigin }) {
  const ctx = createCtx();

  let currentRequest = request;

  if (snippet?.onRequest) {
    const out = await snippet.onRequest(currentRequest, ctx);
    if (out instanceof Response) {
      return out;
    }
    if (out?.request instanceof Request) {
      currentRequest = out.request;
    }
  }

  let response = await fetchOrigin(currentRequest);

  if (snippet?.onResponse) {
    response = await snippet.onResponse(response, ctx);
  }

  return response;
}
