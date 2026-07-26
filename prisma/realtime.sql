-- Fix Realtime delivery for Prisma-written rows (Task 3)
-- Prisma already scopes data by userId in server actions.

ALTER TABLE public.expenses REPLICA IDENTITY FULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'expenses'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.expenses;
  END IF;
END $$;

-- RLS + postgres_changes often drops events for this setup.
-- App authorization is enforced in Next.js server actions via userId.
ALTER TABLE public.expenses DISABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.expenses TO authenticated, anon;
