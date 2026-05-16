-- Optional seed after migration (SQL Editor or: npm run db:seed)

insert into public.tenants (name, slug, region)
values
  ('Tokyo International', 'tokyo-international', 'Asia Pacific'),
  ('Berlin STEM School', 'berlin-stem', 'Europe')
on conflict (slug) do nothing;
