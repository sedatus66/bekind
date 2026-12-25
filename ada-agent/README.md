# ADA AI Agent — V1

Private research and project assistant for Be Kind To Robots / ADA Project.

## Architecture

- Cloudflare Workers + Workers Static Assets: private dashboard and API.
- Cloudflare Access: identity-aware login gate in front of the Worker.
- Cloudflare D1: conversation and message storage.
- OpenAI Responses API: model responses. The API key remains server-side.
- Human approval: V1 drafts and recommends; it does not send email, publish content, or modify the public website.

## Repository safety

This project lives in `ada-agent/` and is isolated from the existing public website. Do not move or rewrite the current root-level website files as part of this setup.

## 1. Install

From this directory:

```bash
npm install
npx wrangler login
```

## 2. Create D1

```bash
npx wrangler d1 create ada-agent-db
```

Copy the returned database ID into `wrangler.jsonc`, replacing `REPLACE_WITH_D1_DATABASE_ID`.

Apply the migration:

```bash
npm run db:migrate:remote
```

For local development, use `npm run db:migrate:local`.

## 3. Configure server-side secrets

```bash
npx wrangler secret put OPENAI_API_KEY
npx wrangler secret put ADMIN_EMAIL
npx wrangler secret put OPENAI_MODEL
```

Set `OPENAI_MODEL` to a model available to the OpenAI API project. The default in code is `gpt-6.3-astra`; change it if that model is not enabled for the API account.

Never put API keys in HTML, JavaScript shipped to the browser, GitHub, or `wrangler.jsonc`.

## 4. Protect the Worker with Cloudflare Access

Before deploying to a public hostname:

1. Deploy only to a test Worker first.
2. In Cloudflare Zero Trust, create an Access application for this Worker.
3. Add an Allow policy for the founder's exact verified email address.
4. Protect the Worker itself (including preview URLs), not just a link in the dashboard.
5. Confirm that unauthenticated requests cannot reach the dashboard or API.
6. Keep `ADMIN_EMAIL` equal to the same verified email address.

The application also checks the Access identity header against `ADMIN_EMAIL`. The Worker must remain behind Cloudflare Access; do not expose an unprotected alternate route or hostname.

## 5. Local development and deployment

```bash
npm run dev
npm run typecheck
npm run deploy
```

Use the Cloudflare dashboard to verify Access protection and D1 binding before sharing the URL.

## API

- `GET /api/health` — protected health check.
- `GET /api/me` — authenticated founder identity.
- `POST /api/chat` — send a message and receive an assistant response.

## Data handling

- The app stores conversation messages in D1.
- Requests use the OpenAI Responses API with `store: false`.
- The app sends the last 12 messages of the current conversation as context.
- No email sending, public publishing, automatic outreach, or website editing is enabled in V1.

## Next increments

1. Conversation list and project knowledge library.
2. Research workspace with source tracking.
3. Outreach drafting queue with explicit approval.
4. Activity log and configurable retention/deletion controls.
