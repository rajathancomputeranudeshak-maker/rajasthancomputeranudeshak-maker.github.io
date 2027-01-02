-- v394 backend audit hardening (dashboard me chalana baaki, idempotent)
create index if not exists idx_admin_audit_at on public.admin_audit(at desc);
create index if not exists idx_page_views_page on public.page_views(page);
-- progress blob type/size guard (existing row pehle jaanch kar)
-- alter table public.progress add constraint progress_data_object check (jsonb_typeof(data)='object');
-- alter table public.progress add constraint progress_data_size check (pg_column_size(data) < 4194304);
