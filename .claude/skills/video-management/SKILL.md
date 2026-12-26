---
name: video-management
description: Build, change or debug the site's films, both homepage playback and the owner-only dashboard. Use for video upload, preview, replacement, deletion, ordering, publishing, posters, autoplay problems, Cloudinary signing, or video permissions.
---

# Video management

Visitors watch published films. Only the owner changes them. A failed change never breaks the live site.

## Where the code is

- Playback: `src/components/films.tsx`, addresses in `src/lib/media.ts`
- Dashboard: `src/app/admin/(panel)/films/`, `src/components/admin/uploader.tsx` and `film-list.tsx`
- Actions: `startUpload`, `finishUpload`, `saveFilm`, `setFilmStatus`, `reorderFilms`, `deleteFilm` in `src/app/admin/actions.ts`
- Signing and checking: `src/lib/cloudinary.ts`. Limits: `src/lib/limits.ts`

Demo mode saves files to `.demo/uploads` through `src/app/api/demo-upload`. Keep it working when you change uploads.

## Data model

Defined in `supabase/migrations/0001_init.sql`.

- `video_assets` is one uploaded file: `uploading`, `ready` or `failed`.
- `videos` is the slot visitors see. It points to an asset through `asset_id`.

Replacing a film means pointing the slot at a new `ready` asset. Do not store delivery URLs. Build them from `public_id`, so that sizes and formats can change later.

## Upload

1. **Browser** checks type and size, to give quick feedback only.
2. **Server** calls `requireOwner()`, generates a random `public_id`, and inserts a `video_assets` row as `uploading`.
3. **Server** signs `public_id`, `timestamp`, `allowed_formats` (`mp4,mov,webm`) and `overwrite=false` with the Cloudinary SDK. It returns the signature and those exact values. Never sign parameters sent by the browser.
4. **Browser** uploads straight to Cloudinary's `video/upload` endpoint and shows real progress with a Cancel button.
5. **Browser** tells the server which asset finished. It sends the row ID only.
6. **Server** calls `requireOwner()` again and looks the file up through Cloudinary's Admin API. It checks resource type, format, size and duration there, never from values the browser sent.
7. **Server** marks the asset `ready` with the verified details. If a check fails, it marks the asset `failed` and deletes the file.

Cloudinary does not include `resource_type` in the signature, and a signed upload does not enforce our size limit. Step 6 is what enforces both.

Limits: 100 MB and 60 seconds per source file. 100 MB is also Cloudinary's free-plan limit for a video.

## Other owner actions

Each is a Server Action that calls `requireOwner()`, validates input, uses the owner's session (not the secret key), and ends with `updateTag(SITE_TAG)`. The shared `owner()` wrapper does all of this.

| Action | How |
| --- | --- |
| Create | Insert as `draft`, with `display_order` one above the current highest |
| Replace | Upload a new asset, preview it, then update `asset_id` in one statement. Remove the old file afterwards. |
| Reorder | Call `reorder_videos` with the **full** list of IDs. On error `40001`, reload the list and ask the owner to try again. |
| Publish | Set `status`. The database refuses if the file or alt text is missing; show which one. |
| Unpublish | Set `status` to `draft`. Warn if it is the last published film. |
| Delete | Confirm by title. Delete the `videos` row first, then the asset. |

### Removing files safely

Delete in this order: database reference, Cloudinary file, then the `video_assets` row. If the Cloudinary step fails, the row remains and cleanup can retry.

`clearUnusedFilms` runs when the owner starts an upload. It removes files that no film or gallery item uses and that are over 24 hours old.

A removed film may stay in the CDN cache for a while. When it must disappear, for example over a rights complaint, ask Cloudinary to invalidate the cached copies too.

## Playback

Get the look and the playback states from `docs/DESIGN.md`.

- Render posters and headlines on the server. The page must make sense before any JavaScript runs.
- Use `muted`, `playsInline`, `loop` and `preload="none"`. Give a film its source only when it is the current or next chapter.
- React does not reliably write the `muted` attribute into the HTML. Set `video.muted = true` on the element before calling `play()`.
- `play()` returns a promise. If it rejects, show the poster and a Play button.
- Use one `IntersectionObserver` for all chapters. Pause films that leave the screen or when the tab is hidden.
- Keep the visitor's pause choice for all chapters. Scrolling must not restart playback.
- Check `prefers-reduced-motion` and `navigator.connection?.saveData` before loading any film, and respond if the motion setting changes. `saveData` is not available in every browser.
- Fade from poster to film on the `playing` event, not `canplay`.
- Request `f_auto,q_auto` and a width suited to the screen. On tall screens request a vertical crop.
- `poster_public_id` is the owner's own thumbnail. Without one, Cloudinary makes a still from the first second. Load the first poster with high priority and the others lazily.

## Common problems

| Symptom | Likely cause |
| --- | --- |
| Will not autoplay on iPhone | `muted` not set on the element, `playsInline` missing, or Low Power Mode, which blocks it by design |
| Black flash before the film | Fading on `canplay`, or the poster does not match the first frame |
| Cloudinary says "Invalid Signature" | Signed values differ from those sent, or the timestamp is over an hour old |
| Every film downloads at once | `src` set on all chapters. `preload="none"` alone is not enough once `play()` runs. |
| Change is saved but the site is stale | `updateTag(SITE_TAG)` missing, or the read was not tagged |
| Owner's save affects 0 rows, with no error | A policy filtered it out. Treat 0 rows as a failure, and check `private.owners`. |

## Acceptance tests

Report each as passed, failed or not tested.

**Permissions**
- [ ] `node --test supabase/tests/permissions.test.mjs` passes
- [ ] Every video action, including signing and finalising, fails when called directly with no session
- [ ] The same calls fail for a signed-in non-owner

**Owner**
- [ ] Upload, preview, replace, reorder, publish, unpublish and delete work
- [ ] Reordering works by keyboard
- [ ] Wrong type, oversized file, cancelled upload and lost connection each give a clear message
- [ ] A failed replacement leaves the old film live

**Visitor**
- [ ] Only published films appear, in order
- [ ] Pause works and persists between chapters
- [ ] Nothing autoplays with reduced motion or data saver on
- [ ] A broken film shows its poster, and the page still works
- [ ] At most two films download at first load on desktop, one on a phone
- [ ] Tested on a real iPhone and a real Android phone
