-- LÀNG YÊN · Cây thông lời chúc (Xứ Yên, Giáng sinh 2026): lời chúc người chơi gửi tới người mình thương, tập hợp về trang admin.
-- Cần chạy supabase_accounts.sql trước (có anyen_is_admin, anyen_profiles). Dán toàn bộ vào Supabase → SQL Editor → Run. Chạy lại nhiều lần vẫn an toàn.
-- Bảng bật RLS, không có policy: chỉ đọc ghi qua hàm security definer. Chỉ admin xem được danh sách.
-- Người gửi: lưu tài khoản (nếu đăng nhập bằng email thì có email để liên hệ), tên hiển thị trong game.

create table if not exists public.anyen_greetings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text,
  name text,
  pick text not null,
  to_name text,
  message text,
  starred boolean not null default false,
  created_at timestamptz not null default now(),
  constraint anyen_greetings_pick check (char_length(pick) between 1 and 40),
  constraint anyen_greetings_to check (to_name is null or char_length(to_name) <= 30),
  constraint anyen_greetings_msg check (message is null or char_length(message) <= 80),
  constraint anyen_greetings_name check (name is null or char_length(name) <= 40)
);
create index if not exists anyen_greetings_user on public.anyen_greetings (user_id, created_at desc);
create index if not exists anyen_greetings_time on public.anyen_greetings (created_at desc);
alter table public.anyen_greetings enable row level security;
revoke all on public.anyen_greetings from public, anon, authenticated;

-- người chơi gửi một lời chúc (mỗi tài khoản tối đa 30 lời chúc mỗi ngày)
create or replace function public.anyen_save_greeting(p_pick text, p_to text default null, p_message text default null, p_name text default null) returns uuid
language plpgsql security definer set search_path to ''
as $$
declare v_uid uuid := auth.uid(); v_pick text := left(btrim(coalesce(p_pick,'')),40); v_id uuid; v_n int;
begin
 if v_uid is null then raise exception 'Cần phiên đăng nhập'; end if;
 if v_pick = '' then raise exception 'Hãy chọn một lời chúc'; end if;
 select count(*) into v_n from public.anyen_greetings where user_id = v_uid and created_at > now() - interval '1 day';
 if v_n >= 30 then raise exception 'Hôm nay bạn đã gửi nhiều lời chúc rồi'; end if;
 insert into public.anyen_greetings(user_id,email,name,pick,to_name,message)
 values (v_uid,
  case when coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then null else nullif(lower(auth.jwt()->>'email'),'') end,
  left(nullif(btrim(coalesce(p_name,'')),''),40), v_pick,
  left(nullif(btrim(coalesce(p_to,'')),''),30), left(nullif(btrim(coalesce(p_message,'')),''),80))
 returning id into v_id;
 return v_id;
end $$;

-- admin: danh sách lời chúc, mới nhất trước; p_starred = true chỉ lấy lời chúc đã đánh dấu
create or replace function public.anyen_admin_list_greetings(p_starred boolean default false, p_limit int default 500) returns jsonb
language plpgsql stable security definer set search_path to ''
as $$
begin
 if not public.anyen_is_admin() then raise exception 'Không có quyền'; end if;
 return coalesce((select jsonb_agg(x order by x.created_at desc) from (
  select g.id, g.user_id, coalesce(g.email, u.email) as email, p.display_name, g.name, g.pick, g.to_name, g.message, g.starred, g.created_at
  from public.anyen_greetings g
  left join public.anyen_profiles p on p.id = g.user_id
  left join auth.users u on u.id = g.user_id and coalesce(u.is_anonymous,false) = false
  where not coalesce(p_starred,false) or g.starred
  order by g.created_at desc limit greatest(1,least(coalesce(p_limit,500),2000))) x),'[]'::jsonb);
end $$;

-- admin: đánh dấu / bỏ đánh dấu lời chúc để chọn trao quà
create or replace function public.anyen_admin_star_greeting(p_id uuid, p_on boolean) returns void
language plpgsql security definer set search_path to ''
as $$
begin
 if not public.anyen_is_admin() then raise exception 'Không có quyền'; end if;
 update public.anyen_greetings set starred = coalesce(p_on,false) where id = p_id;
end $$;

revoke execute on function public.anyen_save_greeting(text,text,text,text), public.anyen_admin_list_greetings(boolean,int), public.anyen_admin_star_greeting(uuid,boolean) from public, anon;
grant execute on function public.anyen_save_greeting(text,text,text,text), public.anyen_admin_list_greetings(boolean,int), public.anyen_admin_star_greeting(uuid,boolean) to authenticated;
