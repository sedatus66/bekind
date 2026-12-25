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
    const allowed = env.ADMIN_EMAIL?.trim().toLowerCase();
    if (!allowed) return json({ error: "ADA is not configured. Set ADMIN_EMAIL and protect this Worker with Cloudflare Access before use." }, 503);
    const identity = request.headers.get("Cf-Access-Authenticated-User-Email")?.trim().toLowerCase();
    if (!identity || identity !== allowed) {
      return json({ error: "Access denied. Sign in through the authorized Cloudflare Access account." }, 403);
    }
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      return json({ error: "The zero-budget edition does not use an AI API. Use the prompt library with ChatGPT manually." }, 410);
    }
    return env.ASSETS.fetch(request);
  }
};
