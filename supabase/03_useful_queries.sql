-- IS LOOPX — optional queries you can run any time in the SQL Editor.

-- Newest project inquiries
select created_at, full_name, email, company, project_type, status, left(message, 120) as message
from public.inquiries order by created_at desc limit 50;

-- Inquiries still waiting for you
select count(*) as new_inquiries from public.inquiries where status = 'new';

-- Average rating and number of feedback entries
select round(avg(rating)::numeric, 2) as avg_rating, count(*) as total from public.feedback;

-- Agent conversations per day (last 14 days)
select date_trunc('day', created_at)::date as day, count(distinct session_id) as conversations, count(*) as messages
from public.chat_logs where created_at > now() - interval '14 days' group by 1 order by 1 desc;

-- Delete test data (careful: permanent)
-- delete from public.inquiries where email like '%test%';
