begin;
create table public.karata_players (
  uid uuid primary key references auth.users(id) on delete cascade,
  name text not null check (name ~ '^[a-zA-Z0-9_]{3,18}$'),
  best bigint not null default 0 check (best >= 0),
  version integer not null default 0,
  revision bigint not null default 0,
  backup jsonb,
  game jsonb
);
create unique index karata_handle on public.karata_players(lower(name));
create index karata_top on public.karata_players(best desc, name) where best > 0;
alter table public.karata_players enable row level security;
revoke all on public.karata_players from public,anon,authenticated;
grant select,insert,update on public.karata_players to service_role;
commit;
