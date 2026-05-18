-- Create RPC function to support the Next.js search endpoint.
-- Run in Supabase SQL Editor.

create or replace function public.search_wilayah(
  q text,
  like_pattern text
)
returns table (
  kode text,
  nama text,
  province_name text,
  district_name text,
  sub_district_name text,
  match_priority integer
)
language sql
as $$
  select
    kode,
    nama,
    province_name,
    district_name,
    sub_district_name,
    case
      when lower(province_name) like like_pattern then 1
      when lower(district_name) like like_pattern then 2
      when lower(sub_district_name) like like_pattern then 3
      when lower(nama) like like_pattern then 4
      when lower(keyword) like like_pattern then 5
      else 6
    end as match_priority
  from public.wilayah
  where (
    lower(nama) like like_pattern
    or lower(sub_district_name) like like_pattern
    or lower(district_name) like like_pattern
    or lower(province_name) like like_pattern
    or lower(keyword) like like_pattern
  )
  and province_name is not null and province_name <> ''
  and district_name is not null and district_name <> ''
  and sub_district_name is not null and sub_district_name <> ''
  order by match_priority asc, nama asc
  limit 100;
$$;

