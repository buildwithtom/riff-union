begin;
create schema studio;
revoke all on schema studio from public, anon, authenticated;

create table studio.roles (
  user_id uuid primary key references auth.users on delete cascade,
  role text not null check (role = 'admin')
);
create table studio.songs (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now());
create table studio.credits (id uuid primary key default gen_random_uuid(), name text not null unique);
create table studio.arrangements (
  id uuid primary key, song_id uuid not null references studio.songs,
  slug text not null unique check (length(slug)<=120 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  instrument text not null default 'guitar' check (instrument='guitar'),
  owner_id uuid references auth.users on delete set null,
  generation integer not null default 0, head integer not null default 0,
  published integer, archived boolean not null default false,
  created_at timestamptz not null default now(), modified_at timestamptz not null default now()
);
create table studio.versions (
  arrangement_id uuid references studio.arrangements, revision integer not null,
  artist_id uuid references studio.credits, composer_id uuid references studio.credits,
  sheet jsonb not null, rights jsonb not null, author_id uuid references auth.users on delete set null,
  created_at timestamptz not null default now(), primary key(arrangement_id,revision)
);
alter table studio.arrangements add foreign key (id,published) references studio.versions(arrangement_id,revision);
create table studio.events (
  id bigint generated always as identity primary key, arrangement_id uuid references studio.arrangements,
  action text not null, revision integer not null, actor_id uuid references auth.users on delete set null,
  created_at timestamptz not null default now()
);
create index on studio.arrangements(song_id);
create index on studio.events(arrangement_id,id desc);
alter table studio.roles enable row level security;
alter table studio.songs enable row level security;
alter table studio.credits enable row level security;
alter table studio.arrangements enable row level security;
alter table studio.versions enable row level security;
alter table studio.events enable row level security;

create function public.studio_is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from studio.roles where user_id=(select auth.uid()) and role='admin')
$$;
create function studio.guard() returns void language plpgsql stable set search_path='' as $$
begin
 if not public.studio_is_admin() then raise insufficient_privilege using message='Administrator access required.'; end if;
end $$;

create function studio.credit(n text) returns uuid language plpgsql set search_path='' as $$
declare result uuid;
begin
 if coalesce(trim(n),'')='' then return null; end if;
 insert into studio.credits(name) values(trim(n)) on conflict(name) do nothing;
 select id into strict result from studio.credits where name=trim(n);
 return result;
end $$;

create function studio.check_sheet(d jsonb, r jsonb, publishing boolean) returns void language plpgsql set search_path='' as $$
declare s jsonb; line jsonb; seg jsonb; k text; has_music boolean:=false;
begin
 if jsonb_typeof(d) is distinct from 'object' or jsonb_typeof(r) is distinct from 'object'
 or octet_length(d::text)>250000 or octet_length(r::text)>8000 then raise exception 'Invalid or oversized arrangement.'; end if;
 foreach k in array array['title','artist','composer','transliteration','description','key','language','meter','difficulty'] loop
  if jsonb_typeof(d->k) is distinct from 'string' then raise exception 'Expected text for %.',k; end if;
 end loop;
 if length(d->>'title')>240 or length(d->>'artist')>240 or length(d->>'composer')>240
 or d->>'key' !~ '^[A-G][#b]?$' or d->>'language' not in ('English','Malayalam')
 or d->>'difficulty' not in ('Beginner','Intermediate','Advanced') or d->>'meter' !~ '^(2/4|3/4|4/4|6/8|12/8)$'
 or jsonb_typeof(d->'bpm') is distinct from 'number' or (d->>'bpm')::integer not between 20 and 400
 or jsonb_typeof(d->'capo') is distinct from 'number' or (d->>'capo')::integer not between 0 and 12
 or jsonb_typeof(d->'aliases') is distinct from 'array' or jsonb_typeof(d->'sections') is distinct from 'array'
 then raise exception 'Check song metadata, tempo and capo.'; end if;
 if exists(select from jsonb_array_elements(d->'aliases') a where jsonb_typeof(a)<>'string' or length(a::text)>240)
 then raise exception 'Invalid search alias.'; end if;
 foreach k in array array['status','source','holder','reference','attribution','expiry','territory'] loop
  if jsonb_typeof(r->k) is distinct from 'string' then raise exception 'Expected rights field %.',k; end if;
 end loop;
 if r->>'status' not in ('Unreviewed','Original','Licensed','Public domain') then raise exception 'Invalid rights status.'; end if;
 if r->>'expiry'<>'' then perform (r->>'expiry')::date; end if;
 for s in select value from jsonb_array_elements(d->'sections') loop
  if jsonb_typeof(s->'title') is distinct from 'string' or jsonb_typeof(s->'lines') is distinct from 'array'
   or s-array['title','lines'] <> '{}'::jsonb then raise exception 'Invalid section.'; end if;
  for line in select value from jsonb_array_elements(s->'lines') loop
   for seg in select value from jsonb_array_elements(line) loop
    if jsonb_typeof(seg->'chord') is distinct from 'string' or jsonb_typeof(seg->'lyric') is distinct from 'string'
    or seg-array['chord','lyric'] <> '{}'::jsonb or seg->>'chord' !~ '^([A-G][#b]?(m|maj7|m7|sus4|add9)?)?$'
    or seg->>'lyric' ~ E'[\r\n]' then raise exception 'Invalid chord or lyric segment.'; end if;
    has_music:=has_music or trim(seg->>'lyric')<>'' or seg->>'chord'<>'';
   end loop;
  end loop;
 end loop;
 if publishing and (not has_music or trim(d->>'title')='' or trim(d->>'artist')='' or r->>'status'='Unreviewed'
 or trim(r->>'source')='' or trim(r->>'holder')='' or trim(r->>'reference')='' or r->>'territory'<>'Worldwide'
 or nullif(r->>'expiry','')::date < current_date) then raise exception 'Publication requires music, title, artist and current documented worldwide rights.'; end if;
end $$;

create function studio.record_version(a uuid,n integer,d jsonb,r jsonb) returns void language plpgsql set search_path='' as $$
begin
 perform studio.check_sheet(d,r,false);
 insert into studio.versions(arrangement_id,revision,artist_id,composer_id,sheet,rights,author_id)
 values(a,n,studio.credit(d->>'artist'),studio.credit(d->>'composer'),
 jsonb_build_object('title',d->'title','transliteration',d->'transliteration','language',d->'language','aliases',d->'aliases',
 'key',d->'key','capo',d->'capo','bpm',d->'bpm','meter',d->'meter','difficulty',d->'difficulty',
 'description',d->'description','sections',d->'sections'),r,auth.uid());
end $$;

create view studio.documents as
 select v.*, v.sheet || jsonb_build_object('artist',coalesce(ar.name,''),'composer',coalesce(co.name,''),'slug',a.slug) as document
 from studio.versions v join studio.arrangements a on a.id=v.arrangement_id
 left join studio.credits ar on ar.id=v.artist_id left join studio.credits co on co.id=v.composer_id;

-- Owner-executed, read-only projection. Bounds the visible revisions and fields.
create view public.published_arrangements with (security_barrier=true) as
 select a.slug,a.id,a.song_id,d.document || jsonb_build_object('attribution',d.rights->>'attribution') as sheet,
 d.document-array['sections','description'] as summary,
 lower(normalize(concat_ws(' ',d.document->>'title',d.document->>'artist',d.document->>'composer',d.document->>'transliteration',
 array_to_string(array(select jsonb_array_elements_text(d.document->'aliases')),' ')),NFKC)) as keywords
 from studio.arrangements a join studio.documents d on d.arrangement_id=a.id and d.revision=a.published
 where not a.archived and (d.rights->>'expiry'='' or nullif(d.rights->>'expiry','')::date>=current_date);
revoke all on public.published_arrangements from public, anon, authenticated;
grant select on public.published_arrangements to anon, authenticated;

create function public.catalogue_search(q text default '', lang text default '', page_num integer default 0)
returns setof jsonb language sql stable security invoker set search_path='' as $$
 select summary from public.published_arrangements p
 where (lang='' or summary->>'language'=lang)
 and not exists(select from regexp_split_to_table(lower(normalize(trim(left(q,240)),NFKC)),'\s+') term where strpos(p.keywords,term)=0)
 order by summary->>'title',slug limit 25 offset greatest(0,least(page_num,100000))*24
$$;

create function public.studio_list(q text default '', state text default '', lang text default '', credit text default '', page_num integer default 0) returns setof jsonb language plpgsql stable security definer set search_path='' as $$
begin perform studio.guard();
 return query select jsonb_build_object('id',a.id,'songId',a.song_id,'slug',a.slug,'generation',a.generation,'head',a.head,'published',a.published,'archived',a.archived,
 'title',d.document->>'title','artist',d.document->>'artist','language',d.document->>'language','modified',a.modified_at)
 from studio.arrangements a join studio.documents d on d.arrangement_id=a.id and d.revision=a.head where (lang='' or d.document->>'language'=lang)
 and (credit='' or strpos(lower(d.document->>'artist'),lower(left(credit,240)))>0)
 and (state='' or state=case when a.archived then 'Archived' when a.published is null then 'Draft' when a.published=a.head then 'Published' else 'Unpublished changes' end)
 and strpos(lower(normalize(concat_ws(' ',d.document->>'title',d.document->>'artist',a.slug,d.document->>'transliteration'),NFKC)),lower(normalize(trim(left(q,240)),NFKC)))>0
 order by a.modified_at desc,a.id limit 25 offset greatest(0,least(page_num,100000))*24;
end $$;
create function public.studio_read(target uuid, version_num integer default null) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin perform studio.guard();
 select jsonb_build_object('sheet',d.document,'rights',d.rights,'generation',a.generation,'head',a.head,'published',a.published,'archived',a.archived,'id',a.id)
 into strict result from studio.arrangements a join studio.documents d on d.arrangement_id=a.id and d.revision=coalesce(version_num,a.head) where a.id=target;
 return result;
end $$;

create function public.studio_save(target uuid, expected integer, slug_value text, sheet jsonb, rights_data jsonb, duplicate_of uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a studio.arrangements; song uuid;
begin
 perform studio.guard();
 if expected=0 then
  if duplicate_of is null then insert into studio.songs default values returning id into song;
  else select song_id into strict song from studio.arrangements where id=duplicate_of; end if;
  insert into studio.arrangements(id,song_id,slug,owner_id) values(target,song,slug_value,auth.uid());
 end if;
 select * into strict a from studio.arrangements where id=target for update;
 if expected is distinct from a.generation or a.archived then raise exception 'Draft changed or archived. Reload before saving.'; end if;
 perform studio.record_version(target,a.head+1,sheet,rights_data);
 update studio.arrangements set head=head+1,generation=generation+1,modified_at=now() where id=target;
 return public.studio_read(target);
end $$;
create function public.studio_transition(target uuid,expected integer,operation text) returns jsonb language plpgsql security definer set search_path='' as $$
declare a studio.arrangements; d studio.documents;
begin
 perform studio.guard(); select * into strict a from studio.arrangements where id=target for update;
 if expected is distinct from a.generation then raise exception 'Arrangement changed. Reload before continuing.'; end if;
 if operation='publish' and not a.archived then
  select * into strict d from studio.documents where arrangement_id=a.id and revision=a.head;
  perform studio.check_sheet(d.document,d.rights,true); a.published:=a.head;
 elsif operation='unpublish' and a.published is not null then a.published:=null;
 elsif operation='archive' and not a.archived then a.archived:=true; a.published:=null;
 elsif operation='restore' and a.archived then a.archived:=false;
 else raise exception 'Invalid publication transition.'; end if;
 update studio.arrangements set published=a.published,archived=a.archived,generation=generation+1,modified_at=now() where id=target;
 insert into studio.events(arrangement_id,action,revision,actor_id) values(target,operation,a.head,auth.uid());
 return public.studio_read(target);
end $$;
revoke all on all functions in schema studio from public,anon,authenticated;
revoke all on function public.studio_is_admin(),public.studio_list(text,text,text,text,integer),public.studio_read(uuid,integer),public.studio_save(uuid,integer,text,jsonb,jsonb,uuid),public.studio_transition(uuid,integer,text) from public,anon,authenticated;
grant execute on function public.studio_is_admin(),public.studio_list(text,text,text,text,integer),public.studio_read(uuid,integer),public.studio_save(uuid,integer,text,jsonb,jsonb,uuid),public.studio_transition(uuid,integer,text) to authenticated;
commit;
