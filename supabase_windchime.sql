-- Cho phép Túi An Yên lưu Chuông gió (Nhà Thanh · tự chọn ống đồng, buộc dây, khắc chữ)
alter table public.anyen_bag_items drop constraint if exists anyen_bag_kind;
alter table public.anyen_bag_items add constraint anyen_bag_kind check (kind in ('thinh','robe','flower','pot','aroma','shell','shelltray','orchidvase','windchime'));
