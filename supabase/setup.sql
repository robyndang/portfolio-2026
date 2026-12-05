-- Portfolio likes + comments — run once in Supabase: SQL Editor → New query → paste this → Run.
--
-- Visitors don't sign in. Each browser makes a random private "token" (kept in localStorage) and sends it with
-- what it posts. The token is never readable by other visitors, so only the browser that wrote a comment (or gave
-- a like) can remove it — through the functions at the bottom. You can delete anything in the dashboard
-- (Table Editor), which bypasses these rules.

-- ---------------------------------------------------------------- Tables
create table if not exists public.comments (
  id          text primary key,                       -- made by the site, e.g. "card-7:0-m1abc"
  thread      text not null,                          -- which card / slide: "card-1", "card-7:2"…
  parent_id   text references public.comments (id) on delete cascade,  -- a reply's top-level comment
  name        text not null default '',
  body        text not null,
  avatar      jsonb not null default '{}'::jsonb,     -- {"dp": "teal"} or {"img": "data:image/…"}
  token       text not null,                          -- the author's private browser token (never readable)
  created_at  timestamptz not null default now(),
  constraint comments_body_len   check (char_length(body) between 1 and 1000),
  constraint comments_name_len   check (char_length(name) <= 40),
  constraint comments_avatar_len check (pg_column_size(avatar) <= 200000),
  constraint comments_token_len  check (char_length(token) between 16 and 100)
);
create index if not exists comments_thread_idx on public.comments (thread, created_at);

create table if not exists public.comment_likes (
  comment_id  text not null references public.comments (id) on delete cascade,
  token       text not null,
  created_at  timestamptz not null default now(),
  primary key (comment_id, token)
);

create table if not exists public.card_likes (
  card        text not null,                          -- "card-1" … "card-8"
  token       text not null,
  dp          text not null default '',               -- the profile picture shown in the card's likes row
  created_at  timestamptz not null default now(),
  primary key (card, token),
  constraint card_likes_dp_len check (char_length(dp) <= 40)
);

-- ---------------------------------------------------------------- Who can do what (row level security)
alter table public.comments      enable row level security;
alter table public.comment_likes enable row level security;
alter table public.card_likes    enable row level security;

-- Everyone can read and add; nobody can edit or delete directly (removals go through the functions below)
drop policy if exists "read comments" on public.comments;
drop policy if exists "add comments"  on public.comments;
create policy "read comments" on public.comments for select to anon using (true);
create policy "add comments"  on public.comments for insert to anon with check (true);

drop policy if exists "read comment likes" on public.comment_likes;
drop policy if exists "add comment likes"  on public.comment_likes;
create policy "read comment likes" on public.comment_likes for select to anon using (true);
create policy "add comment likes"  on public.comment_likes for insert to anon with check (true);

drop policy if exists "read card likes" on public.card_likes;
drop policy if exists "add card likes"  on public.card_likes;
create policy "read card likes" on public.card_likes for select to anon using (true);
create policy "add card likes"  on public.card_likes for insert to anon with check (true);

-- Tokens stay private: visitors can read every column except token
revoke select on public.comments, public.comment_likes, public.card_likes from anon;
grant select (id, thread, parent_id, name, body, avatar, created_at) on public.comments to anon;
grant select (comment_id, created_at) on public.comment_likes to anon;
grant select (card, dp, created_at) on public.card_likes to anon;
grant insert on public.comments, public.comment_likes, public.card_likes to anon;

-- ---------------------------------------------------------------- Spam brake: at most 5 comments a minute per browser
create or replace function public.comments_rate_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.comments
      where token = new.token and created_at > now() - interval '1 minute') >= 5 then
    raise exception 'Too many comments — please wait a minute';
  end if;
  new.created_at := now();   -- the server's clock, not the visitor's
  return new;
end $$;
drop trigger if exists comments_rate_limit on public.comments;
create trigger comments_rate_limit before insert on public.comments
  for each row execute function public.comments_rate_limit();

-- ---------------------------------------------------------------- Removing your own comment or like
create or replace function public.delete_my_comment(comment_id text, my_token text) returns boolean
language sql security definer set search_path = public as $$
  with gone as (delete from public.comments where id = comment_id and token = my_token returning 1)
  select exists (select 1 from gone);
$$;
create or replace function public.unlike_comment(liked_id text, my_token text) returns boolean
language sql security definer set search_path = public as $$
  with gone as (delete from public.comment_likes where comment_id = liked_id and token = my_token returning 1)
  select exists (select 1 from gone);
$$;
create or replace function public.unlike_card(card_id text, my_token text) returns boolean
language sql security definer set search_path = public as $$
  with gone as (delete from public.card_likes where card = card_id and token = my_token returning 1)
  select exists (select 1 from gone);
$$;
-- Which comments / cards this browser has liked (so its acorns show as filled)
create or replace function public.my_likes(my_token text) returns table (kind text, ref text)
language sql security definer set search_path = public as $$
  select 'comment', comment_id from public.comment_likes where token = my_token
  union all
  select 'card', card from public.card_likes where token = my_token;
$$;
-- Which comments this browser wrote (so it can show their delete buttons)
create or replace function public.my_comments(my_token text) returns setof text
language sql security definer set search_path = public as $$
  select id from public.comments where token = my_token;
$$;
grant execute on function public.delete_my_comment(text, text), public.unlike_comment(text, text),
  public.unlike_card(text, text), public.my_likes(text), public.my_comments(text) to anon;
