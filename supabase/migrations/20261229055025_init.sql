-- SnapMap schema, rebuilt from how the app code uses Supabase.
-- For a NEW, empty project. Skip it if you restore the old project or its backup.

create table public.snappies (
  id          text primary key,             -- the app sends Date.now() as a string
  user_id     uuid not null references auth.users (id) on delete cascade,
  title       text not null,
  description text not null,
  date        text not null,                -- text: the app splits it on a space
  location    text not null,
  longitude   double precision,
  latitude    double precision,
  "mediaUrl"  text,                         -- quoted: the app uses this exact casing
  tag         text,
  favorite    boolean not null default false
);

create index snappies_user_id_date_idx on public.snappies (user_id, date desc);

-- Row Level Security: each user can only reach their own rows.
alter table public.snappies enable row level security;
grant select, insert, update, delete on public.snappies to authenticated;

create policy "Users manage their own snappies"
  on public.snappies for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Bucket for photos and videos. Public, because the app calls getPublicUrl():
-- anyone who has a file's link can open it.
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

-- Files are stored as <user id>/<timestamp>.<ext>, so the first folder is the owner.
create policy "Users manage their own media"
  on storage.objects for all to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);
