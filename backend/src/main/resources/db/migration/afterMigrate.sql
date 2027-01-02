-- Runs after every migrate. Flyway makes its history table without row level security, and a normal migration cannot
-- change that table safely while Flyway is using it. Here Flyway is done with it. After the first time nothing is locked.
SET LOCAL lock_timeout = '10s';
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_class WHERE oid = to_regclass('flyway_schema_history') AND NOT relrowsecurity) THEN
    ALTER TABLE flyway_schema_history ENABLE ROW LEVEL SECURITY;
  END IF;
END $$;
