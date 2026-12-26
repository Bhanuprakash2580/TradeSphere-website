# Architecture

## How it fits together

```
Visitor ──read──▶ Next.js ──publishable key──▶ Supabase   (policies: published rows only)
   │                 │
   │                 └─ inquiry: validate, limit, store with secret key, email the owner
   └──────────── films and images ───────────▶ Cloudinary CDN

Owner ──sign in──▶ Next.js ──owner's session──▶ Supabase   (policies: owner may write)
   │                 └─ signs each upload with the API secret
   └──────────── uploads the file directly ──▶ Cloudinary
```

Films never pass through the Next.js server. Vercel limits request size to 4.5 MB by default, and streaming large files through a function is slow in any case.

## Demo mode

Without Supabase keys, the site reads `src/lib/sample.ts`. In development it saves changes and uploads to `.demo/`, and the dashboard opens without a password at `localhost` only. A deployed site in demo mode is read-only and its dashboard is closed.

## Who may do what

| | Visitor | Signed in, not owner | Owner |
| --- | --- | --- | --- |
| Read published content | Yes | Yes | Yes |
| Read drafts | No | No | Yes |
| Change films, products, content | No | No | Yes |
| Send an inquiry | Through the form | Through the form | Through the form |
| Read inquiries | No | No | Yes |
| Change an inquiry's text | No | No | No, status only |

"Signed in" and "owner" are different things. The owner is a user listed in `private.owners`, a table no browser can read or write.

## Three layers of protection

1. **`proxy.ts`** refreshes the session and sends signed-out users from `/admin` to sign-in. This is a convenience, not security.
2. **Every server action and route handler** calls `requireOwner()` as its first line.
3. **Database policies** refuse the write even if the first two fail.

`requireOwner()` verifies the session with `supabase.auth.getClaims()`, then confirms ownership by calling the database function `am_i_owner()`. Server Actions are public endpoints, so a check on the page that shows a button does not protect the action behind it.

## Which key goes where

| Key | Where | Used for |
| --- | --- | --- |
| Supabase publishable | Browser and server | Everything visitors and the owner do. Policies apply. |
| Supabase secret | Server only | Storing inquiries. **Bypasses policies.** |
| Cloudinary secret | Server only | Signing uploads, verifying and deleting files |

Put `import 'server-only'` at the top of any module that reads a secret. Owner actions use the owner's session, never the Supabase secret key, so that policies still protect them.

## Database

Tables are in `supabase/migrations/0001_init.sql`.

| Table | Holds |
| --- | --- |
| `videos` | What visitors see: title, text, order, status, and which file to play |
| `video_assets` | Uploaded files and their verified details |
| `categories`, `products` | Catalogue |
| `gallery_items` | Gallery photos and films |
| `site_content` | Company details and page text, each with a draft and a published copy |
| `inquiries` | Messages from visitors |
| `private.owners` | Who the owner is |

The database itself enforces that:

- a published film has a verified file and alt text
- a file in use cannot be deleted
- reordering changes every position or none
- the same form submission is stored once

Saving a published film or product updates the live site at once, and the button says so. Page text can be saved as a draft first. **Preview site** shows all drafts, and needs both the preview cookie and the owner's session.

### Test it

```bash
npm i -D @electric-sql/pglite
node --test supabase/tests/permissions.test.mjs
```

This runs the real migration in a temporary database. It needs no account and passed all 29 checks when written.

### Set up the owner

`docs/GO_LIVE.md` has the full steps.

1. In Supabase, turn off new sign-ups.
2. Create the owner's user under Authentication. The owner chooses the password.
3. Run the `insert into private.owners` statement at the end of the migration.
4. Turn on multi-factor sign-in for the owner, and for the Supabase, Cloudinary and Vercel accounts.

## Reading and refreshing public pages

- Load published content in Server Components using a client with **no cookies**, so that one visitor's session can never end up in a shared cache.
- Everything public is read through `src/lib/site.ts` and cached under one tag, `site`.
- After an owner change, call `updateTag()` in the Server Action so the change shows immediately.
- Never cache `/admin` pages or inquiry data.

## Storing an inquiry

1. Validate on the server with the same schema the form uses.
2. Silently drop submissions that filled the hidden field.
3. Allow five an hour from one address. The database stores a salted hash of the address, not the address itself.
4. Store the row with the secret key. If `submission_id` already exists, return the original reference.
5. Send the owner's email. If it fails, keep the inquiry, leave `notified_at` empty, and retry later. The visitor still sees success, because the inquiry is safe.

Treat inquiry text as untrusted: escape it in emails and in the dashboard. Decide how long to keep inquiries, state it on the privacy page, and delete older ones.

## Security checks before launch

- [ ] With only the publishable key, reading a draft through the Supabase API returns nothing
- [ ] With only the publishable key, writing to every table fails
- [ ] A signed-in non-owner cannot write, reorder, or get an upload signature
- [ ] Every Server Action fails when called without the owner's session
- [ ] No secret appears in the browser bundle: search `.next/static` for each value
- [ ] Security headers are set, including a content security policy that allows only Supabase and Cloudinary
- [ ] Dependencies have no known serious vulnerabilities: `npm audit`
- [ ] A database backup has been restored once, as practice

## Environments

Use separate Supabase projects and Cloudinary folders for testing and for the live site. Preview deployments must never use live keys.
