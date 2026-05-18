-- Verify that the RPC function exists and returns rows

-- 1) Does the function exist?
select routine_schema, routine_name, data_type
from information_schema.routines
where routine_schema='public'
  and routine_name='search_wilayah';

-- 2) Sample call (expect to return rows)
select *
from public.search_wilayah('aceh','%aceh%')
limit 10;

-- 3) If sample call returns 0, check table contents
select count(*) as wilayah_count from public.wilayah;

