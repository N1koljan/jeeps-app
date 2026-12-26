-- The 53 routes, for a new database. An existing database already has them, so nothing is inserted there.
-- base_fare, distance, stops, total_stops and rating stay empty on purpose: those old values have no source and
-- the app no longer uses them. The originals are in data/legacy/routes.json. Schedule and travel time are unverified.
-- NOT EXISTS keeps the id sequence untouched on an existing database; ON CONFLICT alone would use up ids.

INSERT INTO routes (route_code, route_name, area, travel_time, schedule)
SELECT v.route_code, v.route_name, v.area, v.travel_time, v.schedule
FROM (VALUES
  (1, '01C', 'Private - Colon', 'Central Area', '20-25 minutes', '5:00 AM - 9:00 PM'),
  (2, '01K', 'Urgello - Parkmall', 'Central Area', '30-35 minutes', '5:00 AM - 10:30 PM'),
  (3, '02B', 'South Bus Terminal - Colon', 'South Area', '30-35 minutes', '4:30 AM - 10:00 PM'),
  (4, '03A', 'Mabolo - Carbon', 'North Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (5, '03B', 'Mabolo - Carbon', 'North Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (6, '03L', 'Mabolo - Carbon', 'North Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (7, '03Q', 'SM - Ayala', 'Central Area', '20-25 minutes', '6:00 AM - 9:00 PM'),
  (8, '04B', 'Lahug, Plaza Housing - Carbon', 'North Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (9, '04H', 'Lahug, Plaza Housing - Carbon', 'North Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (10, '04I', 'Lahug, Plaza Housing - Carbon', 'North Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (11, '04L', 'Lahug, Plaza Housing - Ayala', 'Central Area', '20-25 minutes', '5:30 AM - 9:00 PM'),
  (12, '04M', 'Lahug - Ayala', 'Central Area', '20-25 minutes', '5:30 AM - 9:00 PM'),
  (13, '06B', 'Guadalupe - Carbon', 'Central Area', '20-25 minutes', '5:00 AM - 10:00 PM'),
  (14, '06C', 'Guadalupe - Carbon', 'Central Area', '20-25 minutes', '5:00 AM - 10:00 PM'),
  (15, '06G', 'Guadalupe - C Padilla', 'Central Area', '20-25 minutes', '5:00 AM - 10:00 PM'),
  (16, '06H', 'Guadalupe - SM', 'Central Area', '20-25 minutes', '5:30 AM - 9:30 PM'),
  (17, '07B', 'Banawa - Carbon', 'Central Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (18, '08F', 'Alumnos - SM', 'Central Area', '20-25 minutes', '5:30 AM - 9:00 PM'),
  (19, '08G', 'Alumnos - Colon', 'Central Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (20, '09C', 'Basak - Colon', 'South Area', '20-25 minutes', '5:00 AM - 10:00 PM'),
  (21, '09F', 'Basak - Piaridel', 'South Area', '20-25 minutes', '5:00 AM - 10:00 PM'),
  (22, '09G', 'Basak - Colon', 'South Area', '20-25 minutes', '5:00 AM - 10:00 PM'),
  (23, '10F', 'Bulacao - Colon', 'South Area', '20-25 minutes', '4:30 AM - 10:00 PM'),
  (24, '10G', 'Pardo - Magallanes', 'South Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (25, '10H', 'Bulacao - SM', 'South Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (26, '10M', 'Bulacao - SM', 'South Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (27, '11A', 'Inayawan - Colon', 'South Area', '20-25 minutes', '4:30 AM - 10:00 PM'),
  (28, '12D', 'Labangon - Colon', 'South Area', '20-25 minutes', '5:00 AM - 10:00 PM'),
  (29, '12G', 'Labangon - SM', 'South Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (30, '12I', 'Labangon - SM', 'South Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (31, '12L', 'Labangon - Ayala', 'South Area', '20-25 minutes', '5:30 AM - 9:00 PM'),
  (32, '13B', 'Talamban - Carbon', 'North Area', '20-25 minutes', '4:30 AM - 10:00 PM'),
  (33, '13C', 'Talamban - Colon', 'North Area', '20-25 minutes', '4:30 AM - 10:00 PM'),
  (34, '13H', 'Pit-os - Mandaue Public Market', 'North Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (35, '14D', 'Ayala - Colon', 'Central Area', '20-25 minutes', '5:30 AM - 9:30 PM'),
  (36, '17B', 'Apas Lahug - Carbon', 'North Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (37, '17C', 'Apas Lahug - Carbon', 'North Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (38, '17D', 'Apas Lahug - Carbon', 'North Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (39, '20A', 'Mandaue - Ayala', 'North Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (40, '21A', 'Mandaue - Cathedral', 'North Area', '20-25 minutes', '5:00 AM - 10:00 PM'),
  (41, '22A', 'Mandaue - Cathedral', 'North Area', '20-25 minutes', '5:00 AM - 10:00 PM'),
  (42, '22D', 'Mandaue - Cathedral', 'North Area', '20-25 minutes', '5:00 AM - 10:00 PM'),
  (43, '22I', 'Mandaue - Gaisano Country Mall', 'North Area', '20-25 minutes', '5:30 AM - 9:30 PM'),
  (44, '23-', 'Parkmall', 'North Area', '20-25 minutes', '6:00 AM - 9:00 PM'),
  (45, '23D', 'Parkmall - Opon', 'North Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (46, '62B', 'Pit-os - Carbon', 'North Area', '20-25 minutes', '4:30 AM - 10:00 PM'),
  (47, 'MI-01A', 'Mactan', 'North Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (48, 'MI-02B', 'Mandaue - Parkmall', 'North Area', '20-25 minutes', '5:30 AM - 9:30 PM'),
  (49, 'MI-03A', 'Cordova - Lapu Lapu', 'North Area', '20-25 minutes', '5:00 AM - 9:00 PM'),
  (50, 'MI-03B', 'Mactan', 'North Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (51, 'MI-04A', 'Mactan - Tamiya', 'North Area', '20-25 minutes', '5:30 AM - 9:00 PM'),
  (52, 'MI-04B', 'Mactan', 'North Area', '20-25 minutes', '5:00 AM - 9:30 PM'),
  (53, 'MI-05A', 'Mactan - Opon', 'North Area', '20-25 minutes', '5:00 AM - 9:30 PM')
) AS v (position, route_code, route_name, area, travel_time, schedule)
WHERE NOT EXISTS (SELECT 1 FROM routes r WHERE r.route_code = v.route_code)
ORDER BY v.position
ON CONFLICT (route_code) DO NOTHING;
