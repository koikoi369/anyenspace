-- LÀNG YÊN · Tặng quà từ Túi An Yên (01/12/2026, bản 2: người nhận bấm Nhận quà thì quà mới vào túi)
-- Lưu ý: anyen_bag_give và anyen_bag_accept có bản mới hơn trong supabase_bag_tra_lai.sql (thêm trả lại quà). Chạy lại file này thì chạy tiếp file đó.
-- File này thay cho bản supabase_bag_qua.sql trước đó: đã chạy bản cũ hay chưa thì cũng chỉ cần chạy toàn bộ file này.
-- Túi giữ 99 món. Mỗi món trong túi tặng được cho người cùng phòng hoặc thành viên ở xa (qua email), kèm lời chúc.
-- Quà gửi đi nằm chờ (waiting) bên người nhận. Người nhận bấm Nhận quà thì quà vào túi (túi đủ 99 món thì phải bỏ bớt trước);
-- bấm Không nhận thì quà bị xoá.
-- Món được tặng ghi tên người tặng cuối cùng và ngày tặng (tặng tiếp thì ghi đè). Người nhận gửi được một lời cảm ơn cho mỗi lần nhận.
-- Cần chạy supabase_bag.sql trước. Dán toàn bộ vào Supabase → SQL Editor → Run. Chạy lại nhiều lần vẫn an toàn.

alter table public.anyen_bag_items add column if not exists message text not null default '';
alter table public.anyen_bag_items add column if not exists waiting boolean not null default false;
alter table public.anyen_bag_items add column if not exists from_user uuid;
alter table public.anyen_bag_items add column if not exists thanked_at timestamptz;
alter table public.anyen_bag_items drop constraint if exists anyen_bag_message;
alter table public.anyen_bag_items add constraint anyen_bag_message check (char_length(message) <= 200);
create index if not exists anyen_bag_waiting on public.anyen_bag_items (owner, added_at) where waiting;

-- Đầy 99 món: món cũ nhất người dùng tự cất nhường chỗ; quà được tặng giữ lại. Quà đang chờ không tính.
create or replace function public.anyen_bag_trim() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.waiting then return null; end if;
  delete from public.anyen_bag_items where owner = new.owner and not waiting and id not in
    (select id from public.anyen_bag_items where owner = new.owner and not waiting
      order by (source = 'gift') desc, added_at desc, id limit 99);
  return null;
end $$;
revoke execute on function public.anyen_bag_trim() from public, anon, authenticated;

-- Bản cũ tự đưa quà chờ vào túi khi có chỗ; nay bỏ, quà chỉ vào túi khi người nhận bấm Nhận quà.
drop trigger if exists anyen_bag_leave on public.anyen_bag_items;
drop function if exists public.anyen_bag_after_leave();
drop function if exists public.anyen_bag_open_waiting();
drop function if exists public.anyen_bag_promote(uuid);

-- Tặng: p_to là tài khoản người cùng phòng, hoặc p_email là email thành viên (người tặng cần đăng nhập bằng email).
-- Quà nằm chờ bên người nhận. Trả về {ok, waiting, name} hoặc {ok:false, reason: not_found | bad_target | no_item}.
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
     set owner = v_to, source = 'gift', from_name = left(btrim(coalesce(p_from, '')), 24), from_user = v_me,
         message = left(btrim(coalesce(p_message, '')), 200), waiting = true, thanked_at = null, added_at = now()
   where id = p_item and owner = v_me;
  select display_name into v_name from public.anyen_profiles where id = v_to;
  return jsonb_build_object('ok', true, 'waiting', true, 'name', v_name);
end $$;
revoke execute on function public.anyen_bag_give(uuid, uuid, text, text, text) from public, anon;
grant execute on function public.anyen_bag_give(uuid, uuid, text, text, text) to authenticated;

-- Bản tặng cũ (trang chưa tải lại) cũng gửi quà dạng chờ người nhận bấm nhận.
create or replace function public.anyen_gift_item(item uuid, to_user uuid, from_name text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  return coalesce((public.anyen_bag_give(item, to_user, null, from_name, '')->>'ok')::boolean, false);
end $$;
revoke execute on function public.anyen_gift_item(uuid, uuid, text) from public, anon;
grant execute on function public.anyen_gift_item(uuid, uuid, text) to authenticated;

-- Nhận quà: túi đủ 99 món thì trả {ok:false, reason:'full'}, quà vẫn chờ.
create or replace function public.anyen_bag_accept(p_item uuid) returns jsonb language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid();
begin
  perform 1 from public.anyen_bag_items where id = p_item and owner = v_me and waiting for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'gone'); end if;
  if (select count(*) from public.anyen_bag_items where owner = v_me and not waiting) >= 99 then
    return jsonb_build_object('ok', false, 'reason', 'full');
  end if;
  update public.anyen_bag_items set waiting = false where id = p_item;
  return jsonb_build_object('ok', true);
end $$;
revoke execute on function public.anyen_bag_accept(uuid) from public, anon;
grant execute on function public.anyen_bag_accept(uuid) to authenticated;

-- Không nhận: quà bị xoá.
create or replace function public.anyen_bag_decline(p_item uuid) returns boolean language plpgsql security definer set search_path = public as $$
begin
  delete from public.anyen_bag_items where id = p_item and owner = auth.uid() and waiting;
  return found;
end $$;
revoke execute on function public.anyen_bag_decline(uuid) from public, anon;
grant execute on function public.anyen_bag_decline(uuid) to authenticated;

-- Lời cảm ơn: người nhận gửi cho người tặng cuối cùng, một lần cho mỗi lần nhận.
create table if not exists public.anyen_gift_thanks (
  id uuid primary key default gen_random_uuid(),
  to_user uuid not null,
  from_user uuid not null,
  from_name text not null default '',
  label text not null default '',
  message text not null,
  seen boolean not null default false,
  created_at timestamptz not null default now(),
  constraint anyen_gift_thanks_msg check (char_length(message) between 1 and 200),
  constraint anyen_gift_thanks_name check (char_length(from_name) <= 24 and char_length(label) <= 120)
);
create index if not exists anyen_gift_thanks_to on public.anyen_gift_thanks (to_user, created_at) where not seen;
alter table public.anyen_gift_thanks enable row level security;
revoke all on public.anyen_gift_thanks from anon, authenticated;

drop function if exists public.anyen_bag_thank(uuid, text, text);
create or replace function public.anyen_bag_thank(p_item uuid, p_from text default '', p_message text default '', p_label text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid(); r public.anyen_bag_items; v_msg text := left(btrim(coalesce(p_message, '')), 200); v_label text;
begin
  if v_me is null or v_msg = '' then return jsonb_build_object('ok', false); end if;
  select * into r from public.anyen_bag_items where id = p_item and owner = v_me and source = 'gift' and not waiting and from_user is not null and thanked_at is null for update;
  if r.id is null then return jsonb_build_object('ok', false); end if;
  v_label := coalesce(nullif(btrim(coalesce(p_label, '')), ''), case when r.kind = 'thinh' then coalesce(r.item->>'id', '') else coalesce(nullif(r.item->>'label', ''), r.kind) end);
  insert into public.anyen_gift_thanks(to_user, from_user, from_name, label, message)
    values (r.from_user, v_me, left(btrim(coalesce(p_from, '')), 24), left(v_label, 120), v_msg);
  update public.anyen_bag_items set thanked_at = now() where id = r.id;
  return jsonb_build_object('ok', true);
end $$;
revoke execute on function public.anyen_bag_thank(uuid, text, text, text) from public, anon;
grant execute on function public.anyen_bag_thank(uuid, text, text, text) to authenticated;

-- Người tặng đọc các lời cảm ơn chưa xem (tối đa 20), đọc xong đánh dấu đã xem.
create or replace function public.anyen_my_thanks() returns jsonb language plpgsql security definer set search_path = public as $$
declare v jsonb;
begin
  if auth.uid() is null then return '[]'::jsonb; end if;
  with t as (
    update public.anyen_gift_thanks set seen = true
     where id in (select id from public.anyen_gift_thanks where to_user = auth.uid() and not seen order by created_at limit 20)
     returning from_name, label, message, created_at)
  select coalesce(jsonb_agg(jsonb_build_object('from_name', from_name, 'label', label, 'message', message, 'created_at', created_at) order by created_at), '[]'::jsonb) into v from t;
  return v;
end $$;
revoke execute on function public.anyen_my_thanks() from public, anon;
grant execute on function public.anyen_my_thanks() to authenticated;
