-- Emails are stored trimmed and in lower case, so Ana@Example.com and ana@example.com are one account.
-- No account is merged or deleted: if two accounts share an email this way, a person must decide.
DO $$
DECLARE
  conflicts integer;
BEGIN
  SELECT count(*) INTO conflicts
  FROM (SELECT 1 FROM users GROUP BY lower(btrim(email, E' \t\r\n')) HAVING count(*) > 1) same_email;
  IF conflicts > 0 THEN
    RAISE EXCEPTION 'Migration stopped: % email(s) are used by more than one account when upper and lower case are ignored', conflicts;
  END IF;
END $$;

UPDATE users SET email = lower(btrim(email, E' \t\r\n')) WHERE email <> lower(btrim(email, E' \t\r\n'));

CREATE UNIQUE INDEX users_email_lower_key ON users (lower(email));
