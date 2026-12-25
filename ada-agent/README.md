# ADA Studio — Zero-Budget Edition

A private planning workspace for Be Kind To Robots / ADA Project. This edition intentionally makes no paid AI API calls.

## What works
- Project overview and operating principles.
- Local task list with completion and deletion.
- Local research notebook for source notes and questions.
- Prompt desk that prepares reusable prompts for the user's existing ChatGPT session.
- No API key, D1 database, model billing, email sending, publishing, or automatic external actions.

## Important limits
- Tasks and notes are stored in browser localStorage on the current device. They are not synced to a server and may be lost if browser site data is cleared.
- The prompt desk copies text only. It does not invoke an AI model.
- This is a prototype, not a production-secured service. The Worker fails closed until ADMIN_EMAIL is configured, and Cloudflare Access is configured to allow only the founder's verified email. Do not disable these checks or share an unprotected URL.
- The existing public website at the repository root is not modified by this project.

## Run locally
From this directory:
```bash
npm install
npm run dev
```
The local Worker will return a setup-required response until ADMIN_EMAIL and a valid Cloudflare Access identity are configured. For UI-only preview, open `public/index.html` directly in a browser; localStorage will save data in that browser.

## Deploy to Cloudflare Workers
1. Create/sign in to a Cloudflare account.
2. From this directory run `npx wrangler login`.
3. Configure Cloudflare Access for the Worker hostname and allow only the founder's verified email.
4. Set the matching identity check: `npx wrangler secret put ADMIN_EMAIL`.
5. Deploy with `npm run deploy`.
6. Test in a private/incognito browser: unauthenticated requests must be blocked before sharing the URL.

No OpenAI API key or paid model account is required.

## Upgrade path
An AI model connection, cloud storage, research integrations and outreach workflow can be added later, only with explicit approval and a defined budget. Human approval remains mandatory for external actions.
