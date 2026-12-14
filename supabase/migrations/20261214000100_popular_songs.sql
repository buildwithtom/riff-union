begin;

-- A short-lived receipt prevents refreshes and concurrent tabs from adding points.
create table studio.read_receipts (
  work uuid references studio.songs,
  visitor bytea,
  opened timestamptz not null,
  rewarded boolean not null default false,
  primary key (work,visitor)
);
create index on studio.read_receipts(opened);
create table studio.song_points (
  arrangement uuid references studio.arrangements,
  hour_start timestamptz not null,
  points bigint not null,
  primary key (arrangement,hour_start)
);
create index on studio.song_points(hour_start) where hour_start > '-infinity';
alter table studio.read_receipts enable row level security;
alter table studio.song_points enable row level security;
revoke all on studio.read_receipts,studio.song_points from public,anon,authenticated;

create function public.record_song_read(song_slug text, browser_id uuid, reading boolean)
returns void language plpgsql security definer set search_path='' as $$
declare
  work_id uuid;
  arrangement_id uuid;
  fingerprint bytea;
  instant timestamptz := statement_timestamp();
  bucket timestamptz := date_trunc('hour',instant,'UTC');
begin
  if browser_id is null or reading is null or length(song_slug)>120 then return; end if;
  select song_id,id into work_id,arrangement_id from public.published_arrangements where slug=song_slug;
  if not found then return; end if;

  fingerprint := sha256(convert_to(work_id::text || coalesce('account:'||auth.uid()::text,'browser:'||browser_id::text),'UTF8'));
  if reading then
    update studio.read_receipts set rewarded=true
    where work=work_id and visitor=fingerprint and not rewarded
      and opened between instant-interval '24 hours' and instant-interval '30 seconds';
  else
    insert into studio.read_receipts as receipt(work,visitor,opened)
    values(work_id,fingerprint,instant)
    on conflict(work,visitor) do update set opened=excluded.opened,rewarded=false
    where receipt.opened<=instant-interval '24 hours';
  end if;
  if not found then return; end if;
  insert into studio.song_points as totals values(arrangement_id,bucket,case when reading then 2 else 1 end)
  on conflict(arrangement,hour_start) do update set points=totals.points+excluded.points;

  -- Bound maintenance work per accepted event. Keep historical totals without identifiers.
  delete from studio.read_receipts where ctid in
    (select ctid from studio.read_receipts where opened<instant-interval '24 hours' order by opened limit 32 for update skip locked);
  with old as (
    delete from studio.song_points where ctid in
      (select ctid from studio.song_points where hour_start>'-infinity' and hour_start<bucket-interval '14 days'
       order by hour_start limit 64 for update skip locked)
    returning arrangement,points
  )
  insert into studio.song_points as lifetime
    select arrangement,'-infinity',sum(points) from old group by arrangement order by arrangement
    on conflict(arrangement,hour_start) do update set points=lifetime.points+excluded.points;
end $$;

create function public.popular_songs(period text default 'week', lang text default '')
returns setof jsonb language sql stable security definer set search_path='' as $$
  with windows as (
    select date_trunc('hour',statement_timestamp(),'UTC') + interval '1 hour' as stop,
      case period when 'today' then interval '24 hours' when 'week' then interval '168 hours'
        when 'all' then interval '24 hours' end as span
  ), scores as (
    select arrangement,
      sum(points) filter(where period='all' or hour_start>=stop-span) as current_points,
      sum(points) filter(where hour_start<stop-span) as previous_points
    from studio.song_points cross join windows
    where span is not null and (period='all' or hour_start>=stop-span-span)
    group by arrangement
  ), works as (
    select song_id, sum(current_points) as score,sum(previous_points) as previous,
      (array_agg(slug order by current_points desc nulls last,slug))[1] as selected
    from scores join public.published_arrangements on id=arrangement
    where lang='' or summary->>'language'=lang
    group by song_id
  ), ranked as (
    select *,row_number() over(order by score desc nulls last,song_id) as position,
      row_number() over(order by previous desc nulls last,song_id) as prior
    from works
  )
  select jsonb_build_object('slug',selected,'title',summary->>'title','artist',summary->>'artist',
    'language',summary->>'language','key',summary->>'key',
    'movement',case when previous is not null then prior-position end)
  from ranked join public.published_arrangements on slug=selected
  where score>0 order by position limit 10
$$;
revoke all on function public.record_song_read(text,uuid,boolean),public.popular_songs(text,text) from public;
grant execute on function public.record_song_read(text,uuid,boolean),public.popular_songs(text,text) to anon,authenticated;
commit;
