-- 05/12: Túi An Yên nhận thêm Ly matcha (Nhà Vị), Ống mưa và Đàn kalimba gỗ (Nhà Thanh)
alter table public.anyen_bag_items drop constraint if exists anyen_bag_kind;
alter table public.anyen_bag_items add constraint anyen_bag_kind check (kind in ('thinh','robe','flower','pot','aroma','shell','shelltray','orchidvase','windchime','paperheart','gingerbread','strawstar','giftwrap','paperstar','soap','shampoo','teabag','matcha','rainstick','kalimba'));
