begin;
create table public.admin_members (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
alter table public.admin_members enable row level security;
revoke all on public.admin_members from anon, authenticated;
grant select on public.admin_members to authenticated;
create policy member_self_read on public.admin_members for select to authenticated using(user_id=(select auth.uid()));

create table public.site_entries (
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('news','event','presentation')),
 title text not null check(length(trim(title)) between 1 and 160),
 body text not null check(length(trim(body)) between 1 and 10000),
 event_date date,
 venue text not null default '' check(length(venue)<=180),
 school text not null default '' check(length(school)<=250),
 media_path text not null default '' check(length(media_path)<=500 and (media_path='' or (media_path ~ '^/(media|site-cinematografico/media)/[a-zA-Z0-9/_.-]+\.(mp4|jpg|jpeg|png|webp)$' and position('..' in media_path)=0))),
 poster_path text not null default '' check(length(poster_path)<=500 and (poster_path='' or (poster_path ~ '^/(media|site-cinematografico/media)/[a-zA-Z0-9/_.-]+\.(jpg|jpeg|png|webp)$' and position('..' in poster_path)=0))),
 status text not null default 'draft' check(status in ('draft','published','archived')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.site_entries enable row level security;
revoke all on public.site_entries from anon, authenticated;
grant select on public.site_entries to anon,authenticated;
grant insert,update on public.site_entries to authenticated;
create policy public_published on public.site_entries for select to anon,authenticated using(status='published');
create policy admin_read on public.site_entries for select to authenticated using(exists(select 1 from public.admin_members where user_id=(select auth.uid())));
create policy admin_insert on public.site_entries for insert to authenticated with check(exists(select 1 from public.admin_members where user_id=(select auth.uid())));
create policy admin_update on public.site_entries for update to authenticated using(exists(select 1 from public.admin_members where user_id=(select auth.uid()))) with check(exists(select 1 from public.admin_members where user_id=(select auth.uid())));
create function public.set_entry_updated_at() returns trigger language plpgsql set search_path='' as $$begin new.updated_at=now();new.created_at=old.created_at;new.id=old.id;return new;end;$$;
revoke all on function public.set_entry_updated_at() from public;
create trigger entry_updated before update on public.site_entries for each row execute function public.set_entry_updated_at();
create index site_entries_published on public.site_entries(event_date desc,created_at desc) where status='published';
commit;
