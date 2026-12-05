-- LÀNG YÊN · Tên thành viên không trùng, hiển thị bằng tên đăng ký (05/12/2026, người dùng dặn)
-- So trùng không phân biệt hoa thường, bỏ dấu cách thừa ("Thanh  Hương " trùng "thanh hương").
-- Đăng ký mới mà tên đã có người dùng (trang đã báo trước, đây là chốt chặn cuối): tự thêm số phía sau để việc đăng ký không hỏng, ví dụ "Hương 2".
-- Đổi tên trùng: báo "Tên … đã có người dùng" để người đó chọn tên khác.
-- Tên đang trùng sẵn trong dữ liệu: KHÔNG tự đổi tên ai. Trang Tài khoản nhắc người đó chọn tên khác. Xem danh sách bằng câu lệnh ở cuối file.
-- Quà tặng và lời cảm ơn ghi tên tài khoản của thành viên (khách vẫn ghi tên trong làng).
-- Cần chạy supabase_accounts.sql, supabase_bag_qua.sql, supabase_bag_tra_lai.sql trước. Dán toàn bộ vào Supabase → SQL Editor → Run. Chạy lại nhiều lần vẫn an toàn.

create or replace function public.anyen_name_key(p text) returns text language sql immutable set search_path = '' as $$
  select lower(regexp_replace(btrim(coalesce(p, '')), '\s+', ' ', 'g'))
$$;
create index if not exists anyen_profiles_name_key on public.anyen_profiles (public.anyen_name_key(display_name));

-- Chặn tên trùng (trừ chính mình). Khi tạo mới thì tự thêm số; khi đổi tên thì báo lỗi.
create or replace function public.anyen_profiles_name_guard() returns trigger language plpgsql security definer set search_path = public as $$
declare v_base text; v_n int := 2;
begin
  new.display_name := left(regexp_replace(btrim(new.display_name), '\s+', ' ', 'g'), 40);
  if tg_op = 'UPDATE' and public.anyen_name_key(new.display_name) = public.anyen_name_key(old.display_name) then return new; end if;
  if not exists (select 1 from public.anyen_profiles where id <> new.id and public.anyen_name_key(display_name) = public.anyen_name_key(new.display_name)) then return new; end if;
  if tg_op = 'UPDATE' then
    raise exception 'Tên "%" đã có người dùng. Bạn chọn một tên khác nhé.', new.display_name using errcode = 'P0001';
  end if;
  v_base := left(new.display_name, 36);
  loop
    new.display_name := v_base || ' ' || v_n;
    exit when not exists (select 1 from public.anyen_profiles where id <> new.id and public.anyen_name_key(display_name) = public.anyen_name_key(new.display_name));
    v_n := v_n + 1;
  end loop;
  return new;
end $$;
revoke execute on function public.anyen_profiles_name_guard() from public, anon, authenticated;
drop trigger if exists anyen_profiles_name_guard on public.anyen_profiles;
create trigger anyen_profiles_name_guard before insert or update of display_name on public.anyen_profiles
  for each row execute function public.anyen_profiles_name_guard();

-- Trang hỏi trước khi đăng ký hoặc đổi tên: tên này còn trống không (không tính chính mình). Ai cũng gọi được, chỉ trả đúng/sai.
create or replace function public.anyen_name_available(p_name text) returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('ok', not exists (
    select 1 from public.anyen_profiles
     where id is distinct from auth.uid() and public.anyen_name_key(display_name) = public.anyen_name_key(left(p_name, 40))))
$$;
revoke execute on function public.anyen_name_available(text) from public;
grant execute on function public.anyen_name_available(text) to anon, authenticated;

-- Quà và lời cảm ơn: người tặng là thành viên thì ghi tên tài khoản.
alter table public.anyen_bag_items drop constraint if exists anyen_bag_from;
alter table public.anyen_bag_items add constraint anyen_bag_from check (char_length(from_name) <= 40);
alter table public.anyen_gift_thanks drop constraint if exists anyen_gift_thanks_name;
alter table public.anyen_gift_thanks add constraint anyen_gift_thanks_name check (char_length(from_name) <= 40 and char_length(label) <= 120);

create or replace function public.anyen_bag_name_from_profile() returns trigger language plpgsql security definer set search_path = public as $$
declare v text;
begin
  if tg_table_name = 'anyen_bag_items' then
    if new.source = 'gift' and new.from_user is not null and (tg_op = 'INSERT' or new.from_user is distinct from old.from_user or new.owner is distinct from old.owner) then
      select display_name into v from public.anyen_profiles where id = new.from_user;
      if v is not null then new.from_name := left(v, 40); end if;
    end if;
  else
    select display_name into v from public.anyen_profiles where id = new.from_user;
    if v is not null then new.from_name := left(v, 40); end if;
  end if;
  return new;
end $$;
revoke execute on function public.anyen_bag_name_from_profile() from public, anon, authenticated;
drop trigger if exists anyen_bag_name_from_profile on public.anyen_bag_items;
create trigger anyen_bag_name_from_profile before insert or update on public.anyen_bag_items for each row execute function public.anyen_bag_name_from_profile();
drop trigger if exists anyen_thanks_name_from_profile on public.anyen_gift_thanks;
create trigger anyen_thanks_name_from_profile before insert on public.anyen_gift_thanks for each row execute function public.anyen_bag_name_from_profile();

-- Xem các tên đang trùng sẵn (chỉ đọc, không đổi gì):
select public.anyen_name_key(display_name) as ten, count(*) as so_nguoi
  from public.anyen_profiles group by 1 having count(*) > 1 order by 2 desc, 1;
