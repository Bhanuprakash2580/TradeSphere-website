-- Import/export website: tables, owner check, and row-level security.
-- Model: anyone may read what is published. Only a user listed in
-- private.owners may read drafts or change anything. Inquiries are written
-- by the server (secret key) after validation, never directly by a browser.

create schema if not exists private;
revoke all on schema private from public;

-- ---------------------------------------------------------------- owner check
create table private.owners (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table private.owners enable row level security; -- no policies: nobody reads it directly

create function private.is_owner() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from private.owners o where o.user_id = (select auth.uid()));
$$;
revoke all on function private.is_owner() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_owner() to authenticated;

-- The private schema is not reachable through the API, so the server asks this instead.
create function public.am_i_owner() returns boolean
language sql stable security invoker set search_path = ''
as $$ select private.is_owner(); $$;
revoke all on function public.am_i_owner() from public, anon;
grant execute on function public.am_i_owner() to authenticated;

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = ''
as $$ begin new.updated_at := now(); return new; end; $$;

create type public.publish_status as enum ('draft', 'published');

-- --------------------------------------------------------------------- videos
-- An asset is one uploaded file. A video is the slot visitors see. Replacing a
-- film means pointing the video at a new, verified asset in a single update, so
-- the live site never references a half-finished upload.
create table public.video_assets (
  id           uuid primary key default gen_random_uuid(),
  public_id    text not null unique,            -- chosen by the server, never the browser
  status       text not null default 'uploading'
               check (status in ('uploading', 'ready', 'failed')),
  format       text,
  bytes        bigint  check (bytes > 0),
  duration_s   numeric check (duration_s > 0),
  width        integer check (width > 0),
  height       integer check (height > 0),
  created_at   timestamptz not null default now(),
  check (status <> 'ready' or (format is not null and bytes is not null and duration_s is not null))
);

create table public.videos (
  id             uuid primary key default gen_random_uuid(),
  title          text not null check (char_length(title) between 1 and 80),
  description    text not null default '' check (char_length(description) <= 240),
  alt_text       text not null default '' check (char_length(alt_text) <= 240),
  asset_id       uuid references public.video_assets (id) on delete restrict,
  poster_public_id text,                        -- null means: use a frame from the film
  cta_label      text not null default '' check (char_length(cta_label) <= 40),
  cta_href       text not null default '' check (cta_href = '' or cta_href ~ '^/([^/\\]|$)'),
  display_order  integer not null,
  status         public.publish_status not null default 'draft',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint videos_display_order_key unique (display_order) deferrable initially immediate,
  constraint published_needs_asset check (status = 'draft' or asset_id is not null),
  constraint cta_is_complete       check ((cta_label = '') = (cta_href = '')),
  constraint published_needs_alt   check (status = 'draft' or alt_text <> '')
);
create index videos_asset_id_idx on public.videos (asset_id);
create trigger videos_touch before update on public.videos
  for each row execute function private.touch_updated_at();

-- A video may only point at an asset the server has verified.
create function private.require_ready_asset() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if new.asset_id is not null and not exists (
    select 1 from public.video_assets a where a.id = new.asset_id and a.status = 'ready'
  ) then
    raise exception 'asset % is not ready', new.asset_id using errcode = 'check_violation';
  end if;
  return new;
end; $$;
create trigger videos_ready_asset before insert or update of asset_id on public.videos
  for each row execute function private.require_ready_asset();

-- Reorder every video in one transaction. The caller must send the full list, so
-- a stale dashboard tab cannot silently scramble the order.
create function public.reorder_videos(ordered_ids uuid[]) returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  if not (select private.is_owner()) then
    raise exception 'not allowed' using errcode = 'insufficient_privilege';
  end if;
  if (select count(distinct i) from unnest(ordered_ids) i) <> coalesce(cardinality(ordered_ids), 0)
     or (select array_agg(id order by id) from public.videos)
        is distinct from (select array_agg(i order by i) from unnest(ordered_ids) i) then
    raise exception 'video list is out of date' using errcode = 'serialization_failure';
  end if;
  set constraints public.videos_display_order_key deferred;
  update public.videos v set display_order = t.pos::integer
    from unnest(ordered_ids) with ordinality as t (id, pos) where v.id = t.id;
end; $$;
revoke all on function public.reorder_videos(uuid[]) from public, anon;
grant execute on function public.reorder_videos(uuid[]) to authenticated;

-- ------------------------------------------------------------------- products
create table public.categories (
  id            uuid primary key default gen_random_uuid(),
  name          text not null unique check (char_length(name) between 1 and 60),
  display_order integer not null default 0
);

create table public.products (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name            text not null check (char_length(name) between 1 and 120),
  category_id     uuid references public.categories (id) on delete restrict,
  summary         text not null default '',
  origin_country  text,                          -- leave null until the owner confirms it
  hs_code         text check (hs_code ~ '^[0-9]{6,10}$'),
  min_order       text,
  packaging       text,
  specifications  jsonb not null default '[]' check (jsonb_typeof(specifications) = 'array'),
  image_public_id text,
  image_alt       text not null default '',
  display_order   integer not null default 0,
  status          public.publish_status not null default 'draft',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index products_category_id_idx on public.products (category_id);
create trigger products_touch before update on public.products
  for each row execute function private.touch_updated_at();

-- -------------------------------------------------------------------- gallery
create table public.gallery_items (
  id            uuid primary key default gen_random_uuid(),
  kind          text not null check (kind in ('photo', 'film')),
  public_id     text not null,
  caption       text not null default '' check (char_length(caption) <= 160),
  alt_text      text not null check (char_length(alt_text) between 1 and 240),
  category      text not null default '' check (char_length(category) <= 60),
  display_order integer not null default 0,
  status        public.publish_status not null default 'draft',
  created_at    timestamptz not null default now()
);

-- --------------------------------------------------------------- site content
-- Company facts and page copy. Each key has a draft row and a published row, so
-- the owner can preview an edit before visitors see it.
create table public.site_content (
  key        text not null,
  value      jsonb not null,
  status     public.publish_status not null default 'draft',
  updated_at timestamptz not null default now(),
  primary key (key, status)
);
create trigger site_content_touch before update on public.site_content
  for each row execute function private.touch_updated_at();

-- ------------------------------------------------------------------ inquiries
create table public.inquiries (
  id              uuid primary key default gen_random_uuid(),
  reference       bigint generated always as identity (start with 1001) unique,
  submission_id   uuid not null unique,          -- from the form; makes a double-click harmless
  kind            text not null check (kind in ('buy', 'sell', 'service', 'other')),
  name            text not null check (char_length(name) between 1 and 120),
  company         text check (char_length(company) <= 160),
  email           text not null check (char_length(email) <= 254 and email like '%_@_%'),
  phone           text check (char_length(phone) <= 40),
  country         text check (char_length(country) <= 80),
  product_id      uuid references public.products (id) on delete set null,
  product_text    text check (char_length(product_text) <= 200),
  quantity        text check (char_length(quantity) <= 80),
  destination     text check (char_length(destination) <= 160),
  incoterm        text check (incoterm in
                    ('EXW','FCA','CPT','CIP','DAP','DPU','DDP','FAS','FOB','CFR','CIF')),
  message         text not null default '' check (char_length(message) <= 4000),
  consent_at      timestamptz not null,
  ip_hash         text,                          -- salted hash, used only to limit spam
  status          text not null default 'new' check (status in ('new', 'replied', 'closed', 'spam')),
  notified_at     timestamptz,                   -- null means the owner email has not gone out
  created_at      timestamptz not null default now()
);
create index inquiries_inbox_idx on public.inquiries (status, created_at desc);
create index inquiries_ip_hash_idx on public.inquiries (ip_hash, created_at desc);
create index inquiries_product_id_idx on public.inquiries (product_id);

-- --------------------------------------------------------- grants and policies
-- Start from nothing, then grant only what each role needs.
revoke all on public.video_assets, public.videos, public.categories, public.products,
              public.gallery_items, public.site_content, public.inquiries from anon, authenticated;

grant select on public.video_assets, public.videos, public.categories, public.products,
                public.gallery_items, public.site_content to anon;
grant select, insert, update, delete
  on public.video_assets, public.videos, public.categories, public.products,
     public.gallery_items, public.site_content to authenticated;
grant select, delete on public.inquiries to authenticated;
grant update (status) on public.inquiries to authenticated;
grant select, insert, update, delete on public.inquiries to service_role;

alter table public.video_assets enable row level security;
alter table public.videos       enable row level security;
alter table public.products     enable row level security;
alter table public.categories   enable row level security;
alter table public.gallery_items enable row level security;
alter table public.site_content enable row level security;
alter table public.inquiries    enable row level security;

create policy "read published" on public.videos
  for select to anon, authenticated using (status = 'published');
create policy "read published" on public.products
  for select to anon, authenticated using (status = 'published');
create policy "read all" on public.categories
  for select to anon, authenticated using (true);
create policy "read published" on public.gallery_items
  for select to anon, authenticated using (status = 'published');
create policy "read published" on public.site_content
  for select to anon, authenticated using (status = 'published');
create policy "read assets of published videos" on public.video_assets
  for select to anon, authenticated using (
    exists (select 1 from public.videos v where v.asset_id = video_assets.id and v.status = 'published')
  );

create policy "owner manages" on public.videos
  for all to authenticated using ((select private.is_owner())) with check ((select private.is_owner()));
create policy "owner manages" on public.video_assets
  for all to authenticated using ((select private.is_owner())) with check ((select private.is_owner()));
create policy "owner manages" on public.products
  for all to authenticated using ((select private.is_owner())) with check ((select private.is_owner()));
create policy "owner manages" on public.categories
  for all to authenticated using ((select private.is_owner())) with check ((select private.is_owner()));
create policy "owner manages" on public.gallery_items
  for all to authenticated using ((select private.is_owner())) with check ((select private.is_owner()));
create policy "owner manages" on public.site_content
  for all to authenticated using ((select private.is_owner())) with check ((select private.is_owner()));
create policy "owner manages" on public.inquiries
  for all to authenticated using ((select private.is_owner())) with check ((select private.is_owner()));

-- After creating the owner's login (Authentication > Users), run once by hand:
--   insert into private.owners (user_id)
--   select id from auth.users where email = '<owner email>';
