-- LÀNG YÊN · Xứ Yên · Trượt cùng khách khác (29/11). Chạy SAU supabase_lich_chinh.sql (cần anyen_venues, anyen_active_session,
-- anyen_space_enter, anyen_p1_is_member). Chạy lại nhiều lần vẫn an toàn. Không đổi hàm hay quyền cũ nào, chỉ thêm.
--   1. Hai không gian chung mới (dùng lại cơ chế giữ chỗ anyen_space_enter và kênh anyen:sp:<id> của space-chat.js):
--        san_bang   · Sân trượt băng   · tối đa 9 người cùng trượt
--        dinh_tuyet · Đỉnh Tuyết Yên   · tối đa 6 khách (6 cabin cáp treo): cáp treo, đỉnh núi, đường trượt tuyết
--   2. Hàng chờ công bằng (ai đến trước vào trước): anyen_queue_enter gọi lại vài giây một lần; có chỗ thì giữ chỗ luôn,
--      chưa có thì trả về thứ tự chờ. Người chờ quá 20 giây không gọi lại (đóng trang, đi chỗ khác) tự rời hàng.
--   3. Người đang chờ được NGHE (không được gửi) kênh của sân để đứng ở cổng ngắm mọi người trượt.
--   4. Kênh chung cho cả Xứ Yên (anyen:room:xuyen): mọi người đang đi bộ trong Xứ Yên thấy nhau, kể cả khách chưa đăng nhập (phiên ẩn danh),
--      giống Sảnh chung của Rừng Yên. Chỉ thêm chính sách mới, không sửa chính sách cũ.

insert into public.anyen_venues(id,realm,kind,name,tier,capacity,schedulable,sort) values
  ('san_bang','rung_yen','culture','Sân trượt băng · Xứ Yên','community',9,false,30),
  ('dinh_tuyet','rung_yen','culture','Đỉnh Tuyết Yên · Xứ Yên','community',6,false,31)
on conflict (id) do update set name=excluded.name,tier=excluded.tier,capacity=excluded.capacity,schedulable=excluded.schedulable,sort=excluded.sort;

create table if not exists public.anyen_space_queue (
  user_id uuid primary key references auth.users(id) on delete cascade,
  venue text not null check (venue in ('san_bang','dinh_tuyet')),
  since timestamptz not null default now(),
  seen_at timestamptz not null default now()
);
create index if not exists anyen_space_queue_venue on public.anyen_space_queue(venue, since);
alter table public.anyen_space_queue enable row level security;
revoke all on public.anyen_space_queue from anon, authenticated;

-- Xin chỗ hoặc giữ thứ tự chờ. Trả {ok:true,count,capacity} khi đã có chỗ (sau đó space-chat.js gọi anyen_space_enter như mọi không gian),
-- {ok:false,reason:'wait',pos,count,capacity} khi phải chờ, {ok:false,reason:'guest'} khi chưa đăng nhập thành viên.
create or replace function public.anyen_queue_enter(p_venue text, p_tab text default null) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := auth.uid(); cap int; n int; pos int; mine timestamptz; free int;
begin
  if me is null then return jsonb_build_object('ok',false,'reason','auth'); end if;
  if p_venue not in ('san_bang','dinh_tuyet') then return jsonb_build_object('ok',false,'reason','unknown'); end if;
  select capacity into cap from public.anyen_venues where id=p_venue;
  if cap is null then return jsonb_build_object('ok',false,'reason','unknown'); end if;
  if not public.anyen_p1_is_member(me) then return jsonb_build_object('ok',false,'reason','guest','capacity',cap); end if;
  perform pg_advisory_xact_lock(hashtextextended('anyen:sp:'||p_venue,0));
  delete from public.anyen_space_queue where seen_at < now()-interval '20 seconds';
  -- đã có chỗ sẵn (vào lại sau khi mạng chập chờn)
  if exists(select 1 from public.anyen_active_session a where a.user_id=me and a.space=p_venue and a.seen_at>now()-interval '45 seconds') then
    delete from public.anyen_space_queue where user_id=me;
    select count(*) into n from public.anyen_active_session a where a.space=p_venue and a.seen_at>now()-interval '45 seconds';
    return jsonb_build_object('ok',true,'count',n,'capacity',cap);
  end if;
  select count(*) into n from public.anyen_active_session a where a.space=p_venue and a.user_id<>me and a.seen_at>now()-interval '45 seconds';
  insert into public.anyen_space_queue(user_id,venue,since,seen_at) values (me,p_venue,now(),now())
    on conflict (user_id) do update set seen_at=now(),
      since=case when public.anyen_space_queue.venue=excluded.venue then public.anyen_space_queue.since else now() end, venue=excluded.venue;
  select since into mine from public.anyen_space_queue where user_id=me;
  select count(*)+1 into pos from public.anyen_space_queue q where q.venue=p_venue and (q.since<mine or (q.since=mine and q.user_id<me));
  free := cap-n;
  if pos<=free then
    delete from public.anyen_space_queue where user_id=me;
    insert into public.anyen_active_session(user_id,tab_id,space,seen_at) values (me,coalesce(left(p_tab,64),'space'),p_venue,now())
      on conflict (user_id) do update set space=excluded.space, seen_at=now();
    return jsonb_build_object('ok',true,'count',n+1,'capacity',cap);
  end if;
  return jsonb_build_object('ok',false,'reason','wait','pos',pos,'count',n,'capacity',cap);
end $$;

create or replace function public.anyen_queue_leave() returns void
language sql volatile security definer set search_path = '' as $$
  delete from public.anyen_space_queue where user_id=auth.uid();
$$;

-- người đang chờ (gọi lại trong 30 giây qua) được nghe kênh của nơi mình chờ
create or replace function public.anyen_p1_queue_watch(p_topic text) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_topic in ('anyen:sp:san_bang','anyen:sp:dinh_tuyet') and exists(
    select 1 from public.anyen_space_queue q where q.user_id=auth.uid() and 'anyen:sp:'||q.venue=p_topic and q.seen_at>now()-interval '30 seconds')
$$;
drop policy if exists anyen_queue_watch on realtime.messages;
create policy anyen_queue_watch on realtime.messages for select to authenticated
  using (extension in ('presence','broadcast') and public.anyen_p1_queue_watch((select realtime.topic())));

revoke all on function public.anyen_queue_enter(text,text) from public, anon;
revoke all on function public.anyen_queue_leave() from public, anon;
revoke all on function public.anyen_p1_queue_watch(text) from public, anon;
grant execute on function public.anyen_queue_enter(text,text), public.anyen_queue_leave(), public.anyen_p1_queue_watch(text) to authenticated;

-- 4. kênh chung Xứ Yên
drop policy if exists anyen_xuyen_read on realtime.messages;
drop policy if exists anyen_xuyen_write on realtime.messages;
create policy anyen_xuyen_read on realtime.messages for select to authenticated
  using (extension in ('presence','broadcast') and (select realtime.topic())='anyen:room:xuyen');
create policy anyen_xuyen_write on realtime.messages for insert to authenticated
  with check (extension in ('presence','broadcast') and (select realtime.topic())='anyen:room:xuyen');

notify pgrst, 'reload schema';
