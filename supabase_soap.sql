-- 04/12: Túi An Yên nhận thêm Xà phòng hoa khô, Dầu gội bồ kết thơm (Nhà Hương) và các món tự làm ở Xứ Yên
alter table public.anyen_bag_items drop constraint if exists anyen_bag_kind;
alter table public.anyen_bag_items add constraint anyen_bag_kind check (kind in ('thinh','robe','flower','pot','aroma','shell','shelltray','orchidvase','windchime','paperheart','gingerbread','strawstar','giftwrap','paperstar','soap','shampoo'));
