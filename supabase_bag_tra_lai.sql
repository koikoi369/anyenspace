-- LÀNG YÊN · Nhận quà: thông báo tức thời, trả lại quà cho người tặng, tìm thành viên (04/12/2026)
-- File này gồm luôn supabase_member_search.sql: đã chạy file đó hay chưa thì cũng chỉ cần chạy file này.
-- Cần chạy supabase_bag.sql và supabase_bag_qua.sql trước. Dán toàn bộ vào Supabase → SQL Editor → Run. Chạy lại nhiều lần vẫn an toàn.
-- 1) Thông báo tức thời: thêm anyen_bag_items vào Supabase Realtime (người nhận đang mở trang thấy quà ngay; RLS vẫn chỉ cho thấy đồ của mình).
-- 2) Trả lại: quà đang chờ quay về túi người tặng, khôi phục ghi chú cũ của món đó (prev). Túi người tặng đủ 99 món thì món chờ ở đầu túi họ.
-- 3) Tìm thành viên theo tên để tặng (anyen_member_search).

alter table public.anyen_bag_items add column if not exists prev jsonb;
alter table public.anyen_bag_items add column if not exists returned_at timestamptz;

do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'anyen_bag_items') then
    alter publication supabase_realtime add table public.anyen_bag_items;
  end if;
end $$;

-- Tặng: như bản trước, thêm lưu ghi chú cũ của món (prev) để trả lại được.
create or replace function public.anyen_bag_give(p_item uuid, p_to uuid default null, p_email text default null, p_from text default '', p_message text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid(); v_to uuid := p_to; v_name text;
begin
  if v_me is null then raise exception 'Cần vào Làng Yên để tặng quà.'; end if;
  if v_to is null and nullif(btrim(coalesce(p_email,'')),'') is not null then
    if coalesce((auth.jwt()->>'is_anonymous')::boolean, false) then raise exception 'Đăng nhập bằng email để tặng quà cho bạn ở xa nhé.'; end if;
    select u.id into v_to from auth.users u where lower(u.email) = lower(btrim(p_email)) and not coalesce(u.is_anonymous, false) limit 1;
    if v_to is null then return jsonb_build_object('ok', false, 'reason', 'not_found'); end if;
  end if;
  if v_to is null or v_to = v_me then return jsonb_build_object('ok', false, 'reason', 'bad_target'); end if;
  perform 1 from public.anyen_bag_items where id = p_item and owner = v_me and not waiting for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'no_item'); end if;
  update public.anyen_bag_items
     set prev = jsonb_build_object('source', source, 'from_name', from_name, 'from_user', from_user, 'message', message, 'added_at', added_at, 'thanked_at', thanked_at),
         owner = v_to, source = 'gift', from_name = left(btrim(coalesce(p_from, '')), 24), from_user = v_me,
         message = left(btrim(coalesce(p_message, '')), 200), waiting = true, thanked_at = null, returned_at = null, added_at = now()
   where id = p_item and owner = v_me;
  select display_name into v_name from public.anyen_profiles where id = v_to;
  return jsonb_build_object('ok', true, 'waiting', true, 'name', v_name);
end $$;
revoke execute on function public.anyen_bag_give(uuid, uuid, text, text, text) from public, anon;
grant execute on function public.anyen_bag_give(uuid, uuid, text, text, text) to authenticated;

-- Nhận quà: túi đủ 99 món thì trả {ok:false, reason:'full'}, quà vẫn chờ.
create or replace function public.anyen_bag_accept(p_item uuid) returns jsonb language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid();
begin
  perform 1 from public.anyen_bag_items where id = p_item and owner = v_me and waiting for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'gone'); end if;
  if (select count(*) from public.anyen_bag_items where owner = v_me and not waiting) >= 99 then
    return jsonb_build_object('ok', false, 'reason', 'full');
  end if;
  update public.anyen_bag_items set waiting = false, prev = null where id = p_item;
  return jsonb_build_object('ok', true);
end $$;
revoke execute on function public.anyen_bag_accept(uuid) from public, anon;
grant execute on function public.anyen_bag_accept(uuid) to authenticated;

-- Trả lại: quà đang chờ quay về người tặng cuối cùng, ghi chú cũ của món được khôi phục.
create or replace function public.anyen_bag_return(p_item uuid) returns jsonb language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid(); r public.anyen_bag_items; v_full boolean;
begin
  select * into r from public.anyen_bag_items where id = p_item and owner = v_me and waiting and source = 'gift' and from_user is not null and returned_at is null for update;
  if r.id is null then return jsonb_build_object('ok', false); end if;
  select count(*) >= 99 into v_full from public.anyen_bag_items where owner = r.from_user and not waiting;
  update public.anyen_bag_items set
      owner = r.from_user,
      source = coalesce(nullif(r.prev->>'source', ''), 'own'),
      from_name = coalesce(r.prev->>'from_name', ''),
      from_user = nullif(r.prev->>'from_user', '')::uuid,
      message = coalesce(r.prev->>'message', ''),
      thanked_at = nullif(r.prev->>'thanked_at', '')::timestamptz,
      added_at = coalesce(nullif(r.prev->>'added_at', '')::timestamptz, now()),
      waiting = v_full, prev = null, returned_at = now()
   where id = r.id;
  return jsonb_build_object('ok', true);
end $$;
revoke execute on function public.anyen_bag_return(uuid) from public, anon;
grant execute on function public.anyen_bag_return(uuid) to authenticated;

create schema if not exists extensions;
create extension if not exists unaccent with schema extensions;

create or replace function public.anyen_member_search(p_q text default '') returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare v_q text := lower(unaccent(left(btrim(coalesce(p_q, '')), 40)));
begin
  if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean, false) then return '[]'::jsonb; end if;
  v_q := replace(replace(replace(v_q, '\', '\\'), '%', '\%'), '_', '\_');
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', s.id, 'name', s.display_name) order by s.rk desc, s.updated_at desc)
    from (
      select p.id, p.display_name, p.updated_at,
             (v_q <> '' and lower(unaccent(p.display_name)) like v_q || '%') as rk
      from public.anyen_profiles p
      where p.id <> auth.uid()
        and (v_q = '' or lower(unaccent(p.display_name)) like '%' || v_q || '%')
      order by rk desc, p.updated_at desc
      limit 12
    ) s), '[]'::jsonb);
end $$;
revoke execute on function public.anyen_member_search(text) from public, anon;
grant execute on function public.anyen_member_search(text) to authenticated;
