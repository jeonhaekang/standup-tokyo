do $$
declare table_name text;
begin
  foreach table_name in array array['constants','hscode','margin','products','naverProducts','trackingNumbers','orders','orderSheets','orderSheetItems','schedule'] loop
    execute format('alter policy standup_admin_access on public.%I using ((select auth.uid()) is not null and ((select auth.jwt())->''app_metadata''->>''standup_admin'') = ''true'') with check ((select auth.uid()) is not null and ((select auth.jwt())->''app_metadata''->>''standup_admin'') = ''true'')', table_name);
  end loop;
end $$;
alter policy standup_admin_product_objects on storage.objects
using (bucket_id = 'product' and (select auth.uid()) is not null and ((select auth.jwt())->'app_metadata'->>'standup_admin') = 'true')
with check (bucket_id = 'product' and (select auth.uid()) is not null and ((select auth.jwt())->'app_metadata'->>'standup_admin') = 'true');