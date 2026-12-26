# CLAUDE.md

@AGENTS.md

## Claude Code

- `AGENTS.md` is the shared source of truth. Put new project rules there, not here.
- Load the `video-management` skill before any work on video upload, playback, replacement, ordering, deletion or permissions.
- Plan before editing when a change touches auth, database policies or media storage. Show the plan and wait for approval.
- To try dashboard changes, run `npm run dev` and use demo mode at `localhost`. Delete `.demo/` to reset it.
- `next dev` may add its own block to `AGENTS.md`. Keep it, and keep everything around it.
- Never delete or overwrite the files in `docs/`, `supabase/` or `.claude/` when scaffolding or restructuring.
