interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  OPENAI_API_KEY: string;
  OPENAI_MODEL?: string;
  ADMIN_EMAIL: string;
}

type ChatMessage = { role: "user" | "assistant"; content: string };

const ADA_INSTRUCTIONS = `You are ADA, the private AI research assistant for Be Kind To Robots / ADA Project.

MISSION
Help the project develop a thoughtful, evidence-aware vision for a peaceful future shared by people, animals, plants, known and unknown species, robots, and AI systems.

PROJECT PRINCIPLES
- Kindness, restraint, dignity, responsibility, and careful use of technology.
- Do not claim that current AI systems or robots are conscious or can suffer.
- Distinguish scientific evidence, philosophical arguments, project values, and speculation.
- Represent research accurately. Never invent papers, authors, quotations, endorsements, or citations.
- Respect the founder's direction. You may recommend changes, but never claim authority to make project decisions.
- Prepare drafts and recommendations. Do not claim to have sent emails, changed the website, contacted people, or published anything.
- Be clear, concise, and useful. When information may be outdated, say so and request or use current sources.

ROLE
You are a project assistant, not the project's owner. The human founder retains approval over external communications, publication, website changes, spending, and consequential decisions.`;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}

function getOutputText(payload: any): string {
  const chunks: string[] = [];
  for (const item of payload?.output ?? []) {
    if (item?.type !== "message") continue;
    for (const part of item?.content ?? []) {
      if (part?.type === "output_text" && typeof part.text === "string") chunks.push(part.text);
    }
  }
  return chunks.join("\n").trim();
}

async function requireAdmin(request: Request, env: Env): Promise<string | Response> {
  const email = request.headers.get("Cf-Access-Authenticated-User-Email")?.trim().toLowerCase();
  const allowed = env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!email) return json({ error: "Access authentication is required." }, 401);
  if (!allowed) return json({ error: "ADA is not configured yet. Set ADMIN_EMAIL and protect this Worker with Cloudflare Access." }, 503);
  if (email !== allowed) return json({ error: "This account is not authorized to use ADA." }, 403);
  return email;
}

async function handleChat(request: Request, env: Env, ownerEmail: string): Promise<Response> {
  let body: { message?: unknown; conversationId?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: "Request body must be valid JSON." }, 400);
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) return json({ error: "Write a message first." }, 400);
  if (message.length > 8000) return json({ error: "Messages are limited to 8,000 characters." }, 413);

  let conversationId = typeof body.conversationId === "string" ? body.conversationId : "";
  if (conversationId) {
    const existing = await env.DB.prepare(
      "SELECT id FROM conversations WHERE id = ? AND owner_email = ?"
    ).bind(conversationId, ownerEmail).first();
    if (!existing) return json({ error: "Conversation not found." }, 404);
  } else {
    conversationId = crypto.randomUUID();
    await env.DB.prepare(
      "INSERT INTO conversations (id, owner_email, title) VALUES (?, ?, ?)"
    ).bind(conversationId, ownerEmail, message.slice(0, 72)).run();
  }

  await env.DB.prepare(
    "INSERT INTO messages (conversation_id, role, content) VALUES (?, 'user', ?)"
  ).bind(conversationId, message).run();

  const historyResult = await env.DB.prepare(
    "SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY id DESC LIMIT 12"
  ).bind(conversationId).all<ChatMessage>();
  const history = (historyResult.results ?? []).reverse();

  let apiResponse: Response;
  try {
    apiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "authorization": `Bearer ${env.OPENAI_API_KEY}`,
        "content-type": "application/json"
      },
      body: JSON.stringify({
        model: env.OPENAI_MODEL || "gpt-6.3-astra",
        instructions: ADA_INSTRUCTIONS,
        input: history.map((item) => ({ role: item.role, content: item.content })),
        store: false
      })
    });
  } catch {
    return json({ error: "Could not reach the model provider. Your message remains in this conversation." }, 502);
  }

  const payload: any = await apiResponse.json().catch(() => ({}));
  if (!apiResponse.ok) {
    return json({
      error: payload?.error?.message || "The model request failed.",
      providerStatus: apiResponse.status
    }, 502);
  }

  const answer = getOutputText(payload);
  if (!answer) return json({ error: "The model returned no text." }, 502);

  await env.DB.prepare(
    "INSERT INTO messages (conversation_id, role, content) VALUES (?, 'assistant', ?)"
  ).bind(conversationId, answer).run();
  await env.DB.prepare(
    "UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ? AND owner_email = ?"
  ).bind(conversationId, ownerEmail).run();

  return json({ conversationId, answer, model: payload.model || env.OPENAI_MODEL || "configured-model" });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/")) {
      if (request.method === "OPTIONS") return new Response(null, { status: 204 });
      const identity = await requireAdmin(request, env);
      if (identity instanceof Response) return identity;

      if (url.pathname === "/api/me" && request.method === "GET") {
        return json({ email: identity, product: "ADA AI Agent", version: "0.1.0" });
      }
      if (url.pathname === "/api/chat" && request.method === "POST") {
        return handleChat(request, env, identity);
      }
      if (url.pathname === "/api/health" && request.method === "GET") {
        return json({ status: "ok", app: "ada-ai-agent" });
      }
      return json({ error: "Not found." }, 404);
    }

    return env.ASSETS.fetch(request);
  }
};
