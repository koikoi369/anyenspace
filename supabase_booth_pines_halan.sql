-- LÀNG YÊN · Gian PINES và gian Halan Cham ở Hội Chợ Giáng Sinh Xứ Yên (29/11/2026).
-- Cho phép hai gian 'pines' (PINES) và 'pottery' (Halan Cham) ghi nhận người đã làm trọn hoạt động, tự trao quà của nhà tài trợ vào Túi An Yên,
-- và cho admin gắn hai gian này cho nhà tài trợ. PINES: viết đủ 3 chiếc lá (xem supabase_booth_answers.sql). Halan Cham: nặn xong một món gốm (gốm mộc đã khô) ở Nhà Chạm khi đi từ gian hàng sang.
-- Cần chạy supabase_gifts.sql trước. Dán toàn bộ vào Supabase → SQL Editor → Run, ở cả dự án chính và dự án thử. Chạy lại nhiều lần vẫn an toàn.

alter table public.anyen_sponsors drop constraint if exists anyen_sponsors_booth;
alter table public.anyen_sponsors add constraint anyen_sponsors_booth check (booth is null or booth in ('candle','rice','ocdao','pines','pottery'));

alter table public.anyen_booth_visits drop constraint if exists anyen_booth_visits_booth;
alter table public.anyen_booth_visits add constraint anyen_booth_visits_booth check (booth in ('candle','rice','ocdao','pines','pottery'));

create or replace function public.anyen_booth_visit(p_booth text) returns boolean language plpgsql security definer set search_path to ''
as $$
begin
 if auth.uid() is null or public.anyen_my_email() is null then return false; end if;
 if p_booth not in ('candle','rice','ocdao','pines','pottery') then return false; end if;
 insert into public.anyen_booth_visits(booth,user_id) values (p_booth, auth.uid()) on conflict do nothing;
 return true;
end $$;
revoke execute on function public.anyen_booth_visit(text) from public, anon;
grant execute on function public.anyen_booth_visit(text) to authenticated;
