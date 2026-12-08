-- LÀNG YÊN · Bốn gian mẫu ở hội chợ Xứ Yên (08/12/2026, người dùng dặn)
-- Bốn chỗ trống của hội chợ thành bốn gian có trò chơi cố định:
--   g06 Ghép hình khám phá (puzzle) · g07 Săn tìm vật phẩm bí mật (hunt) · g08 Thử thách trí nhớ (memory) · g09 Ném vòng nhận quà (rings)
-- Gian chưa có nhà tài trợ vẫn hiện và chơi được, chỉ không có quà (dùng hình mặc định của Làng Yên).
-- Admin gốc gán nhà tài trợ cho gian: email, tên, thông tin, logo, 3 hình sản phẩm. Email chưa có tài khoản thì trang admin gọi
-- Edge Function create-sponsor-account để tạo sẵn (supabase_sponsor_tao_san.sql); nhà tài trợ tự có kho quà 999 phần.
-- Hình lưu ở Storage, bucket công khai 'anyen-gian'; chỉ admin gốc tải lên, xoá.
-- Chạy sau supabase_sponsors.sql, supabase_gifts.sql, supabase_sponsor_tao_san.sql. Chạy lại nhiều lần vẫn an toàn.

-- 1. Mở rộng mã gian
alter table public.anyen_sponsors drop constraint if exists anyen_sponsors_booth;
alter table public.anyen_sponsors add constraint anyen_sponsors_booth check (booth is null or booth in ('candle','rice','ocdao','pines','pottery','g06','g07','g08','g09'));
alter table public.anyen_booth_visits drop constraint if exists anyen_booth_visits_booth;
alter table public.anyen_booth_visits add constraint anyen_booth_visits_booth check (booth in ('candle','rice','ocdao','pines','pottery','g06','g07','g08','g09'));
alter table public.anyen_sponsor_invites drop constraint if exists anyen_sponsor_invites_booth;
alter table public.anyen_sponsor_invites add constraint anyen_sponsor_invites_booth check (booth is null or booth in ('candle','rice','ocdao','pines','pottery','g06','g07','g08','g09'));

-- 2. Bảng gian mẫu (nhà tài trợ của gian: anyen_sponsors.booth = slot, trạng thái approved)
create table if not exists public.anyen_booths (
  slot text primary key,
  game text not null,
  email text,
  name text,
  intro text,
  website text,
  logo text,
  img1 text,
  img2 text,
  img3 text,
  updated_at timestamptz not null default now(),
  updated_by uuid,
  constraint anyen_booths_slot check (slot in ('g06','g07','g08','g09')),
  constraint anyen_booths_game check (game in ('puzzle','hunt','memory','rings')),
  constraint anyen_booths_name check (name is null or char_length(name) <= 80),
  constraint anyen_booths_intro check (intro is null or char_length(intro) <= 300),
  constraint anyen_booths_web check (website is null or (char_length(website) <= 300 and website ~* '^https?://')),
  constraint anyen_booths_urls check (coalesce(char_length(logo),0) <= 500 and coalesce(char_length(img1),0) <= 500 and coalesce(char_length(img2),0) <= 500 and coalesce(char_length(img3),0) <= 500)
);
insert into public.anyen_booths(slot,game) values ('g06','puzzle'),('g07','hunt'),('g08','memory'),('g09','rings') on conflict (slot) do nothing;
alter table public.anyen_booths enable row level security;
revoke all on public.anyen_booths from anon, authenticated;

-- 3. Người chơi đọc gian (kể cả khách): thông tin hiển thị và gian có quà hay không
create or replace function public.anyen_booths_public() returns jsonb language sql stable security definer set search_path to ''
as $$ select coalesce(jsonb_agg(jsonb_build_object('slot',b.slot,'game',b.game,'name',coalesce(sp.org_name,b.name),'intro',b.intro,'website',b.website,
  'logo',b.logo,'imgs',jsonb_build_array(b.img1,b.img2,b.img3),
  'gift',sp.user_id is not null and exists(select 1 from public.anyen_gift_stock s where s.sponsor_id = sp.user_id and s.active and s.remaining > 0 and public.anyen_stock_earn_open(s.earn_until)))
  order by b.slot),'[]'::jsonb)
 from public.anyen_booths b left join public.anyen_sponsors sp on sp.booth = b.slot and sp.status = 'approved' $$;

-- 4. Admin xem bốn gian
create or replace function public.anyen_admin_booths() returns jsonb language plpgsql stable security definer set search_path to ''
as $$
begin
 if not public.anyen_is_admin() then raise exception 'Không có quyền'; end if;
 return coalesce((select jsonb_agg(jsonb_build_object('slot',b.slot,'game',b.game,'email',b.email,'name',b.name,'intro',b.intro,'website',b.website,
   'logo',b.logo,'img1',b.img1,'img2',b.img2,'img3',b.img3,'updated_at',b.updated_at,
   'sponsor',(select jsonb_build_object('user_id',sp.user_id,'org',sp.org_name,'status',sp.status) from public.anyen_sponsors sp where sp.booth = b.slot limit 1),
   'invited',exists(select 1 from public.anyen_sponsor_invites i where i.booth = b.slot)) order by b.slot)
  from public.anyen_booths b),'[]'::jsonb);
end $$;

-- 5. Admin gốc gán nhà tài trợ cho gian (email trống: gỡ nhà tài trợ, gian về mặc định)
create or replace function public.anyen_admin_booth_save(p_slot text, p_email text, p_name text, p_intro text, p_website text,
  p_logo text, p_img1 text, p_img2 text, p_img3 text) returns jsonb language plpgsql security definer set search_path to ''
as $$
declare e text := lower(btrim(coalesce(p_email,''))); v_name text := left(btrim(coalesce(p_name,'')),80); r jsonb; v_uid uuid; v_status text := 'none';
begin
 if not public.anyen_is_root_admin() then raise exception 'Chỉ admin gốc mới gán nhà tài trợ cho gian'; end if;
 if not exists(select 1 from public.anyen_booths where slot = p_slot) then raise exception 'Không tìm thấy gian'; end if;
 -- gỡ nhà tài trợ cũ của gian (nếu khác email mới)
 update public.anyen_sponsors set booth = null, updated_at = now() where booth = p_slot and lower(coalesce(email,'')) is distinct from e;
 update public.anyen_sponsor_invites set booth = null where booth = p_slot and email <> e;
 if e = '' then
  update public.anyen_booths set email = null, name = null, intro = null, website = null, logo = null, img1 = null, img2 = null, img3 = null,
   updated_at = now(), updated_by = auth.uid() where slot = p_slot;
  perform public.anyen_admin_log_add('booth_clear', p_slot, '{}'::jsonb);
  return jsonb_build_object('slot',p_slot,'status','none');
 end if;
 if v_name = '' then raise exception 'Hãy nhập tên nhà tài trợ'; end if;
 r := public.anyen_admin_grant_sponsor(e, v_name);
 if r->>'status' = 'invited' then
  update public.anyen_sponsor_invites set booth = p_slot where email = e;
  v_status := 'invited';
 else
  v_uid := (r->>'user_id')::uuid;
  update public.anyen_sponsors set booth = null where booth = p_slot and user_id <> v_uid;
  update public.anyen_sponsors set booth = p_slot, org_name = v_name, updated_at = now() where user_id = v_uid;
  v_status := 'approved';
 end if;
 update public.anyen_booths set email = e, name = v_name, intro = left(nullif(btrim(coalesce(p_intro,'')),''),300),
  website = nullif(btrim(coalesce(p_website,'')),''), logo = nullif(btrim(coalesce(p_logo,'')),''),
  img1 = nullif(btrim(coalesce(p_img1,'')),''), img2 = nullif(btrim(coalesce(p_img2,'')),''), img3 = nullif(btrim(coalesce(p_img3,'')),''),
  updated_at = now(), updated_by = auth.uid() where slot = p_slot;
 perform public.anyen_admin_log_add('booth_save', p_slot, jsonb_build_object('email',e,'name',v_name));
 return jsonb_build_object('slot',p_slot,'status',v_status,'email',e);
end $$;

-- 6. Hoàn thành trò chơi ở gian: cho phép mã gian có số (g06...)
create or replace function public.anyen_booth_complete(p_booth text) returns jsonb language plpgsql security definer set search_path to ''
as $$
declare v_uid uuid := auth.uid(); v_email text := public.anyen_my_email(); v_sp public.anyen_sponsors; s public.anyen_gift_stock; v_code text; v_cid uuid; v_aid uuid; v_n int;
begin
 if coalesce(p_booth,'') !~ '^[a-z0-9]{2,20}$' then return jsonb_build_object('status','no_booth'); end if;
 if v_uid is null or v_email is null then return jsonb_build_object('status','login'); end if;
 begin insert into public.anyen_booth_visits(booth,user_id) values (p_booth, v_uid) on conflict do nothing;
 exception when check_violation then return jsonb_build_object('status','no_booth'); end;
 -- gian PINES: viết đủ 3 chiếc lá mới có quà (bảng câu trả lời ở supabase_booth_answers.sql)
 if p_booth = 'pines' and to_regclass('public.anyen_booth_answers') is not null then
  execute 'select count(*) from public.anyen_booth_answers where booth = $1 and user_id = $2' into v_n using p_booth, v_uid;
  if v_n < 3 then return jsonb_build_object('status','need_more','count',v_n); end if;
 end if;
 if not (public.anyen_xmas_wish_open() and public.anyen_xmas_gift_open()) then return jsonb_build_object('status','closed'); end if;
 select * into v_sp from public.anyen_sponsors where booth = p_booth and status = 'approved' limit 1;
 if v_sp.user_id is null then return jsonb_build_object('status','no_stock'); end if;
 if public.anyen_has_gift_now(v_email, v_sp.user_id::text) then return jsonb_build_object('status','has_gift'); end if;
 select * into s from public.anyen_gift_stock where sponsor_id = v_sp.user_id and active and remaining > 0 and public.anyen_stock_earn_open(earn_until) order by created_at limit 1 for update skip locked;
 if s.id is null then return jsonb_build_object('status', case when exists(select 1 from public.anyen_gift_stock where sponsor_id = v_sp.user_id and active and remaining > 0) then 'closed' else 'no_stock' end); end if;
 select id, code into v_cid, v_code from public.anyen_gift_codes where stock_id = s.id and award_id is null order by id limit 1 for update skip locked;
 begin
  insert into public.anyen_gift_awards(user_id,email,stock_id,source,giver,gift_name,gift_emoji,gift_desc,redeem,code,created_by,giver_key)
   values (v_uid, v_email, s.id, 'sponsor', s.giver, s.name, s.emoji, s.description, s.redeem, v_code, v_sp.user_id, v_sp.user_id::text) returning id into v_aid;
 exception when unique_violation then return jsonb_build_object('status','has_gift');
 end;
 if v_cid is not null then update public.anyen_gift_codes set award_id = v_aid where id = v_cid; end if;
 update public.anyen_gift_stock set remaining = remaining - 1, updated_at = now() where id = s.id;
 return jsonb_build_object('status','awarded','id',v_aid,'giver',s.giver,'name',s.name,'emoji',s.emoji);
end $$;

revoke execute on function public.anyen_booths_public() from public;
grant execute on function public.anyen_booths_public() to anon, authenticated;
revoke execute on function public.anyen_admin_booths(), public.anyen_admin_booth_save(text,text,text,text,text,text,text,text,text) from public, anon;
grant execute on function public.anyen_admin_booths(), public.anyen_admin_booth_save(text,text,text,text,text,text,text,text,text) to authenticated;

-- 7. Kho hình gian: công khai để xem, chỉ admin gốc tải lên / thay / xoá (tối đa 2 MB, chỉ ảnh)
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('anyen-gian','anyen-gian',true,2097152,array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 2097152, allowed_mime_types = array['image/png','image/jpeg','image/webp'];
drop policy if exists "anyen_gian_root_insert" on storage.objects;
drop policy if exists "anyen_gian_root_update" on storage.objects;
drop policy if exists "anyen_gian_root_delete" on storage.objects;
create policy "anyen_gian_root_insert" on storage.objects for insert to authenticated with check (bucket_id = 'anyen-gian' and public.anyen_is_root_admin());
create policy "anyen_gian_root_update" on storage.objects for update to authenticated using (bucket_id = 'anyen-gian' and public.anyen_is_root_admin());
create policy "anyen_gian_root_delete" on storage.objects for delete to authenticated using (bucket_id = 'anyen-gian' and public.anyen_is_root_admin());
