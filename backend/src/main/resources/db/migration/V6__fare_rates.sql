-- Fares from 28 September 2026. New rates need a new migration with a later effective_date; do not change these rows.
INSERT INTO fare_rates (vehicle_type, base_fare, base_km, rate_per_km, discount_percent, effective_date, source_url) VALUES
  ('traditional', 14.00, 4, 2.00, 20, DATE '2026-09-28', 'https://www.sunstar.com.ph/cebu/fare-hike-takes-effect-before-wage-increase'),
  ('modern', 17.00, 4, 2.40, 20, DATE '2026-09-28', 'https://www.sunstar.com.ph/cebu/fare-hike-takes-effect-before-wage-increase');
