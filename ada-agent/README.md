# ADA Studio — Zero-Budget Edition

A private planning workspace for Be Kind To Robots / ADA Project. This edition intentionally makes no paid AI API calls.

## What works now
- Project overview and operating principles.
- Local task list with completion and deletion.
- Local research notebook for source notes and questions.
- Prompt desk that prepares reusable prompts for the user's existing ChatGPT session.
- No API key, D1 database, model billing, email sending, publishing, or automatic external actions.

## Important limits
- Tasks and notes are stored in browser localStorage on the current device. They are not synced to a server and may be lost if browser site data is cleared.
- The prompt desk copies text only. It does not invoke an AI model.
- This is a prototype, not a production-secured private service. Before deployment to a public URL, configure Cloudflare Access to allow only the founder's verified email. Do not rely on an unprotected URL.
- The existing public website at the repository root is not modified by this project.

## Run locally
From this directory:
```bash
npm install
npm run dev
```

## Deploy to Cloudflare Workers (free plan, subject to Cloudflare plan limits)
1. Create/sign in to a Cloudflare account.
2. From this directory run `npx wrangler login`.
3. Configure Cloudflare Access for the Worker hostname before sharing it; allow only the founder's verified email.
4. Deploy with `npm run deploy`.
5. For an additional Worker-side identity check, set the optional `ADMIN_EMAIL` Worker variable to the same email used by the Access policy.

No OpenAI API key or paid model account is required for this edition.

## Upgrade path
An AI model connection, D1 cloud storage, research integrations and outreach workflow can be added later, only with explicit approval and a defined budget. Human approval remains mandatory for external actions.
