-- Run ONCE, after schema.sql, to give stories you already have a region.
-- New stories get their region automatically when fetched.
update items i set region = 'nepal'
where i.region = 'world' and exists (
  select 1 from region_keywords k
  where k.region = 'nepal'
    and (i.title ilike '%' || k.keyword || '%' or coalesce(i.excerpt, '') ilike '%' || k.keyword || '%'));

update items i set region = 'south-asia'
where i.region = 'world' and exists (
  select 1 from region_keywords k
  where k.region = 'south-asia'
    and (i.title ilike '%' || k.keyword || '%' or coalesce(i.excerpt, '') ilike '%' || k.keyword || '%'));

update items i set region = s.region
from sources s
where i.source_id = s.id and i.region = 'world' and s.region <> 'world';
