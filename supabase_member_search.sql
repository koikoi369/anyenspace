-- LÀNG YÊN · Tìm thành viên để tặng quà từ Túi An Yên (04/12/2026)
-- Trả tối đa 12 thành viên (id, tên hiển thị) khớp tên, không phân biệt hoa thường và dấu (gõ "huong" ra "Hương").
-- Bỏ trống: gợi ý 12 thành viên mới hoạt động gần đây. Chỉ người đã đăng nhập bằng email mới tìm được; không trả email.
-- Cần chạy supabase_accounts.sql và supabase_bag_qua.sql trước. Dán toàn bộ vào Supabase → SQL Editor → Run. Chạy lại nhiều lần vẫn an toàn.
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
