-- LÀNG YÊN · Nhà tài trợ tạo sẵn (07/12/2026)
-- Admin gốc nhập email nhà tài trợ là xong: email đó thành thành viên + nhà tài trợ ngay, không cần tự đăng ký hay đăng nhập.
-- Tài khoản được tạo bởi Edge Function create-sponsor-account (quyền quản trị Supabase, email coi như đã xác thực).
-- Khi tài khoản có rồi, trigger trong tệp này chuyển lời mời thành nhà tài trợ đã duyệt, gắn gian theo tên đơn vị,
-- và tạo sẵn một kho quà 999 phần nếu nhà tài trợ chưa có kho. Admin gốc sửa tên quà, cách nhận, số lượng sau ở trang admin.
-- Nhà tài trợ muốn vào xem thì mở account.html, bấm "Quên mật khẩu" với email của mình để đặt mật khẩu.
-- Chạy sau supabase_sponsors.sql và supabase_gifts.sql. Chạy lại supabase_sponsors.sql thì chạy lại tệp này. Chạy lại nhiều lần vẫn an toàn.

-- 1. Lời mời ghi kèm gian hàng (bỏ trống thì đoán theo tên đơn vị)
alter table public.anyen_sponsor_invites add column if not exists booth text;
alter table public.anyen_sponsor_invites drop constraint if exists anyen_sponsor_invites_booth;
alter table public.anyen_sponsor_invites add constraint anyen_sponsor_invites_booth check (booth is null or booth in ('candle','rice','ocdao','pines','pottery'));

create or replace function public.anyen_guess_booth(p_org text) returns text language sql immutable set search_path to ''
as $$ select case
  when lower(p_org) like '%pines%' then 'pines'
  when lower(p_org) like '%candle%' then 'candle'
  when lower(p_org) like '%ốc đảo%' or lower(p_org) like '%oc dao%' then 'ocdao'
  when lower(p_org) like '%slim%' then 'rice'
  when lower(p_org) like '%halan%' or lower(p_org) like '%pottery%' then 'pottery' end $$;

-- 2. Thiết lập nhà tài trợ: gắn gian (nếu gian chưa có ai) và tạo kho 999 phần nếu chưa có kho
create or replace function public.anyen_sponsor_setup(p_uid uuid, p_booth text default null, p_by uuid default null) returns void language plpgsql security definer set search_path to ''
as $$
declare v_sp public.anyen_sponsors; v_booth text;
begin
 select * into v_sp from public.anyen_sponsors where user_id = p_uid;
 if v_sp.user_id is null then return; end if;
 if v_sp.booth is null then
  v_booth := coalesce(p_booth, public.anyen_guess_booth(v_sp.org_name));
  if v_booth is not null and not exists(select 1 from public.anyen_sponsors where booth = v_booth and user_id <> p_uid and status = 'approved') then
   update public.anyen_sponsors set booth = v_booth, updated_at = now() where user_id = p_uid;
  end if;
 end if;
 if not exists(select 1 from public.anyen_gift_stock where sponsor_id = p_uid and active) then
  insert into public.anyen_gift_stock(created_by,sponsor_id,giver,name,emoji,description,redeem,quantity,remaining,kind)
  values (coalesce(p_by, v_sp.reviewed_by, p_uid), p_uid, v_sp.org_name, left('Quà Giáng sinh từ ' || v_sp.org_name, 80), '🎁',
   left(v_sp.org_name || ' gửi tặng một món quà nhỏ cho mùa Giáng sinh an lành 2026.', 300),
   left(v_sp.org_name || ' sẽ cập nhật cách nhận quà tại đây.', 600), 999, 999, 'product');
 end if;
end $$;

-- 3. Chuyển lời mời thành nhà tài trợ đã duyệt (chỉ khi email đã xác thực)
create or replace function public.anyen_sponsor_from_invite(p_uid uuid) returns boolean language plpgsql security definer set search_path to ''
as $$
declare v_email text; v_inv public.anyen_sponsor_invites;
begin
 select lower(u.email) into v_email from auth.users u where u.id = p_uid and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false);
 if v_email is null then return false; end if;
 delete from public.anyen_sponsor_invites where email = v_email returning * into v_inv;
 if v_inv.email is null then return false; end if;
 insert into public.anyen_sponsors(user_id,email,org_name,status,reviewed_by,reviewed_at)
  values (p_uid, v_email, v_inv.org_name, 'approved', v_inv.invited_by, now())
  on conflict (user_id) do update set org_name = excluded.org_name, status = 'approved', status_reason = null, reviewed_by = excluded.reviewed_by, reviewed_at = now(), updated_at = now();
 perform public.anyen_sponsor_setup(p_uid, v_inv.booth, v_inv.invited_by);
 return true;
end $$;

-- 4. Tài khoản mới có hồ sơ là tự thành nhà tài trợ nếu email đang được mời
create or replace function public.anyen_profiles_sponsor_invite() returns trigger language plpgsql security definer set search_path to ''
as $$ begin perform public.anyen_sponsor_from_invite(new.id); return new; end $$;
drop trigger if exists anyen_profiles_sponsor_invite on public.anyen_profiles;
create trigger anyen_profiles_sponsor_invite after insert on public.anyen_profiles for each row execute function public.anyen_profiles_sponsor_invite();

-- 5. Đăng nhập lần đầu (tài khoản tự đăng ký, xác thực email sau): như cũ, nay kèm gắn gian và kho quà
create or replace function public.anyen_get_my_sponsor() returns jsonb language plpgsql security definer set search_path to ''
as $$
declare v_uid uuid := auth.uid(); r jsonb;
begin
 if v_uid is null then return null; end if;
 select to_jsonb(s) - 'reviewed_by' into r from public.anyen_sponsors s where s.user_id = v_uid;
 if r is not null then return r; end if;
 if not public.anyen_sponsor_from_invite(v_uid) then return null; end if;
 select to_jsonb(s) - 'reviewed_by' into r from public.anyen_sponsors s where s.user_id = v_uid;
 return r;
end $$;

-- 6. Admin cấp quyền nhà tài trợ: email đã có tài khoản thì thành nhà tài trợ ngay (kèm gian, kho quà);
--    chưa có thì tạo lời mời, trang admin gọi tiếp Edge Function create-sponsor-account để tạo tài khoản.
create or replace function public.anyen_admin_grant_sponsor(p_email text, p_org text) returns jsonb language plpgsql security definer set search_path to ''
as $$
declare e text := lower(btrim(coalesce(p_email,''))); v_org text := left(btrim(coalesce(p_org,'')),80); v_uid uuid;
begin
 if not public.anyen_is_admin() then raise exception 'Không có quyền'; end if;
 if v_org = '' then raise exception 'Hãy nhập tên đơn vị hoặc thương hiệu'; end if;
 if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Email không hợp lệ'; end if;
 select id into v_uid from public.anyen_profiles where email = e;
 if v_uid is null then
  insert into public.anyen_sponsor_invites(email,org_name,invited_by) values (e, v_org, auth.uid())
   on conflict (email) do update set org_name = excluded.org_name, invited_by = excluded.invited_by, created_at = now();
  perform public.anyen_admin_log_add('sponsor_invite', e, jsonb_build_object('org',v_org));
  return jsonb_build_object('email',e,'status','invited');
 end if;
 delete from public.anyen_sponsor_invites where email = e;
 insert into public.anyen_sponsors(user_id,email,org_name,status,reviewed_by,reviewed_at)
  values (v_uid, e, v_org, 'approved', auth.uid(), now())
  on conflict (user_id) do update set org_name = excluded.org_name, status = 'approved', status_reason = null,
   reviewed_by = auth.uid(), reviewed_at = now(), updated_at = now();
 perform public.anyen_sponsor_setup(v_uid, null, auth.uid());
 perform public.anyen_admin_log_add('sponsor_grant', e, jsonb_build_object('org',v_org,'user',v_uid));
 return jsonb_build_object('user_id',v_uid,'status','approved');
end $$;

revoke execute on function public.anyen_guess_booth(text), public.anyen_sponsor_setup(uuid,text,uuid), public.anyen_sponsor_from_invite(uuid),
 public.anyen_profiles_sponsor_invite() from public, anon, authenticated;
grant execute on function public.anyen_sponsor_from_invite(uuid) to service_role; -- Edge Function gọi sau khi tạo tài khoản
revoke execute on function public.anyen_get_my_sponsor(), public.anyen_admin_grant_sponsor(text,text) from public, anon;
grant execute on function public.anyen_get_my_sponsor(), public.anyen_admin_grant_sponsor(text,text) to authenticated;

-- 7. Nhà tài trợ đã duyệt từ trước mà chưa có gian hoặc chưa có kho: thiết lập luôn
do $$ declare r record; begin
 for r in select user_id from public.anyen_sponsors where status = 'approved' loop perform public.anyen_sponsor_setup(r.user_id); end loop;
end $$;

-- 8. Kho Làng Yên: tắt món thử "Test" (chưa trao cho ai) và tạo sẵn 999 phần quà Làng Yên nếu chưa có
update public.anyen_gift_stock set active = false, quantity = quantity - remaining, remaining = 0, updated_at = now()
 where sponsor_id is null and active and name = 'Test' and not exists(select 1 from public.anyen_gift_awards a where a.stock_id = anyen_gift_stock.id);
insert into public.anyen_gift_stock(created_by,sponsor_id,giver,name,emoji,description,redeem,quantity,remaining,kind)
select a.id, null, 'Ông già Noel', 'Quà Giáng sinh từ Làng Yên', '🎁', 'Một món quà nhỏ Ông già Noel gửi theo điều ước của bạn.',
 'Làng Yên sẽ cập nhật cách nhận quà tại đây.', 999, 999, 'product'
from (select u.id from auth.users u join public.anyen_admins ad on ad.email = lower(u.email) where ad.is_root order by u.created_at limit 1) a
where not exists(select 1 from public.anyen_gift_stock where sponsor_id is null and active);
