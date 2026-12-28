-- =====================================================
-- SECURITY CHECK
-- Run this first to check RLS status
-- =====================================================

select 
  c.relname as "table", 
  c.relrowsecurity as rls_enabled, 
  (select count(*) from pg_policies p where p.schemaname='public' and p.tablename=c.relname) as policies 
from pg_class c 
join pg_namespace n on n.oid=c.relnamespace 
where n.nspname='public' and c.relkind='r' 
order by 1;
