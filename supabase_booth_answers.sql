-- LÀNG YÊN · Gian PINES: người chơi viết đủ 3 chiếc lá mới nhận quà, và 3 câu đó được gửi về trang cá nhân của nhà tài trợ PINES (29/11/2026).
-- Nhà tài trợ chỉ thấy tên hiển thị của người chơi, câu hỏi và câu trả lời. KHÔNG thấy email hay thông tin liên hệ.
-- Cần chạy supabase_gifts.sql và supabase_booth_pines_halan.sql trước. Dán toàn bộ vào Supabase → SQL Editor → Run, ở cả dự án chính và dự án thử. Chạy lại nhiều lần vẫn an toàn.

create table if not exists public.anyen_booth_answers (
  booth text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  item smallint not null,
  question text not null default '',
  answer text not null,
  at timestamptz not null default now(),
  primary key (booth, user_id, item),
  constraint anyen_booth_answers_booth check (booth in ('pines')),
  constraint anyen_booth_answers_len check (item between 0 and 20 and char_length(question) <= 200 and char_length(answer) between 1 and 300)
);
alter table public.anyen_booth_answers enable row level security;
revoke all on public.anyen_booth_answers from anon, authenticated;

-- Người chơi gửi câu trả lời của một chiếc lá (viết lại cùng lá thì thay câu cũ). Trả về số lá đã viết.
create or replace function public.anyen_booth_answer(p_booth text, p_item int, p_question text, p_answer text) returns jsonb language plpgsql security definer set search_path to ''
as $$
declare v_uid uuid := auth.uid(); v_a text := left(btrim(coalesce(p_answer,'')),300); v_n int;
begin
 if v_uid is null or public.anyen_my_email() is null then return jsonb_build_object('status','login'); end if;
 if p_booth is distinct from 'pines' or p_item is null or p_item < 0 or p_item > 20 then return jsonb_build_object('status','no_booth'); end if;
 if v_a = '' then return jsonb_build_object('status','empty'); end if;
 insert into public.anyen_booth_answers(booth,user_id,item,question,answer) values (p_booth, v_uid, p_item, left(btrim(coalesce(p_question,'')),200), v_a)
  on conflict (booth,user_id,item) do update set question = excluded.question, answer = excluded.answer, at = now();
 select count(*) into v_n from public.anyen_booth_answers where booth = p_booth and user_id = v_uid;
 return jsonb_build_object('status','saved','count',v_n);
end $$;
revoke execute on function public.anyen_booth_answer(text,int,text,text) from public, anon;
grant execute on function public.anyen_booth_answer(text,int,text,text) to authenticated;

-- Nhà tài trợ đọc lời người chơi gửi gian của mình (admin đọc tất cả). Chỉ tên hiển thị, không email.
create or replace function public.anyen_sponsor_booth_answers() returns jsonb language plpgsql stable security definer set search_path to ''
as $$
declare v_booth text; v_admin boolean := public.anyen_is_admin();
begin
 select booth into v_booth from public.anyen_sponsors where user_id = auth.uid() and status = 'approved';
 if v_booth is null and not v_admin then raise exception 'Gian hàng chưa được gắn với tài khoản nhà tài trợ này'; end if;
 return coalesce((select jsonb_agg(jsonb_build_object('player',md5(a.user_id::text),'name',coalesce(nullif(btrim(p.display_name),''),'Người Yên'),'booth',a.booth,'item',a.item,'question',a.question,'answer',a.answer,'at',a.at) order by a.at desc)
  from public.anyen_booth_answers a left join public.anyen_profiles p on p.id = a.user_id
  where (v_booth is not null and a.booth = v_booth) or (v_booth is null and v_admin)),'[]'::jsonb);
end $$;
revoke execute on function public.anyen_sponsor_booth_answers() from public, anon;
grant execute on function public.anyen_sponsor_booth_answers() to authenticated;

-- Làm trọn hoạt động ở gian: như cũ, riêng gian PINES cần viết đủ 3 chiếc lá thì mới trao quà.
create or replace function public.anyen_booth_complete(p_booth text) returns jsonb language plpgsql security definer set search_path to ''
as $$
declare v_uid uuid := auth.uid(); v_email text := public.anyen_my_email(); v_sp public.anyen_sponsors; s public.anyen_gift_stock; v_code text; v_cid uuid; v_aid uuid; v_n int;
begin
 if coalesce(p_booth,'') !~ '^[a-z]{2,20}$' then return jsonb_build_object('status','no_booth'); end if;
 if v_uid is null or v_email is null then return jsonb_build_object('status','login'); end if;
 begin insert into public.anyen_booth_visits(booth,user_id) values (p_booth, v_uid) on conflict do nothing;
 exception when check_violation then return jsonb_build_object('status','no_booth'); end;
 if p_booth = 'pines' then
  select count(*) into v_n from public.anyen_booth_answers where booth = 'pines' and user_id = v_uid;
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
revoke execute on function public.anyen_booth_complete(text) from public, anon;
grant execute on function public.anyen_booth_complete(text) to authenticated;
