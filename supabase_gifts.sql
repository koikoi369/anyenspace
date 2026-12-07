-- LÀNG YÊN · Quà Giáng sinh 2026: điều ước trên cây thông, kho quà chung (admin và nhà tài trợ, admin gốc nhập quà thay nhà tài trợ), trao quà, trả quà. Thông tin nhận quà hiện ở trang Tài khoản (không gửi email, 05/12/2026).
-- Cần chạy supabase_sponsors.sql trước. Dán toàn bộ vào Supabase → SQL Editor → Run. Chạy lại nhiều lần vẫn an toàn.
-- Quy tắc: mỗi email giữ tối đa 1 món quà (đang chờ mở hoặc đã mở). Quà chưa mở trả lại được, rồi nhận quà khác. Quà đã mở là chốt.
-- Điều ước riêng tư: chỉ người viết và admin đọc được. Mọi bảng bật RLS, không có policy; truy cập qua hàm security definer.
-- Mùa: treo điều ước đến hết 25/12/2026, trao và nhận quà đến hết 06/01/2027 (giờ Việt Nam).

alter table public.anyen_sponsors add column if not exists booth text;
alter table public.anyen_sponsors drop constraint if exists anyen_sponsors_booth;
alter table public.anyen_sponsors add constraint anyen_sponsors_booth check (booth is null or booth in ('candle','rice','ocdao','pines','pottery'));

create table if not exists public.anyen_gift_stock (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null,
  sponsor_id uuid references public.anyen_sponsors(user_id) on delete set null,
  giver text not null,
  name text not null,
  emoji text not null default '🎁',
  description text,
  redeem text,
  quantity int not null default 0,
  remaining int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint anyen_gift_stock_name check (char_length(name) between 1 and 80),
  constraint anyen_gift_stock_emoji check (char_length(emoji) between 1 and 8),
  constraint anyen_gift_stock_desc check (description is null or char_length(description) <= 300),
  constraint anyen_gift_stock_redeem check (redeem is null or char_length(redeem) <= 600),
  constraint anyen_gift_stock_qty check (quantity >= 0 and remaining >= 0 and remaining <= quantity and quantity <= 10000)
);
create table if not exists public.anyen_gift_codes (
  id uuid primary key default gen_random_uuid(),
  stock_id uuid not null references public.anyen_gift_stock(id) on delete cascade,
  code text not null,
  award_id uuid,
  constraint anyen_gift_codes_len check (char_length(code) between 1 and 120)
);
alter table public.anyen_gift_stock add column if not exists kind text not null default 'product';
alter table public.anyen_gift_stock drop constraint if exists anyen_gift_stock_kind;
alter table public.anyen_gift_stock add constraint anyen_gift_stock_kind check (kind in ('voucher','product','service','other'));
create index if not exists anyen_gift_codes_free on public.anyen_gift_codes (stock_id) where award_id is null;

create table if not exists public.anyen_wishes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  wish text not null,
  topic text,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint anyen_wishes_len check (char_length(wish) between 1 and 300),
  constraint anyen_wishes_topic check (topic is null or char_length(topic) <= 40),
  constraint anyen_wishes_status check (status in ('pending','approved','declined'))
);

create table if not exists public.anyen_gift_awards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  stock_id uuid references public.anyen_gift_stock(id) on delete set null,
  source text not null,
  giver text not null,
  gift_name text not null,
  gift_emoji text not null,
  gift_desc text,
  redeem text,
  code text,
  message text,
  status text not null default 'pending',
  created_by uuid,
  created_at timestamptz not null default now(),
  shown_at timestamptz,
  opened_at timestamptz,
  returned_at timestamptz,
  emailed_at timestamptz,
  email_error text,
  constraint anyen_gift_awards_source check (source in ('wish','sponsor')),
  constraint anyen_gift_awards_status check (status in ('pending','opened','returned')),
  constraint anyen_gift_awards_msg check (message is null or char_length(message) <= 300)
);
-- Mỗi email giữ một món từ mỗi nhà tài trợ, cộng một món từ Làng Yên (giver_key: 'langyen' hoặc mã nhà tài trợ).
-- cancelled: nhà tài trợ hoặc admin xoá món quà (hết chương trình), quà chưa nhận tự rời Túi An Yên.
alter table public.anyen_gift_awards add column if not exists giver_key text not null default 'langyen';
update public.anyen_gift_awards a set giver_key = coalesce((select s.sponsor_id::text from public.anyen_gift_stock s where s.id = a.stock_id),'langyen') where giver_key = 'langyen' and a.source = 'sponsor';
alter table public.anyen_gift_awards drop constraint if exists anyen_gift_awards_status;
alter table public.anyen_gift_awards add constraint anyen_gift_awards_status check (status in ('pending','opened','returned','cancelled'));
alter table public.anyen_gift_awards add column if not exists cancelled_at timestamptz;
-- Nhà tài trợ duyệt quà (05/12/2026): quà người chơi tự nhận ở gian chờ nhà tài trợ (hoặc admin gốc) duyệt; duyệt xong
-- mã và cách nhận quà mới hiện ở thẻ Thông báo trang Tài khoản. Mọi quà đều qua duyệt, kể cả quà admin hoặc nhà tài trợ tự tay trao.
-- Lần đầu thêm cột: các quà đã có từ trước coi như đã duyệt (chạy lại không duyệt thêm quà nào).
do $$ begin
 if not exists(select 1 from information_schema.columns where table_schema = 'public' and table_name = 'anyen_gift_awards' and column_name = 'approved_at') then
  alter table public.anyen_gift_awards add column approved_at timestamptz;
  update public.anyen_gift_awards set approved_at = coalesce(opened_at, created_at);
 end if;
end $$;
alter table public.anyen_gift_awards add column if not exists approved_by uuid;
drop index if exists public.anyen_gift_one_per_email;
create unique index if not exists anyen_gift_one_per_giver on public.anyen_gift_awards (lower(email), giver_key) where status in ('pending','opened');
create index if not exists anyen_gift_awards_user on public.anyen_gift_awards (user_id, created_at desc);

create table if not exists public.anyen_booth_visits (
  booth text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now(),
  primary key (booth, user_id),
  constraint anyen_booth_visits_booth check (booth in ('candle','rice','ocdao','pines','pottery'))
);
alter table public.anyen_booth_visits drop constraint if exists anyen_booth_visits_booth;
alter table public.anyen_booth_visits add constraint anyen_booth_visits_booth check (booth in ('candle','rice','ocdao','pines','pottery'));

alter table public.anyen_gift_stock enable row level security;
alter table public.anyen_gift_codes enable row level security;
alter table public.anyen_wishes enable row level security;
alter table public.anyen_gift_awards enable row level security;
alter table public.anyen_booth_visits enable row level security;
revoke all on public.anyen_gift_stock, public.anyen_gift_codes, public.anyen_wishes, public.anyen_gift_awards, public.anyen_booth_visits from anon, authenticated;

-- ---------- tiện ích ----------
create or replace function public.anyen_xmas_wish_open() returns boolean language sql stable set search_path to '' as $$ select now() < timestamptz '2026-12-26 00:00:00+07' $$;
create or replace function public.anyen_xmas_gift_open() returns boolean language sql stable set search_path to '' as $$ select now() < timestamptz '2027-01-07 00:00:00+07' $$;
create or replace function public.anyen_my_email() returns text language sql stable set search_path to ''
as $$ select case when coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then null else nullif(lower(auth.jwt()->>'email'),'') end $$;
create or replace function public.anyen_my_sponsor_id() returns uuid language sql stable security definer set search_path to ''
as $$ select user_id from public.anyen_sponsors where user_id = auth.uid() and status = 'approved' $$;

-- ---------- điều ước (người chơi) ----------
create or replace function public.anyen_my_wish() returns jsonb language sql stable security definer set search_path to ''
as $$ select jsonb_build_object('wish',w.wish,'topic',w.topic,'status',w.status,'updated_at',w.updated_at) from public.anyen_wishes w where w.user_id = auth.uid() $$;

-- Treo ước nguyện (06/12/2026): lưu điều ước mới nhất, rồi tự đặt một quà Làng Yên vào Túi An Yên nếu kho còn quà và tài khoản chưa giữ quà Làng Yên.
-- Quà chờ admin duyệt (khung Quà chờ duyệt). Admin không duyệt thì điều ước thành 'declined' và không tự nhận quà nữa.
-- Trả về điều ước kèm 'gift': awarded | has_gift | no_stock | declined | closed.
create or replace function public.anyen_save_wish(p_wish text, p_topic text default null) returns jsonb language plpgsql security definer set search_path to ''
as $$
declare v_uid uuid := auth.uid(); v_email text := public.anyen_my_email(); v_wish text := left(btrim(coalesce(p_wish,'')),300); v_st text;
 s public.anyen_gift_stock; v_cid uuid; v_code text; v_aid uuid; v_res text := 'has_gift';
begin
 if v_uid is null or v_email is null then raise exception 'Cần đăng nhập bằng email để ông già Noel gửi quà'; end if;
 if not public.anyen_xmas_wish_open() then raise exception 'Mùa treo điều ước đã khép lại'; end if;
 if v_wish = '' then raise exception 'Hãy viết điều ước'; end if;
 select status into v_st from public.anyen_wishes where user_id = v_uid for update;
 insert into public.anyen_wishes(user_id,email,wish,topic) values (v_uid, v_email, v_wish, left(nullif(btrim(coalesce(p_topic,'')),''),40))
 on conflict (user_id) do update set wish = excluded.wish, topic = excluded.topic, email = excluded.email, updated_at = now();
 if v_st = 'declined' then v_res := 'declined';
 elsif not public.anyen_xmas_gift_open() then v_res := 'closed';
 elsif not exists(select 1 from public.anyen_gift_awards where lower(email) = v_email and giver_key = 'langyen' and status in ('pending','opened')) then
  select * into s from public.anyen_gift_stock where sponsor_id is null and active and remaining > 0 order by created_at limit 1 for update skip locked;
  if s.id is null then v_res := 'no_stock';
  else
   select id, code into v_cid, v_code from public.anyen_gift_codes where stock_id = s.id and award_id is null order by id limit 1 for update skip locked;
   begin
    insert into public.anyen_gift_awards(user_id,email,stock_id,source,giver,gift_name,gift_emoji,gift_desc,redeem,code,created_by,giver_key)
     values (v_uid, v_email, s.id, 'wish', s.giver, s.name, s.emoji, s.description, s.redeem, v_code, s.created_by, 'langyen') returning id into v_aid;
    if v_cid is not null then update public.anyen_gift_codes set award_id = v_aid where id = v_cid; end if;
    update public.anyen_gift_stock set remaining = remaining - 1, updated_at = now() where id = s.id;
    update public.anyen_wishes set status = 'approved', updated_at = now() where user_id = v_uid;
    v_res := 'awarded';
   exception when unique_violation then v_res := 'has_gift';
   end;
  end if;
 end if;
 return public.anyen_my_wish() || jsonb_build_object('gift', v_res);
end $$;

-- ---------- kho quà (admin và nhà tài trợ đã duyệt) ----------
-- p_quantity: số quà CÒN trong kho (nhà tài trợ tự điền số mới khi tăng hoặc giảm). Tổng = đã tặng + còn lại.
-- p_for: 'langyen' (kho Làng Yên, chỉ admin) hoặc 'sponsor' (kho của nhà tài trợ đang đăng nhập). Bỏ trống: admin thì Làng Yên, còn lại là nhà tài trợ.
--   'sponsor:<mã nhà tài trợ>': admin gốc nhập quà thay cho một nhà tài trợ (05/12/2026). Quà đứng tên nhà tài trợ, nhà tài trợ vẫn tự sửa được.
-- Quyền sửa, xoá: quà Làng Yên thì admin; quà của nhà tài trợ thì chính nhà tài trợ đó hoặc admin gốc (admin thường chỉ xem).
create or replace function public.anyen_gift_can_edit(p_sponsor uuid, p_created_by uuid) returns boolean language sql stable security definer set search_path to ''
as $$ select coalesce(case when p_sponsor is null then public.anyen_is_admin() or p_created_by = auth.uid()
  else public.anyen_is_root_admin() or p_sponsor = public.anyen_my_sponsor_id() or p_created_by = auth.uid() end, false) $$;
drop function if exists public.anyen_gift_stock_save(uuid,text,text,text,text,int,text);
create or replace function public.anyen_gift_stock_save(p_id uuid, p_name text, p_emoji text, p_desc text, p_redeem text, p_quantity int, p_codes text default null, p_kind text default 'product', p_for text default null)
 returns jsonb language plpgsql security definer set search_path to ''
as $$
declare v_admin boolean := public.anyen_is_admin(); v_sp uuid := public.anyen_my_sponsor_id(); v_giver text; v_row public.anyen_gift_stock; v_used int;
 v_q int := least(greatest(coalesce(p_quantity,0),0),10000); c text; v_n int := 0; v_for text; v_kind text := coalesce(nullif(p_kind,''),'product');
begin
 if v_kind not in ('voucher','product','service','other') then v_kind := 'other'; end if;
 v_for := coalesce(nullif(p_for,''), case when v_admin then 'langyen' else 'sponsor' end);
 if v_for like 'sponsor:%' then
  -- admin gốc nhập quà vào kho của một nhà tài trợ
  if not public.anyen_is_root_admin() then raise exception 'Chỉ admin gốc mới nhập được quà cho nhà tài trợ'; end if;
  begin v_sp := substr(v_for, 9)::uuid; exception when others then raise exception 'Không tìm thấy nhà tài trợ'; end;
  if not exists(select 1 from public.anyen_sponsors where user_id = v_sp and status in ('approved','pending')) then raise exception 'Không tìm thấy nhà tài trợ'; end if;
  v_for := 'sponsor';
 end if;
 if v_for = 'langyen' and not v_admin then raise exception 'Chỉ admin mới nhập được quà vào kho Làng Yên'; end if;
 if v_for = 'sponsor' and v_sp is null then raise exception 'Chỉ nhà tài trợ đã duyệt mới nhập được quà'; end if;
 if p_id is null then
  if v_for = 'sponsor' then select org_name into v_giver from public.anyen_sponsors where user_id = v_sp; else v_giver := 'Ông già Noel'; end if;
  insert into public.anyen_gift_stock(created_by,sponsor_id,giver,name,emoji,description,redeem,quantity,remaining,kind)
   values (auth.uid(), case when v_for = 'sponsor' then v_sp end, v_giver, left(btrim(coalesce(p_name,'')),80), left(coalesce(nullif(btrim(p_emoji),''),'🎁'),8),
     left(nullif(btrim(coalesce(p_desc,'')),''),300), left(nullif(btrim(coalesce(p_redeem,'')),''),600), v_q, v_q, v_kind) returning * into v_row;
 else
  select * into v_row from public.anyen_gift_stock where id = p_id for update;
  if v_row.id is null or not v_row.active then raise exception 'Không tìm thấy món quà'; end if;
  if not public.anyen_gift_can_edit(v_row.sponsor_id, v_row.created_by) then raise exception 'Không có quyền sửa món quà này'; end if;
  v_used := v_row.quantity - v_row.remaining;
  update public.anyen_gift_stock set name = left(btrim(coalesce(p_name,'')),80), emoji = left(coalesce(nullif(btrim(p_emoji),''),'🎁'),8),
   description = left(nullif(btrim(coalesce(p_desc,'')),''),300), redeem = left(nullif(btrim(coalesce(p_redeem,'')),''),600), kind = v_kind,
   quantity = v_used + v_q, remaining = v_q, updated_at = now() where id = p_id returning * into v_row;
 end if;
 if p_codes is not null then
  for c in select btrim(x) from unnest(string_to_array(p_codes, E'\n')) x loop
   if c <> '' and v_n < 2000 then insert into public.anyen_gift_codes(stock_id, code) values (v_row.id, left(c,120)); v_n := v_n + 1; end if;
  end loop;
 end if;
 return to_jsonb(v_row);
end $$;

create or replace function public.anyen_gift_stock_hide(p_id uuid) returns void language plpgsql security definer set search_path to ''
as $$
begin
 update public.anyen_gift_stock set active = false, remaining = 0, quantity = quantity - remaining, updated_at = now() where id = p_id and public.anyen_gift_can_edit(sponsor_id, created_by);
 if not found then raise exception 'Không có quyền hoặc không tìm thấy món quà'; end if;
 -- xoá món quà là hết chương trình: quà chưa nhận tự rời Túi An Yên của người chơi
 update public.anyen_gift_awards set status = 'cancelled', cancelled_at = now() where stock_id = p_id and status = 'pending';
end $$;

-- p_scope 'sponsor': chỉ kho của nhà tài trợ đang đăng nhập (dùng ở trang cá nhân, kể cả khi người đó cũng là admin)
drop function if exists public.anyen_gift_stock_list();
create or replace function public.anyen_gift_stock_list(p_scope text default null) returns jsonb language plpgsql stable security definer set search_path to ''
as $$
declare v_admin boolean := public.anyen_is_admin(); v_sp uuid := public.anyen_my_sponsor_id();
begin
 if not v_admin and v_sp is null then raise exception 'Không có quyền'; end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'giver',s.giver,'name',s.name,'emoji',s.emoji,'kind',s.kind,'sponsor_id',s.sponsor_id,'description',s.description,'redeem',s.redeem,
   'quantity',s.quantity,'remaining',s.remaining,'mine',(s.created_by = auth.uid() or (v_sp is not null and s.sponsor_id = v_sp)),'can_edit',public.anyen_gift_can_edit(s.sponsor_id, s.created_by),'sponsor',s.sponsor_id is not null,'active',s.active,
   'pending',(select count(*) from public.anyen_gift_awards a where a.stock_id = s.id and a.status = 'pending'),
   'opened',(select count(*) from public.anyen_gift_awards a where a.stock_id = s.id and a.status = 'opened'),
   'returned',(select count(*) from public.anyen_gift_awards a where a.stock_id = s.id and a.status = 'returned'),
   'codes_free',(select count(*) from public.anyen_gift_codes c where c.stock_id = s.id and c.award_id is null)) order by (s.sponsor_id is not null), s.giver, s.created_at)
  from public.anyen_gift_stock s where (s.active or exists(select 1 from public.anyen_gift_awards a where a.stock_id = s.id and a.status in ('pending','opened'))) and (case when p_scope = 'sponsor' then s.sponsor_id = v_sp else (v_admin or s.created_by = auth.uid() or (v_sp is not null and s.sponsor_id = v_sp)) end)),'[]'::jsonb);
end $$;

-- ---------- admin: đọc điều ước ----------
create or replace function public.anyen_admin_list_wishes(p_filter text default 'pending') returns jsonb language plpgsql stable security definer set search_path to ''
as $$
begin
 if not public.anyen_is_admin() then raise exception 'Không có quyền'; end if;
 return coalesce((select jsonb_agg(x order by x.updated_at) from (
  select w.user_id, w.email, p.display_name, w.wish, w.topic, w.status, w.updated_at,
   (select jsonb_build_object('gift',a.gift_emoji||' '||a.gift_name,'status',a.status,'giver',a.giver) from public.anyen_gift_awards a
     where lower(a.email) = lower(w.email) and a.giver_key = 'langyen' and a.status in ('pending','opened') limit 1) as holding
  from public.anyen_wishes w left join public.anyen_profiles p on p.id = w.user_id
  where p_filter = 'all' or w.status = p_filter limit 500) x),'[]'::jsonb);
end $$;

create or replace function public.anyen_admin_decline_wish(p_user uuid) returns void language plpgsql security definer set search_path to ''
as $$
begin
 if not public.anyen_is_admin() then raise exception 'Không có quyền'; end if;
 update public.anyen_wishes set status = 'declined', updated_at = now() where user_id = p_user;
end $$;

-- ---------- nhà tài trợ: người đã tham gia hoạt động ở gian ----------
create or replace function public.anyen_booth_visit(p_booth text) returns boolean language plpgsql security definer set search_path to ''
as $$
begin
 if auth.uid() is null or public.anyen_my_email() is null then return false; end if;
 if p_booth not in ('candle','rice','ocdao','pines','pottery') then return false; end if;
 insert into public.anyen_booth_visits(booth,user_id) values (p_booth, auth.uid()) on conflict do nothing;
 return true;
end $$;

create or replace function public.anyen_sponsor_list_visitors() returns jsonb language plpgsql stable security definer set search_path to ''
as $$
declare v_booth text; v_admin boolean := public.anyen_is_admin();
begin
 select booth into v_booth from public.anyen_sponsors where user_id = auth.uid() and status = 'approved';
 if v_booth is null and not v_admin then raise exception 'Gian hàng chưa được gắn với tài khoản nhà tài trợ này'; end if;
 return coalesce((select jsonb_agg(jsonb_build_object('user_id',v.user_id,'booth',v.booth,'name',coalesce(p.display_name,'Người Yên'),'at',v.at,
   'has_gift',exists(select 1 from public.anyen_gift_awards a where a.user_id = v.user_id and a.status in ('pending','opened'))) order by v.at)
  from public.anyen_booth_visits v left join public.anyen_profiles p on p.id = v.user_id
  where (v_booth is not null and v.booth = v_booth) or (v_booth is null and v_admin)),'[]'::jsonb);
end $$;

-- ---------- trao quà ----------
create or replace function public.anyen_award_gift(p_user uuid, p_stock uuid, p_message text default null) returns jsonb language plpgsql security definer set search_path to ''
as $$
declare v_admin boolean := public.anyen_is_admin(); v_sp uuid := public.anyen_my_sponsor_id(); s public.anyen_gift_stock; v_email text; v_src text; v_booth text; v_code text; v_cid uuid; v_aid uuid;
begin
 if not public.anyen_xmas_gift_open() then raise exception 'Mùa quà Giáng sinh đã khép lại'; end if;
 select * into s from public.anyen_gift_stock where id = p_stock and active for update;
 if s.id is null then raise exception 'Không tìm thấy món quà'; end if;
 if not v_admin and s.created_by <> auth.uid() and s.sponsor_id is distinct from v_sp then raise exception 'Chỉ trao được quà trong kho của bạn'; end if;
 if s.remaining <= 0 then raise exception 'Món quà này đã hết'; end if;
 select lower(email) into v_email from public.anyen_profiles where id = p_user;
 if v_email is null then select lower(email) into v_email from public.anyen_wishes where user_id = p_user; end if;
 if v_email is null then raise exception 'Người này chưa có email nên chưa nhận quà được'; end if;
 if exists(select 1 from public.anyen_gift_awards where lower(email) = v_email and giver_key = coalesce(s.sponsor_id::text,'langyen') and status in ('pending','opened')) then raise exception 'Người này đã có một món quà từ %', case when s.sponsor_id is null then 'Làng Yên' else s.giver end; end if;
 if v_admin and s.sponsor_id is null and exists(select 1 from public.anyen_wishes where user_id = p_user) then v_src := 'wish';
 else
  select booth into v_booth from public.anyen_sponsors where user_id = auth.uid() and status = 'approved';
  if not v_admin and (v_booth is null or not exists(select 1 from public.anyen_booth_visits where user_id = p_user and booth = v_booth)) then raise exception 'Người này chưa tham gia hoạt động ở gian của bạn'; end if;
  v_src := 'sponsor';
 end if;
 select id, code into v_cid, v_code from public.anyen_gift_codes where stock_id = s.id and award_id is null order by id limit 1 for update skip locked;
 insert into public.anyen_gift_awards(user_id,email,stock_id,source,giver,gift_name,gift_emoji,gift_desc,redeem,code,message,created_by,giver_key)
  values (p_user, v_email, s.id, v_src, s.giver, s.name, s.emoji, s.description, s.redeem, v_code, left(nullif(btrim(coalesce(p_message,'')),''),300), auth.uid(), coalesce(s.sponsor_id::text,'langyen')) returning id into v_aid;
 if v_cid is not null then update public.anyen_gift_codes set award_id = v_aid where id = v_cid; end if;
 update public.anyen_gift_stock set remaining = remaining - 1, updated_at = now() where id = s.id;
 if v_src = 'wish' then update public.anyen_wishes set status = 'approved', updated_at = now() where user_id = p_user; end if;
 return jsonb_build_object('award_id',v_aid,'email',v_email);
end $$;

-- ---------- người chơi: quà của mình ----------
create or replace function public.anyen_my_gifts() returns jsonb language sql stable security definer set search_path to ''
as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',a.id,'giver',a.giver,'name',a.gift_name,'emoji',a.gift_emoji,'description',a.gift_desc,'message',a.message,
   'status',a.status,'source',a.source,'created_at',a.created_at,'shown',a.shown_at is not null,'opened_at',a.opened_at,'emailed',a.emailed_at is not null,
   'approved',a.approved_at is not null,'approved_at',a.approved_at,
   -- mã và cách nhận quà chỉ hiện khi đã nhận và đã được duyệt; cách nhận lấy theo kho quà hiện tại (nhà tài trợ sửa thì người nhận thấy bản mới)
   'redeem',case when a.status = 'opened' and a.approved_at is not null then coalesce(st.redeem, a.redeem) end,
   'code',case when a.status = 'opened' and a.approved_at is not null then a.code end) order by a.created_at desc),'[]'::jsonb)
 from public.anyen_gift_awards a left join public.anyen_gift_stock st on st.id = a.stock_id where a.user_id = auth.uid() and a.status in ('pending','opened');
$$;

create or replace function public.anyen_gift_mark_shown(p_id uuid) returns void language sql security definer set search_path to ''
as $$ update public.anyen_gift_awards set shown_at = coalesce(shown_at, now()) where id = p_id and user_id = auth.uid() $$;

create or replace function public.anyen_open_gift(p_id uuid) returns jsonb language plpgsql security definer set search_path to ''
as $$
begin
 update public.anyen_gift_awards set status = 'opened', opened_at = now(), shown_at = coalesce(shown_at, now())
  where id = p_id and user_id = auth.uid() and status = 'pending' and approved_at is not null; -- quà chưa duyệt nằm yên trong Túi An Yên
 return (select x from jsonb_array_elements(public.anyen_my_gifts()) x where x->>'id' = p_id::text);
end $$;

create or replace function public.anyen_return_gift(p_id uuid) returns boolean language plpgsql security definer set search_path to ''
as $$
declare v_stock uuid; v_src text;
begin
 update public.anyen_gift_awards set status = 'returned', returned_at = now() where id = p_id and user_id = auth.uid() and status = 'pending' returning stock_id, source into v_stock, v_src;
 if not found then return false; end if;
 update public.anyen_gift_codes set award_id = null where award_id = p_id;
 if v_stock is not null then update public.anyen_gift_stock set remaining = least(quantity, remaining + 1), updated_at = now() where id = v_stock; end if;
 if v_src = 'wish' then update public.anyen_wishes set status = 'pending', updated_at = now() where user_id = auth.uid() and status = 'approved'; end if;
 return true;
end $$;

-- quyền gọi hàm
revoke execute on function public.anyen_gift_can_edit(uuid,uuid) from public, anon;
grant execute on function public.anyen_gift_can_edit(uuid,uuid) to authenticated;
revoke execute on function public.anyen_xmas_wish_open(), public.anyen_xmas_gift_open(), public.anyen_my_email(), public.anyen_my_sponsor_id(),
 public.anyen_my_wish(), public.anyen_save_wish(text,text), public.anyen_gift_stock_save(uuid,text,text,text,text,int,text,text,text), public.anyen_gift_stock_hide(uuid),
 public.anyen_gift_stock_list(text), public.anyen_admin_list_wishes(text), public.anyen_admin_decline_wish(uuid), public.anyen_booth_visit(text),
 public.anyen_sponsor_list_visitors(), public.anyen_award_gift(uuid,uuid,text), public.anyen_my_gifts(), public.anyen_gift_mark_shown(uuid),
 public.anyen_open_gift(uuid), public.anyen_return_gift(uuid) from public, anon;
grant execute on function public.anyen_my_wish(), public.anyen_save_wish(text,text), public.anyen_gift_stock_save(uuid,text,text,text,text,int,text,text,text), public.anyen_gift_stock_hide(uuid),
 public.anyen_gift_stock_list(text), public.anyen_admin_list_wishes(text), public.anyen_admin_decline_wish(uuid), public.anyen_booth_visit(text),
 public.anyen_sponsor_list_visitors(), public.anyen_award_gift(uuid,uuid,text), public.anyen_my_gifts(), public.anyen_gift_mark_shown(uuid),
 public.anyen_open_gift(uuid), public.anyen_return_gift(uuid), public.anyen_xmas_wish_open(), public.anyen_xmas_gift_open(), public.anyen_my_email(), public.anyen_my_sponsor_id() to authenticated;

-- admin gắn gian hàng cho nhà tài trợ (candle: Ann Candle, rice: MsSlim, ocdao: Ốc đảo cảm xúc, pines: PINES, pottery: Halan Cham)
create or replace function public.anyen_admin_set_sponsor_booth(p_user uuid, p_booth text) returns void language plpgsql security definer set search_path to ''
as $$
begin
 if not public.anyen_is_admin() then raise exception 'Không có quyền'; end if;
 update public.anyen_sponsors set booth = nullif(p_booth,''), updated_at = now() where user_id = p_user;
end $$;
revoke execute on function public.anyen_admin_set_sponsor_booth(uuid,text) from public, anon;
grant execute on function public.anyen_admin_set_sponsor_booth(uuid,text) to authenticated;

-- admin xem gian hàng đã gắn cho từng nhà tài trợ: { user_id: booth }
create or replace function public.anyen_admin_sponsor_booths() returns jsonb language plpgsql stable security definer set search_path to ''
as $$
begin
 if not public.anyen_is_admin() then raise exception 'Không có quyền'; end if;
 return coalesce((select jsonb_object_agg(user_id, booth) from public.anyen_sponsors where booth is not null),'{}'::jsonb);
end $$;
revoke execute on function public.anyen_admin_sponsor_booths() from public, anon;
grant execute on function public.anyen_admin_sponsor_booths() to authenticated;

-- =====================================================================
-- Phần 2 (29/11): thông tin nhà tài trợ, danh sách nhận quà, tự trao quà ở gian, thư mời theo mùa
-- =====================================================================

-- Trang nhà tài trợ: "vài dòng ngắn gọn" (tagline) và "thông tin chi tiết" (intro, đã có). Làng Yên tự gán lúc đầu, nhà tài trợ tự sửa.
alter table public.anyen_sponsors add column if not exists tagline text;
alter table public.anyen_sponsors drop constraint if exists anyen_sponsors_tagline;
alter table public.anyen_sponsors add constraint anyen_sponsors_tagline check (tagline is null or char_length(tagline) <= 200);
create or replace function public.anyen_sponsor_defaults() returns trigger language plpgsql set search_path to '' as $$
begin
 if new.tagline is null or btrim(new.tagline) = '' then new.tagline := new.org_name || ' đồng hành cùng Làng Yên trong chương trình Giáng sinh an lành 2026.'; end if;
 if new.intro is null or btrim(new.intro) = '' then new.intro := new.org_name || ' gửi tặng người chơi Làng Yên những món quà nhỏ, như một lời chúc an yên cho mùa Giáng sinh này. Ghé gian hàng của ' || new.org_name || ' ở Hội Chợ Giáng Sinh Xứ Yên để tham gia hoạt động và nhận quà.'; end if;
 return new;
end $$;
drop trigger if exists anyen_sponsor_defaults on public.anyen_sponsors;
create trigger anyen_sponsor_defaults before insert or update of org_name, tagline, intro on public.anyen_sponsors for each row execute function public.anyen_sponsor_defaults();
update public.anyen_sponsors set tagline = tagline where tagline is null or intro is null or btrim(intro) = '';

create or replace function public.anyen_sponsor_save_profile(p_tagline text, p_intro text) returns jsonb language plpgsql security definer set search_path to ''
as $$
begin
 update public.anyen_sponsors set tagline = left(nullif(btrim(coalesce(p_tagline,'')),''),200), intro = left(nullif(btrim(coalesce(p_intro,'')),''),1200), updated_at = now()
  where user_id = auth.uid() and status in ('pending','approved');
 if not found then raise exception 'Chưa có tài khoản nhà tài trợ'; end if;
 return (select jsonb_build_object('tagline',tagline,'intro',intro) from public.anyen_sponsors where user_id = auth.uid());
end $$;

-- công khai (khu Bạn đồng hành, gian hàng): tên, web, gian, vài dòng ngắn gọn và thông tin chi tiết
create or replace function public.anyen_list_sponsors_info() returns jsonb language sql stable security definer set search_path to ''
as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',s.user_id,'name',s.org_name,'website',s.website,'booth',s.booth,'tagline',s.tagline,'intro',s.intro) order by s.reviewed_at nulls last, s.created_at),'[]'::jsonb)
 from public.anyen_sponsors s where s.status = 'approved';
$$;

-- Danh sách người đã được tặng một món quà (admin, hoặc người tạo món quà).
-- Trạng thái: pending = chưa nhận (đang trong Túi An Yên), opened = đã nhận (rời túi, báo ở trang Tài khoản), returned = đã trả lại.
create or replace function public.anyen_gift_recipients(p_stock uuid) returns jsonb language plpgsql stable security definer set search_path to ''
as $$
declare v_admin boolean := public.anyen_is_admin(); s public.anyen_gift_stock;
begin
 select * into s from public.anyen_gift_stock where id = p_stock;
 if s.id is null or not (v_admin or s.created_by = auth.uid() or (s.sponsor_id is not null and s.sponsor_id = public.anyen_my_sponsor_id())) then raise exception 'Không có quyền'; end if;
 -- nhà tài trợ chỉ thấy tên người chơi, không thấy email; admin thấy cả email
 return coalesce((select jsonb_agg(jsonb_build_object(
   'name', coalesce(nullif(btrim(p.display_name),''),'Người Yên'), 'email', case when v_admin then a.email end,
   'status', a.status, 'code', case when v_admin or a.status = 'opened' then a.code end,
   'given_at', a.created_at, 'opened_at', a.opened_at, 'emailed_at', a.emailed_at, 'approved', a.approved_at is not null, 'ended_at', coalesce(a.returned_at, a.cancelled_at)) order by a.created_at)
  from public.anyen_gift_awards a left join public.anyen_profiles p on p.id = a.user_id where a.stock_id = p_stock),'[]'::jsonb);
end $$;

-- Admin: tổng quan quà của từng nhà tài trợ
create or replace function public.anyen_admin_sponsor_gift_summary() returns jsonb language plpgsql stable security definer set search_path to ''
as $$
begin
 if not public.anyen_is_admin() then raise exception 'Không có quyền'; end if;
 return coalesce((select jsonb_object_agg(x.sponsor_id, jsonb_build_object('items',x.items,'remaining',x.remaining,'pending',x.pending,'opened',x.opened)) from (
  select s.sponsor_id, count(*) filter (where s.active) items, coalesce(sum(s.remaining) filter (where s.active),0) remaining,
   (select count(*) from public.anyen_gift_awards a join public.anyen_gift_stock t on t.id = a.stock_id where t.sponsor_id = s.sponsor_id and a.status = 'pending') pending,
   (select count(*) from public.anyen_gift_awards a join public.anyen_gift_stock t on t.id = a.stock_id where t.sponsor_id = s.sponsor_id and a.status = 'opened') opened
  from public.anyen_gift_stock s where s.sponsor_id is not null group by s.sponsor_id) x),'{}'::jsonb);
end $$;

-- Người chơi làm trọn hoạt động ở gian: ghi nhận, rồi tự trao một món từ kho của nhà tài trợ gắn với gian đó,
-- nếu email chưa giữ món quà nào (mỗi email một món, dù từ nhà tài trợ hay Làng Yên).
create or replace function public.anyen_booth_complete(p_booth text) returns jsonb language plpgsql security definer set search_path to ''
as $$
declare v_uid uuid := auth.uid(); v_email text := public.anyen_my_email(); v_sp public.anyen_sponsors; s public.anyen_gift_stock; v_code text; v_cid uuid; v_aid uuid; v_n int;
begin
 if coalesce(p_booth,'') !~ '^[a-z]{2,20}$' then return jsonb_build_object('status','no_booth'); end if;
 if v_uid is null or v_email is null then return jsonb_build_object('status','login'); end if;
 begin insert into public.anyen_booth_visits(booth,user_id) values (p_booth, v_uid) on conflict do nothing;
 exception when check_violation then return jsonb_build_object('status','no_booth'); end;
 -- gian PINES: viết đủ 3 chiếc lá mới có quà (bảng câu trả lời ở supabase_booth_answers.sql)
 if p_booth = 'pines' and to_regclass('public.anyen_booth_answers') is not null then
  execute 'select count(*) from public.anyen_booth_answers where booth = $1 and user_id = $2' into v_n using p_booth, v_uid;
  if v_n < 3 then return jsonb_build_object('status','need_more','count',v_n); end if;
 end if;
 if not public.anyen_xmas_gift_open() then return jsonb_build_object('status','closed'); end if;
 select * into v_sp from public.anyen_sponsors where booth = p_booth and status = 'approved' limit 1;
 if v_sp.user_id is null then return jsonb_build_object('status','no_stock'); end if;
 if exists(select 1 from public.anyen_gift_awards where lower(email) = v_email and giver_key = v_sp.user_id::text and status in ('pending','opened')) then return jsonb_build_object('status','has_gift'); end if;
 select * into s from public.anyen_gift_stock where sponsor_id = v_sp.user_id and active and remaining > 0 order by created_at limit 1 for update skip locked;
 if s.id is null then return jsonb_build_object('status','no_stock'); end if;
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

-- Thư mời nhà tài trợ theo mùa: admin sửa nội dung, Edge Function send-sponsor-invite gửi từ noreply@anyen.space
create table if not exists public.anyen_gift_campaign (
  id text primary key,
  title text not null,
  subject text not null,
  body text not null,
  link text not null default 'https://anyen.space/dong-hanh-giang-sinh.html',
  active boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid,
  constraint anyen_gift_campaign_len check (char_length(title) <= 120 and char_length(subject) <= 200 and char_length(body) <= 6000 and link ~ '^https://')
);
create table if not exists public.anyen_sponsor_invite_log (
  id bigint generated always as identity primary key,
  email text not null,
  campaign text not null,
  sent_by uuid,
  sent_at timestamptz not null default now(),
  ok boolean not null default true,
  error text
);
alter table public.anyen_gift_campaign enable row level security;
alter table public.anyen_sponsor_invite_log enable row level security;
revoke all on public.anyen_gift_campaign, public.anyen_sponsor_invite_log from anon, authenticated;
insert into public.anyen_gift_campaign(id,title,subject,body) values ('giang-sinh-2026','Giáng sinh an lành 2026',
 'Một món quà nhỏ cho Giáng sinh an lành ở Xứ Yên · Làng Yên',
 'Kính gửi Quý thương hiệu,

Giáng sinh này, Làng Yên mở cửa Xứ Yên: một làng tuyết nhỏ dưới cực quang, có Cây Thông Ước Nguyện, lều kính bên hồ băng và một ngôi chùa yên tĩnh giữa rừng thông. Người ta ghé vào để thở chậm vài phút và gửi một điều ước cho chính mình.

Chúng tôi mong Quý thương hiệu cùng góp một món quà nhỏ cho những người đã dành thời gian chăm sóc bản thân. Quý thương hiệu có một gian hàng ở Hội Chợ Giáng Sinh quanh cây thông và một nút riêng trên trang chính. Ai ghé gian và làm trọn một hoạt động nhỏ sẽ nhận quà của Quý thương hiệu, rồi mang nó về đời thực.

Quý thương hiệu tự quản lý kho quà: sản phẩm, e-voucher hay dịch vụ, bao nhiêu tuỳ ý. Người nhận thấy thông tin quà và cách nhận ngay trong trang Tài khoản trên Làng Yên; Làng Yên không chia sẻ thông tin cá nhân của người nhận.

Lời mời chỉ cho Giáng sinh 2026, không ràng buộc dài hạn. Quà không cần lớn: một gói trà ngon cũng đủ làm một buổi tối dịu lại.

Trân trọng,
Làng Yên')
on conflict (id) do nothing;

create or replace function public.anyen_admin_get_campaign() returns jsonb language plpgsql stable security definer set search_path to ''
as $$
begin
 if not public.anyen_is_admin() then raise exception 'Không có quyền'; end if;
 return (select to_jsonb(c) - 'updated_by' from public.anyen_gift_campaign c where c.active order by c.updated_at desc limit 1);
end $$;
create or replace function public.anyen_admin_save_campaign(p_id text, p_title text, p_subject text, p_body text, p_link text) returns jsonb language plpgsql security definer set search_path to ''
as $$
begin
 if not public.anyen_is_admin() then raise exception 'Không có quyền'; end if;
 update public.anyen_gift_campaign set active = false where id <> p_id;
 insert into public.anyen_gift_campaign(id,title,subject,body,link,active,updated_by) values (left(btrim(p_id),60), btrim(p_title), btrim(p_subject), btrim(p_body), btrim(p_link), true, auth.uid())
 on conflict (id) do update set title = excluded.title, subject = excluded.subject, body = excluded.body, link = excluded.link, active = true, updated_at = now(), updated_by = auth.uid();
 perform public.anyen_admin_log_add('campaign_save', p_id, '{}'::jsonb);
 return public.anyen_admin_get_campaign();
end $$;
-- lần gửi thư mời gần nhất cho từng email
create or replace function public.anyen_admin_invite_log() returns jsonb language plpgsql stable security definer set search_path to ''
as $$
begin
 if not public.anyen_is_admin() then raise exception 'Không có quyền'; end if;
 return coalesce((select jsonb_object_agg(email, at) from (select lower(email) email, max(sent_at) at from public.anyen_sponsor_invite_log where ok group by lower(email)) x),'{}'::jsonb);
end $$;

revoke execute on function public.anyen_sponsor_save_profile(text,text), public.anyen_list_sponsors_info(), public.anyen_gift_recipients(uuid),
 public.anyen_admin_sponsor_gift_summary(), public.anyen_booth_complete(text), public.anyen_admin_get_campaign(),
 public.anyen_admin_save_campaign(text,text,text,text,text), public.anyen_admin_invite_log(), public.anyen_sponsor_defaults() from public, anon;
grant execute on function public.anyen_sponsor_save_profile(text,text), public.anyen_gift_recipients(uuid),
 public.anyen_admin_sponsor_gift_summary(), public.anyen_booth_complete(text), public.anyen_admin_get_campaign(),
 public.anyen_admin_save_campaign(text,text,text,text,text), public.anyen_admin_invite_log() to authenticated;
grant execute on function public.anyen_list_sponsors_info() to anon, authenticated;

-- =====================================================================
-- Phần 3 (05/12/2026): nhà tài trợ duyệt quà người chơi nhận ở gian
-- =====================================================================
-- Quy tắc (05/12/2026): mỗi tài khoản một quà từ mỗi nhà tài trợ và một quà từ Làng Yên. Quà nhận ở gian nằm trong Túi An Yên chờ duyệt;
-- duyệt xong quà tự rời túi sang thẻ Thông báo nhận quà (trang Tài khoản) kèm mã và cách nhận. Mọi quà đều về Túi An Yên và đều qua duyệt,
-- kể cả quà Làng Yên admin trao theo ước nguyện và quà nhà tài trợ tự tay trao.
-- Danh sách quà đang chờ duyệt: nhà tài trợ thấy quà của kho mình, admin (cả admin thường) thấy mọi quà: Làng Yên và mọi nhà tài trợ. Chỉ tên hiển thị, không email.
create or replace function public.anyen_gift_approvals() returns jsonb language plpgsql stable security definer set search_path to ''
as $$
declare v_root boolean := public.anyen_is_admin(); v_sp uuid := public.anyen_my_sponsor_id();
begin
 if not v_root and v_sp is null then raise exception 'Không có quyền'; end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'name',coalesce(nullif(btrim(p.display_name),''),'Người Yên'),'gift',a.gift_emoji||' '||a.gift_name,
   'giver',a.giver,'status',a.status,'given_at',a.created_at,'opened_at',a.opened_at) order by a.created_at)
  from public.anyen_gift_awards a join public.anyen_gift_stock s on s.id = a.stock_id left join public.anyen_profiles p on p.id = a.user_id
  where a.approved_at is null and a.status in ('pending','opened') and (v_root or (s.sponsor_id is not null and s.sponsor_id = v_sp))),'[]'::jsonb);
end $$;

-- Duyệt (p_ok = true) hoặc không duyệt (p_ok = false: quà rời Túi An Yên, trả về kho, mã được dùng lại). Trả về số quà đã xử lý.
create or replace function public.anyen_gift_approve(p_ids uuid[], p_ok boolean default true) returns int language plpgsql security definer set search_path to ''
as $$
declare r record; v_n int := 0;
begin
 for r in select a.id, a.stock_id from public.anyen_gift_awards a join public.anyen_gift_stock s on s.id = a.stock_id
   where a.id = any(coalesce(p_ids,'{}')) and a.approved_at is null and a.status in ('pending','opened') and (public.anyen_is_admin() or public.anyen_gift_can_edit(s.sponsor_id, s.created_by))
   for update of a loop
  if coalesce(p_ok,true) then
   -- duyệt: quà rời Túi An Yên, sang thẻ Thông báo nhận quà
   update public.anyen_gift_awards set approved_at = now(), approved_by = auth.uid(), status = 'opened', opened_at = coalesce(opened_at, now()) where id = r.id;
  else
   update public.anyen_gift_awards set status = 'cancelled', cancelled_at = now() where id = r.id;
   -- quà theo ước nguyện không được duyệt: điều ước thành 'declined', không tự nhận quà Làng Yên nữa
   update public.anyen_wishes w set status = 'declined', updated_at = now() from public.anyen_gift_awards a where a.id = r.id and a.source = 'wish' and w.user_id = a.user_id;
   update public.anyen_gift_codes set award_id = null where award_id = r.id;
   update public.anyen_gift_stock set remaining = least(quantity, remaining + 1), updated_at = now() where id = r.stock_id and active;
  end if;
  v_n := v_n + 1;
 end loop;
 return v_n;
end $$;

revoke execute on function public.anyen_gift_approvals(), public.anyen_gift_approve(uuid[],boolean) from public, anon;
grant execute on function public.anyen_gift_approvals(), public.anyen_gift_approve(uuid[],boolean) to authenticated;
