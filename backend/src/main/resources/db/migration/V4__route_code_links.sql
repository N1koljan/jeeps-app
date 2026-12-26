-- Route codes can now change without losing favorites and reviews. Deleting a route that has any is still refused.

ALTER TABLE reviews DROP CONSTRAINT fk89m2oxtoswnv5sm5mwxu2kjf8;
ALTER TABLE reviews ADD CONSTRAINT fk89m2oxtoswnv5sm5mwxu2kjf8
  FOREIGN KEY (route_code) REFERENCES routes (route_code) ON UPDATE CASCADE;

-- Fails if a favorite points to a route that does not exist. Fix that by hand; do not delete the favorite.
ALTER TABLE favorites ADD CONSTRAINT favorites_route_code_fkey
  FOREIGN KEY (route_code) REFERENCES routes (route_code) ON UPDATE CASCADE;
CREATE INDEX favorites_route_code_idx ON favorites (route_code);

-- "23-" was a typing mistake for "23". See docs/route-data-report.md.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM routes WHERE route_code = '23') THEN
    RAISE EXCEPTION 'Migration stopped: route 23 already exists, so 23- cannot be renamed';
  END IF;
  UPDATE routes SET route_code = '23' WHERE route_code = '23-';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Migration stopped: route 23- does not exist';
  END IF;
END $$;
