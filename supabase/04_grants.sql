-- IS LOOPX — table permissions. Run once in Supabase -> SQL Editor if the forms or admin panel
-- report "permission denied" (newer Supabase projects do not grant these automatically).
-- Visitors (anon) get nothing. Signed-in users are still limited to admins by Row Level Security.
grant usage on schema public to service_role, authenticated;
grant select, insert, update, delete on public.inquiries, public.feedback, public.chat_logs to service_role;
grant select, update, delete on public.inquiries, public.feedback, public.chat_logs to authenticated;
grant select on public.admin_users to authenticated;
