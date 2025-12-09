-- Drop the problematic policy that causes infinite recursion
DROP POLICY IF EXISTS "Security and admin can view all users" ON public.users;

-- Create a new policy that uses JWT claims instead of querying the users table
-- This avoids infinite recursion by not checking the users table itself
CREATE POLICY "Security and admin can view all users"
  ON public.users FOR SELECT
  USING (
    (auth.jwt() ->> 'user_metadata')::jsonb ->> 'role' IN ('security', 'admin')
  );

-- Alternative: Allow all authenticated users to view all users if the JWT approach doesn't work
-- Uncomment this if needed:
-- DROP POLICY IF EXISTS "Security and admin can view all users" ON public.users;
-- CREATE POLICY "All authenticated users can view users"
--   ON public.users FOR SELECT
--   TO authenticated
--   USING (true);
