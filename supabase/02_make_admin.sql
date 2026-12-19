-- IS LOOPX — step 2. Run AFTER creating your login in Supabase:
-- Authentication → Users → Add user → email + password (tick "Auto Confirm User").
-- This gives that user access to /admin.
insert into public.admin_users (user_id)
select id from auth.users where email = 'contactishvitainnovations@gmail.com'
on conflict (user_id) do nothing;

-- Check: should return 1 row
select u.email, a.created_at from public.admin_users a join auth.users u on u.id = a.user_id;
