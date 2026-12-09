drop policy "Signed-in read app files" on public.app_files;
create policy "Owners read app files" on public.app_files for select to authenticated using (
  exists (select 1 from public.orders o where o.user_id = auth.uid() and o.status = 'paid' and o.product_id = app_files.product_id)
);