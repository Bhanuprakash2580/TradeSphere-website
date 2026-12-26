// Runs the real migration in an in-memory Postgres and checks who can do what.
//   npm i -D @electric-sql/pglite
//   node --test supabase/tests/permissions.test.mjs
// It imitates Supabase's roles and auth.uid(). Repeat the API checks in
// docs/ARCHITECTURE.md against the real project before launch.
import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'

const OWNER = '00000000-0000-4000-8000-000000000001'
const STRANGER = '00000000-0000-4000-8000-000000000002'
const db = new PGlite()

// Run statements as a role; always roll back so tests stay independent.
async function as(role, uid, fn) {
  await db.exec(`begin; select set_config('test.uid', '${uid ?? ''}', true); set local role ${role};`)
  try { return await fn(async (sql, p) => (await db.query(sql, p))) }
  finally { await db.exec('rollback') }
}
const anon = (fn) => as('anon', null, fn)
const stranger = (fn) => as('authenticated', STRANGER, fn)
const owner = (fn) => as('authenticated', OWNER, fn)
const denied = (p) => assert.rejects(p, { code: '42501' })

before(async () => {
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated, service_role;
    -- Supabase projects may grant everything by default; the migration must undo that.
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant all on functions to anon, authenticated;
    insert into auth.users values ('${OWNER}', 'owner@example.com'), ('${STRANGER}', 'x@example.com');`)
  await db.exec(await readFile(new URL('../migrations/0001_init.sql', import.meta.url), 'utf8'))
  await db.exec(`
    insert into private.owners (user_id) values ('${OWNER}');
    insert into public.video_assets (id, public_id, status, format, bytes, duration_s) values
      ('a0000000-0000-4000-8000-000000000001', 'live',  'ready', 'mp4', 1000, 10),
      ('a0000000-0000-4000-8000-000000000002', 'draft', 'ready', 'mp4', 1000, 10),
      ('a0000000-0000-4000-8000-000000000003', 'busy',  'uploading', null, null, null);
    insert into public.videos (id, title, alt_text, asset_id, display_order, status) values
      ('b0000000-0000-4000-8000-000000000001', 'Live',  'Alt', 'a0000000-0000-4000-8000-000000000001', 1, 'published'),
      ('b0000000-0000-4000-8000-000000000002', 'Draft', '',    'a0000000-0000-4000-8000-000000000002', 2, 'draft');
    insert into public.categories (name) values ('Spices');
    insert into public.products (slug, name, category_id, status) select v.s, v.s, c.id, v.p::public.publish_status
      from public.categories c, (values ('live', 'published'), ('draft', 'draft')) v (s, p);
    insert into public.gallery_items (kind, public_id, alt_text, status) values
      ('photo', 'a', 'A', 'published'), ('photo', 'b', 'B', 'draft');
    insert into public.site_content (key, value, status) values ('contact', '{}', 'published'), ('about', '{}', 'draft');
    insert into public.inquiries (submission_id, kind, name, email, consent_at)
      values (gen_random_uuid(), 'buy', 'Buyer', 'b@example.com', now());`)
})

const V1 = 'b0000000-0000-4000-8000-000000000001', V2 = 'b0000000-0000-4000-8000-000000000002'
const count = async (q, t) => (await q(`select count(*)::int n from public.${t}`)).rows[0].n

for (const [who, run] of [['visitor', anon], ['signed-in non-owner', stranger]]) {
  test(`${who} sees only published content`, () => run(async (q) => {
    for (const t of ['videos', 'video_assets', 'products', 'gallery_items', 'site_content']) assert.equal(await count(q, t), 1, t)
  }))
}

test('only the owner is recognised as owner', async () => {
  const ask = (q) => q('select public.am_i_owner() as yes')
  await owner(async (q) => assert.equal((await ask(q)).rows[0].yes, true))
  await stranger(async (q) => assert.equal((await ask(q)).rows[0].yes, false))
  await anon((q) => denied(ask(q)))
})
test('visitor cannot read inquiries', () => anon((q) => denied(q('select * from public.inquiries'))))
test('non-owner sees no inquiries', () => stranger(async (q) => assert.equal(await count(q, 'inquiries'), 0)))

for (const sql of [
  `insert into public.videos (title, display_order) values ('x', 9)`,
  `update public.videos set title = 'x'`,
  `delete from public.videos`,
  `insert into public.video_assets (public_id) values ('x')`,
  `update public.products set name = 'x'`,
  `delete from public.site_content`,
  `insert into public.categories (name) values ('x')`,
  `update public.gallery_items set caption = 'x'`,
  `insert into public.inquiries (submission_id, kind, name, email, consent_at) values (gen_random_uuid(), 'buy', 'x', 'x@y.z', now())`,
  `select public.reorder_videos(array['${V2}', '${V1}']::uuid[])`,
  `select * from private.owners`,
]) {
  test(`visitor denied: ${sql.slice(0, 48)}`, () => anon((q) => denied(q(sql))))
}

test('non-owner writes change nothing', async () => {
  await stranger(async (q) => {
    for (const t of ['videos', 'video_assets', 'products', 'categories', 'gallery_items', 'site_content', 'inquiries']) {
      assert.equal((await q(`delete from public.${t}`)).affectedRows, 0, t)
    }
    assert.equal((await q(`update public.videos set title = 'x'`)).affectedRows, 0)
  })
  await stranger((q) => denied(q(`insert into public.videos (title, display_order) values ('x', 9)`)))
  await stranger((q) => denied(q(`select public.reorder_videos(array['${V2}', '${V1}']::uuid[])`)))
  await stranger((q) => denied(q(`insert into private.owners values ('${STRANGER}')`)))
})

test('owner sees drafts and inquiries', () => owner(async (q) => {
  assert.equal(await count(q, 'videos'), 2)
  assert.equal(await count(q, 'inquiries'), 1)
}))
test('owner can add, edit and delete a video', () => owner(async (q) => {
  await q(`insert into public.videos (title, display_order) values ('New', 3)`)
  assert.equal((await q(`update public.videos set title = 'Y' where id = $1`, [V1])).affectedRows, 1)
  assert.equal((await q(`delete from public.videos where id = $1`, [V1])).affectedRows, 1)
}))
test('owner can reorder', () => owner(async (q) => {
  await q(`select public.reorder_videos($1::uuid[])`, [[V2, V1]])
  const { rows } = await q('select id from public.videos order by display_order')
  assert.deepEqual(rows.map((r) => r.id), [V2, V1])
}))
test('stale or duplicated reorder list is refused', async () => {
  await owner((q) => assert.rejects(q(`select public.reorder_videos($1::uuid[])`, [[V1]]), { code: '40001' }))
  await owner((q) => assert.rejects(q(`select public.reorder_videos($1::uuid[])`, [[V1, V1, V2]]), { code: '40001' }))
})
test('owner can swap in a verified asset but not an unfinished one', async () => {
  const set = `update public.videos set asset_id = $1 where id = '${V1}'`
  await owner((q) => q(set, ['a0000000-0000-4000-8000-000000000002']))
  await owner((q) => assert.rejects(q(set, ['a0000000-0000-4000-8000-000000000003']), { code: '23514' }))
})
test('a file in use cannot be deleted', () => owner((q) =>
  assert.rejects(q(`delete from public.video_assets where public_id = 'live'`), (e) => ['23503', '23001'].includes(e.code))))
test('publishing needs a film and alt text', () => owner((q) =>
  assert.rejects(q(`update public.videos set status = 'published' where id = $1`, [V2]), { code: '23514' })))
test('a category in use cannot be deleted', () => owner((q) =>
  assert.rejects(q('delete from public.categories'), (e) => ['23503', '23001'].includes(e.code))))
test('film buttons may only link inside the site', async () => {
  const set = (h) => (q) => q(`update public.videos set cta_label = 'Go', cta_href = $1 where id = '${V1}'`, [h])
  await owner(set('/products'))
  for (const bad of ['//evil.example', '/\\\\evil.example', 'javascript:alert(1)', 'https://evil.example', '']) {
    await owner((q) => assert.rejects(set(bad)(q), { code: '23514' }, bad))
  }
})
test('content has a draft and a published copy', () => owner(async (q) => {
  await q(`insert into public.site_content (key, value, status) values ('contact', '{"a":1}', 'draft')`)
  assert.equal((await q(`select * from public.site_content where key = 'contact'`)).rows.length, 2)
}))
test('owner can triage an inquiry but not rewrite it', async () => {
  await owner((q) => q(`update public.inquiries set status = 'replied'`))
  await owner((q) => denied(q(`update public.inquiries set message = 'x'`)))
})
test('server key can store an inquiry; repeats are refused', () => as('service_role', null, async (q) => {
  const sql = `insert into public.inquiries (submission_id, kind, name, email, consent_at)
    values ('c0000000-0000-4000-8000-000000000001', 'buy', 'A', 'a@b.co', now())`
  await q(sql)
  await assert.rejects(q(sql), { code: '23505' })
}))
