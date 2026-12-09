-- LÀNG YÊN · Chuẩn bị App Store (08/12/2026): xoá tài khoản trong app và báo cáo người dùng trong khung chat.
-- Dán toàn bộ vào Supabase → SQL Editor → Run. Chạy lại nhiều lần vẫn an toàn.

-- 1) Người dùng tự xoá tài khoản của mình (Apple guideline 5.1.1(v)).
--    Bảng nào tham chiếu auth.users mà chưa "on delete cascade" thì xoá dòng của người này trước, rồi xoá tài khoản.
--    Các bảng có cascade / set null tự xử lý theo khai báo sẵn.
create or replace function public.anyen_delete_my_account() returns void
language plpgsql security definer set search_path = ''
as $$
declare v_uid uuid := auth.uid(); r record;
begin
  if v_uid is null then raise exception 'not_signed_in'; end if;
  for r in
    select c.conrelid::regclass as tbl, a.attname as col
    from pg_constraint c
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
    where c.contype = 'f' and c.confrelid = 'auth.users'::regclass
      and c.confdeltype in ('a','r') and c.connamespace = 'public'::regnamespace
  loop
    execute format('delete from %s where %I = $1', r.tbl, r.col) using v_uid;
  end loop;
  delete from auth.users where id = v_uid;
end $$;
revoke all on function public.anyen_delete_my_account() from public, anon;
grant execute on function public.anyen_delete_my_account() to authenticated;

-- 2) Báo cáo người dùng / tin nhắn không phù hợp (Apple guideline 1.2). Chỉ admin đọc được.
create table if not exists public.anyen_reports (
  id uuid primary key default gen_random_uuid(),
  reporter uuid references auth.users(id) on delete set null,
  target uuid,
  target_name text,
  kind text not null default 'chat',
  content text,
  place text,
  status text not null default 'moi',
  created_at timestamptz not null default now(),
  constraint anyen_reports_len check (char_length(coalesce(content,'')) <= 400 and char_length(coalesce(target_name,'')) <= 40 and char_length(coalesce(place,'')) <= 60 and char_length(kind) <= 20)
);
create index if not exists anyen_reports_time on public.anyen_reports (created_at desc);
alter table public.anyen_reports enable row level security;
revoke all on public.anyen_reports from public, anon, authenticated;

create or replace function public.anyen_report(p_target uuid, p_name text default null, p_content text default null, p_place text default null, p_kind text default 'chat') returns boolean
language plpgsql security definer set search_path = ''
as $$
declare v_uid uuid := auth.uid(); v_n int;
begin
  if v_uid is null then return false; end if;
  select count(*) into v_n from public.anyen_reports where reporter = v_uid and created_at > now() - interval '1 day';
  if v_n >= 30 then return false; end if;
  insert into public.anyen_reports (reporter, target, target_name, content, place, kind)
  values (v_uid, p_target, left(p_name,40), left(p_content,400), left(p_place,60), left(coalesce(p_kind,'chat'),20));
  return true;
end $$;
revoke all on function public.anyen_report(uuid,text,text,text,text) from public, anon;
grant execute on function public.anyen_report(uuid,text,text,text,text) to authenticated;

-- admin xem các báo cáo mới nhất
create or replace function public.anyen_admin_reports(p_limit int default 100) returns setof public.anyen_reports
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.anyen_is_admin() then raise exception 'forbidden'; end if;
  return query select * from public.anyen_reports order by created_at desc limit least(greatest(p_limit,1),500);
end $$;
revoke all on function public.anyen_admin_reports(int) from public, anon;
grant execute on function public.anyen_admin_reports(int) to authenticated;
