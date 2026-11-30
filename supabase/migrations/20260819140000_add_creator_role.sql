-- Add the creator role. Must commit before the follow-up migration uses the
-- new enum value (PostgreSQL disallows using a newly added value in the
-- same transaction on versions before 15).

alter type public.user_role add value if not exists 'creator';
