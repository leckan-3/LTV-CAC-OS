-- Run this in Supabase Dashboard → SQL Editor (New query)
-- Creates a dedicated "prisma" user so migrations avoid postgres credential issues.
-- Use a simple password (letters + numbers only) and set it in .env.local as PRISMA_DB_PASSWORD.

-- 1. Create the prisma user (replace 'YourSimplePassword123' with your chosen password)
CREATE USER "prisma" WITH PASSWORD 'YourSimplePassword123' BYPASSRLS CREATEDB;

-- 2. Allow postgres to view objects created by prisma (for Dashboard)
GRANT "prisma" TO "postgres";

-- 3. Grant full access to public schema
GRANT USAGE ON SCHEMA public TO "prisma";
GRANT CREATE ON SCHEMA public TO "prisma";
GRANT ALL ON ALL TABLES IN SCHEMA public TO "prisma";
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO "prisma";
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO "prisma";
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO "prisma";
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON ROUTINES TO "prisma";
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO "prisma";
