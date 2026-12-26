# AGENTS.md

A film-led website for an import/export company, with an owner-only dashboard. The site is built; keep it working and improve it. Design quality is the top priority. Accessibility, speed and security are requirements, not trade-offs against it.

## Read before you work

| Task | Read |
| --- | --- |
| Anything visual | `docs/DESIGN.md` |
| Page content, forms, copy | `docs/PAGES.md` and `docs/BUSINESS_BRIEF.md` |
| Data, auth, API, deployment | `docs/ARCHITECTURE.md` |
| Video upload, playback, ordering, deletion | `.claude/skills/video-management/SKILL.md` |
| Accounts, launch steps | `docs/GO_LIVE.md` |

If these files conflict with the code, say so and ask. Do not silently pick one.

## Stack

Next.js App Router, TypeScript, Tailwind CSS, Supabase (auth and Postgres), Cloudinary (media), Vercel. Motion is CSS, including scroll-driven effects. Add Motion or GSAP only when CSS cannot do a specific sequence, and explain why.

Your training data may predate the installed versions. Read the docs in `node_modules/next/dist/docs/` before using a Next.js API. In Next.js 16:

- `middleware.ts` is now `proxy.ts`
- `params`, `searchParams`, `cookies()` and `headers()` are async
- `next lint` is gone; run ESLint directly
- `revalidateTag` takes a second argument; use `updateTag` in Server Actions when the owner must see a change at once

## Commands

All of these must pass:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local site |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types, then `tsc --noEmit` |
| `npm test` | Database permission tests |
| `npm run build` | Production build |

## Where things are

| Path | What |
| --- | --- |
| `src/app/(site)/` | Public pages and the inquiry action |
| `src/app/admin/` | Dashboard. All owner actions are in `actions.ts` |
| `src/lib/auth.ts` | `requireOwner()`, the first line of every owner action |
| `src/lib/db.ts` | The data interface. `db-demo.ts` and `supabase/clients.ts` both implement it; change them together |
| `src/lib/site.ts` | The only way public pages read data |
| `src/lib/content.ts` | Editable page text. Add a field here and the form and types follow |
| `src/app/globals.css` | Design tokens and public styles. `admin/admin.css` for the dashboard |

With no Supabase keys the site runs in demo mode on `src/lib/sample.ts`. The demo dashboard must stay limited to development on localhost.

## Rules that never bend

**Access**
1. Visitors read published content and submit inquiries. Nothing else.
2. Only the owner changes content. Check this on the server in every mutation **and** in database policies. A hidden button, a redirect in `proxy.ts`, or a role sent by the browser is not a check.
3. Verify identity on the server with `supabase.auth.getClaims()`. Never trust `getSession()` there.
4. Never expose the Supabase secret key or Cloudinary API secret to the browser. Never commit secrets.

**Truth**

5. Never invent certifications, partners, clients, statistics, countries served, or testimonials. If `docs/BUSINESS_BRIEF.md` does not have a fact, leave the section out and list it as missing.
6. Use only media the owner has rights to. Mark any placeholder clearly, and never ship one.

**Experience**

7. Films come from the database, never from a hardcoded list.
8. Films autoplay muted, always have a visible pause control and a poster, and do not autoplay under reduced motion or data saver.
9. Never download every film on page load.
10. Never hijack scrolling. Everything works by keyboard, touch and screen reader.
11. Every data view has loading, empty and error states.

## Ask first

- Deleting or migrating production data, or changing deployed infrastructure
- Changing the auth model, database policies or storage rules
- Adding a paid service or a large dependency
- Publishing any claim about the business that is not in the brief

## Before you say it is done

1. Run lint, typecheck, tests and build.
2. For access changes, call the endpoint directly as a visitor and as a signed-in non-owner. Both must fail.
3. For visual changes, look at the page at 375 px and 1440 px wide, with reduced motion on, and using only the keyboard.
4. Report what you ran, what passed, and what you did not test.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
