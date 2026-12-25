interface Env {
  ASSETS: Fetcher;
  ADMIN_EMAIL?: string;
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    // The workspace is intentionally API-free in the zero-budget edition.
    // If ADMIN_EMAIL is configured, require a matching Cloudflare Access identity.
    if (env.ADMIN_EMAIL) {
      const identity = request.headers.get("Cf-Access-Authenticated-User-Email")?.trim().toLowerCase();
      if (!identity || identity !== env.ADMIN_EMAIL.trim().toLowerCase()) {
        return json({ error: "Access denied. Sign in through the authorized Cloudflare Access account." }, 403);
      }
    }
    if (url.pathname.startsWith("/api/")) {
      return json({ error: "The zero-budget edition does not use an AI API. Use the prompt library with ChatGPT manually." }, 410);
    }
    return env.ASSETS.fetch(request);
  }
};
