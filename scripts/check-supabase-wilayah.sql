-- Quick checks after you import wilayah into Supabase

-- 1) Column list
select column_name, data_type
from information_schema.columns
where table_schema='public' and table_name='wilayah'
order by ordinal_position;

-- 2) Village rows should have province/district/sub_district filled
select count(*) as village_ok
from public.wilayah
where array_length(string_to_array(kode, '.'), 1) = 4
  and province_name is not null and province_name <> ''
  and district_name is not null and district_name <> ''
  and sub_district_name is not null and sub_district_name <> '';

-- 3) Non-village rows
select count(*) as non_village_rows
from public.wilayah
where array_length(string_to_array(kode, '.'), 1) <> 4;

