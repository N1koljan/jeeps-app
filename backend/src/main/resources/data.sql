DELETE FROM routes;

-- Reset auto-increment (optional)
ALTER TABLE routes AUTO_INCREMENT = 1;

INSERT INTO routes (route_code, route_name, area, base_fare, distance, travel_time, schedule, total_stops, stops, rating) VALUES
('01C', 'Private - Colon', 'Central Area', '₱13', '5.2 km', '20-25 minutes', '5:00 AM - 9:00 PM', 15,
'["University of San Carlos South Campus", "J Alcantara", "Metro Colon", "Leon Kilat ST", "Colonnade Supermarket", "Gaisano Main", "University of Visayas", "Colon Obelisk", "MJ Cuenco Ave", "Tiburcio", "Padilla St.", "B Benidicto St.", "General Maxilom Ave St.", "Pier 3", "Pier 4"]', 5.0),

('01K', 'Urgello - Parkmall', 'Central Area', '₱13', '6.8 km', '30-35 minutes', '5:00 AM - 10:30 PM', 21,
'["V Urgello", "Sacred Heart Hospital", "Southwestern University", "Elizabeth Mall", "Leon Kilat St.", "Colon", "Metro Gaisano", "Colonnade Supermarket", "University of Visayas", "Gaisano Main", "Brgy Parian", "Zulueta St.", "MJ Cuenco Ave", "National Statistic Office NSO", "General Maxilom Ave", "A Soriano Ave.", "SM City Cebu", "North Bus Terminal", "Cebu Doctors University", "CICC", "Parkmall"]', 5.0),

('02B', 'South Bus Terminal - Colon', 'South Area', '₱13', '5.5 km', '30-35 minutes', '4:30 AM - 10:00 PM', 13,
'["A. Bonifacio St", "Cebu South Bus Terminal CSBT", "Elizabeth Mall", "Leon Kilat St", "Metro Colon", "Colonnade Supermarket", "Gaisano Main", "University of Visayas", "P. Burgos St", "Legazpi Exit", "Pier 1", "Pier 2", "Pier 3"]', 5.0),

('03A', 'Mabolo - Carbon', 'North Area', '₱13', '6.0 km', '20-25 minutes', '5:00 AM - 9:30 PM', 20,
'["F Cababug St", "Skyes Asia", "Citi Park", "Sorroso International Hotel", "Castle Peak Hotel", "Pope John Paul II Ave", "PLDT", "Camelita Monastery", "St Joseph Parish", "The Persimmon", "Hopodromo", "Carreta Cemetery", "Imus Ave", "Museo Sugbo", "Cebu Technology University", "Vicente Gullas St", "Dionsio Jakosalem St", "Legaspi St", "Progreso St", "Carbon Public Market"]', 5.0),

('03B', 'Mabolo - Carbon', 'North Area', '₱13', '6.0 km', '20-25 minutes', '5:00 AM - 9:30 PM', 15,
'["Sinudlan St", "St Parish St", "The Persimmon", "Hopodromo", "Carreta Cemetery", "University of San Carlos North Campus", "Fooda Saversmart", "Horizon 101", "Mango Square Mall", "Fuente Osmenia Circle", "Crown Regency Suites", "Abellan Sports Center", "Social Security System SSS", "GV Tower Hotel", "Metro Colon"]', 5.0),

('03L', 'Mabolo - Carbon', 'North Area', '₱13', '6.0 km', '20-25 minutes', '5:00 AM - 9:30 PM', 20,
'["P Cabantan", "Waterfront Hotel", "San Carlos Seminar Complex", "PLDT", "Camelita Monastary", "St Joseph Parish", "The Persimmon", "Hopodromo", "Carreta Cemetery", "Imus Ave", "Museo Sugbo", "Cplis", "Tiburcio Padilla St", "Commission on Audit COA", "Cebu Technology University", "Vicente Gullas St", "Dionsio Jakosalem St", "Legaspi St", "Progreso St", "Carbon Public Market"]', 5.0),

('03Q', 'SM - Ayala', 'Central Area', '₱13', '5.0 km', '20-25 minutes', '6:00 AM - 9:00 PM', 4,
'["Ayala Center Cebu", "Landers Supermarket", "Juan Luna Ave", "SM City Cebu"]', 5.0),

('04B', 'Lahug, Plaza Housing - Carbon', 'North Area', '₱13', '7.5 km', '20-25 minutes', '5:00 AM - 9:30 PM', 25,
'["Stephenson St", "Salinas Drive", "Jy Square Mall", "Sudlon", "The Church of Christ of Latter Day Saints Temple", "Lahug Brgy Hall", "University of Philippines", "Gorordo Ave", "Escario Central Mall", "Cebu Provincial Capitol", "Cebu Doctors University", "Fuente Osmenia Circle", "Robinsons Place", "Crown Regency Hotel", "Abellana Sports Complex", "University of San Carlos Main Campus", "Colonnade Supermarket", "Legazpi St", "Cebu Metropolitan Cathedral", "Sto Nino Brgy Hall", "Osmenia Blvd", "Metropolitan Cebu Water District", "La Nueva", "Cebu City Hall", "Carbon Public Market"]', 5.0),

('04H', 'Lahug, Plaza Housing - Carbon', 'North Area', '₱13', '7.5 km', '20-25 minutes', '5:00 AM - 9:30 PM', 19,
'["Busay", "Marco Polo Hotel", "Jy Square Mall", "Sudlon", "The Church of Christ of Latter Day Saints Temple", "Lahug Brgy Hall", "University of Philippines", "Harold Hotel", "Escario Central Hotel", "Cebu Provincial Capitol", "Cebu Doctors University Hospital", "Fuente Osmenia Circle", "Robinsons Place", "Crown Regency Hotel", "Abellana Sports Complex", "University of Cebu", "Panganiban St", "Katipunan Lumber", "Carbon Public Market"]', 5.0),

('04I', 'Lahug, Plaza Housing - Carbon', 'North Area', '₱13', '7.5 km', '20-25 minutes', '5:00 AM - 9:30 PM', 21,
'["Busay", "Cebu Veterance Drive", "Marco Polo Hotel", "Sudlon", "The Church of Christ of Latter Day Saints Temple", "Lahug Brgy Hall", "University of Philippines", "Harold Hotel", "Escario Central Hotel", "Cebu Provincial Capitol", "Cebu Doctors University Hospital", "Robinsons Place", "Crown Regency Hotel", "Abellana Sports Complex","Social Security System", "GV Tower Hotel", "University of Cebu", "Panganiban St", "Katipunan Lumber", "Progreso St", "Carbon Public Market"]', 5.0),

('04L', 'Lahug, Plaza Housing - Ayala', 'Central Area', '₱13', '6.5 km', '20-25 minutes', '5:30 AM - 9:00 PM', 19,
'["Lahug", "Jy Square Mall", "Sudlon", "The Church of Christ of Latter Day Saints Temple", "Lahug Brgy Hall", "University of Philippines", "Gorordo Ave", "Golden Peak Hotel", "Kuya J Restaurant", "Cebu Parklane Hotel", "Pag-ibig Fund Cebu Office", "Standard Chartered Bank", "Insular Life Cebu Business Center", "Keppel Tower Cebu Business Park", "Pope John Paul II Ave", "PLDT", "Camilita Monastery", "St Joseph Parish", "SM City Cebu"]', 5.0),

('04M', 'Lahug - Ayala', 'Central Area', '₱13', '5.5 km', '20-25 minutes', '5:30 AM - 9:00 PM', 6,
'["Jy Square Mall", "Salinas Drive", "University of Southern Philippines", "IT Park", "Water Front Hotel", "Ayala Public Utility Vehicle Terminal"]', 5.0),

('06B', 'Guadalupe - Carbon', 'Central Area', '₱13', '6.0 km', '20-25 minutes', '5:00 AM - 10:00 PM', 15,
'["Guadalupe Church", "Fooda Guadalupe", "Professional Regulations Commission PRC", "Cebu Provincial Capitol", "Cebu Doctors University Hospital", "Robinsons Place", "Crown Regency Hotel", "Abellana Sports Complex", "Social Security System SSS", "GV Tower Hotel", "Metro Colon", "Magallanes St", "Cebu City Hall", "La Nueva", "Osmenia Blvd"]', 5.0),

('06C', 'Guadalupe - Carbon', 'Central Area', '₱13', '6.0 km', '20-25 minutes', '5:00 AM - 10:00 PM', 16,
'["Guadalupe Church", "Fooda Guadalupe", "Professional Regulations Commission PRC", "Vicente Sotto Hospital", "Robinsons Place", "Crown Regency Hotel", "Abellana Sports Complex", "Social Security System SSS", "Metro Colon", "Plaridel St", "Carbon Public Market", "Cebu City Hall", "La Nueva", "Metropolitan Cebu Water District", "Osmenia Blvd"]', 5.0),

('06G', 'Guadalupe - C Padilla', 'Central Area', '₱13', '5.5 km', '20-25 minutes', '5:00 AM - 10:00 PM', 14,
'["Guadalupe Church", "Fooda Guadalupe", "Professional Regulations Commission PRC", "Securities and Exchange Commission SEC", "Calamba Cemetery", "University of San Carlos South Campus", "J Alcantara", "Tres de Abril St", "Miller Hospital", "Carlock St", "Pasil Fish Market", "Don Carlos Gothong High School", "Carlock St", "R Padilla St"]', 5.0),

('06H', 'Guadalupe - SM', 'Central Area', '₱13', '7.0 km', '20-25 minutes', '5:30 AM - 9:30 PM', 14,
'["Guadalupe Church", "Fooda Guadalupe", "Professional Regulations Commission PRC", "Cebu Provincial Capitol", "Golden Peak Hotel", "Kuya J Restaurant", "Ayala Center Cebu", "Keppel Tower Cebu Business Park", "Pope John Paul II Ave", "PLDT", "Camilita Monastery", "St Joseph Parish", "Cebu Daily News", "SM City Cebu"]', 5.0),

('07B', 'Banawa - Carbon', 'Central Area', '₱13', '6.5 km', '20-25 minutes', '5:00 AM - 9:30 PM', 14,
'["Court of Appeals", "R Arcenas St", "Good Shepherd St", "Jose Fortichi St", "Cebu Provincial Capitol", "Cebu Doctors University Hospital", "Robinsons Place", "Crown Regency Hotel", "Abellana Sports Complex", "Social Security System SSS", "GV Tower Hotel", "Metro Colon", "Progreso St", "Carbon Public Market"]', 5.0),

('08F', 'Alumnos - SM', 'Central Area', '₱13', '5.0 km', '20-25 minutes', '5:30 AM - 9:00 PM', 13,
'["Alumnos", "Tagunol St", "C Padilla St", "Carlock St", "Spolarium St", "Leon Kilat St", "Magallanes St", "P Burgos St", "Legaspi Extn", "Sergio Osmenia Jr Blvd", "Benidicto St", "JC Veyra St", "SM City Cebu"]', 5.0),

('08G', 'Alumnos - Colon', 'Central Area', '₱13', '4.5 km', '20-25 minutes', '5:00 AM - 9:30 PM', 12,
'["Alumnos", "Tagunol St", "C Padilla St", "Carlock St", "Spolarium St", "Leon Kilat St", "Metro Colon", "Metro Colonnade", "Gaisano Main", "University of Visayas", "Colon Obelisk", "MJ Cuenco Ave"]', 5.0),

('09C', 'Basak - Colon', 'South Area', '₱15', '8.0 km', '20-25 minutes', '5:00 AM - 10:00 PM', 12,
'["Quiot", "Southwestern University Basak Campus", "Don Vicente Rama Memorial National High School", "Shopwise", "Mambaling Flyover", "Cebu Institute of Technology University CITU", "Salazar Colleges", "Cebu City Medical Center", "Cebu South Bus Terminal CSBT", "University of San Jose Recoletos", "Sikatuna St", "Colon Obelisk"]', 5.0),

('09F', 'Basak - Piaridel', 'South Area', '₱15', '7.5 km', '20-25 minutes', '5:00 AM - 10:00 PM', 17,
'["Quiot", "Southwestern University Basak Campus", "Don Vicente Rama Memorial National High School", "Shopwise", "Mambaling Flyover", "Cebu Institute of Technology University CITU", "Salazar Colleges", "Cebu City Medical Center", "Cebu South Bus Terminal CSBT", "University of San Carlos Main Campus", "Gaisano Main", "University of Visayas", "Zulueta St", "MJ Cuenco St", "Cebu Technological University CTU", "Legazpi St", "Cebu Metropolitan Cathedral"]', 5.0),

('09G', 'Basak - Colon', 'South Area', '₱15', '8.0 km', '20-25 minutes', '5:00 AM - 10:00 PM', 17,
'["Quiot", "Southwestern University Basak Campus", "Don Vicente Rama Memorial National High School", "Shopwise", "Mambaling Flyover", "C Padilla St", "R Padilla St", "Carlock St", "San Nicholas de Tolentino Parish Church", "Leon Kilat", "University of San Jose Recoletos", "Dionsio Jakosalem St", "Cebu City Hall", "La Nueva", "Metropolitan Cebu Water District", "Department of Foreign Affairs DFA", "Sto Nino Brgy Hall"]', 5.0),

('10F', 'Bulacao - Colon', 'South Area', '₱15', '9.0 km', '20-25 minutes', '4:30 AM - 10:00 PM', 11,
'["Bulacao", "Pardo", "University of San Jose Recoletos Basak Campus", "Shopwise", "Mambaling Flyover", "Cebu Institute of Technology University CITU", "Salazar Colleges", "Cebu City Medical Center", "Cebu South Bus Terminal CSBT", "University of San Jose Recoletos", "Junquera St"]', 5.0),

('10G', 'Pardo - Magallanes', 'South Area', '₱15', '5.0 km', '20-25 minutes', '5:00 AM - 9:30 PM', 15,
'["Pardo", "University of San Jose Recoletos Basak Campus", "Shopwise", "Mambaling Flyover", "C Padilla St", "R Padilla St", "Carlock St", "San Nicholas de Tolentino Parish Church", "Leon Kilat", "Dionsio Jakosalem St", "Cebu City Hall", "La Nueva", "Metropolitan Cebu Water District", "Osmenia Blvd", "Sto Nino Brgy Hall"]', 5.0),

('10H', 'Bulacao - SM', 'South Area', '₱15', '10.0 km', '20-25 minutes', '5:00 AM - 9:30 PM', 17,
'["Bulacao", "Pardo", "University of San Jose Recoletos Basak Campus", "Shopwise", "Mambaling Flyover", "Cebu Institute of Technology University CITU", "Salazar Colleges", "Cebu City Medical Center", "Cebu South Bus Terminal CSBT", "University of San Jose Recoletos", "Tiburcio Padilla St", "B Benidicto St", "General Maxilom Ave Ext", "White Gold House", "A Soriano Ave", "SM City Cebu", "F Cabahug St"]', 5.0),

('10M', 'Bulacao - SM', 'South Area', '₱15', '10.0 km', '20-25 minutes', '5:00 AM - 9:30 PM', 27,
'["Bulacao", "N. Bacalso Avenue", "Colon Street", "SM City Cebu", "Bulacao", "Pardo", "University of San Jose Recoletos Basak Campus", "Shopwise", "Mambaling Flyover", "Cebu Institute of Technology University CITU", "Salazar Colleges", "Cebu City Medical Center", "Cebu South Bus Terminal CSBT", "Elizabeth Mall", "Leon Kilat St", " Metro Colon", "Colonnade Supermarket", "Gaisano Main", "University of Visayas", "Colon Obelisk", "Zulueta St", "MJ Cuenco St", "National Statistics Office NSO", "Tiburcio Padilla St", "B Benedicto St", "General Maxilom Ave St", "SM City Cebu"]', 5.0),

('11A', 'Inayawan - Colon', 'South Area', '₱15', '10.5 km', '20-25 minutes', '4:30 AM - 10:00 PM', 10,
'["Inayawan Church", "Rizal Avenue", "Tagunol St", "C Padilla St", "Carlock St", "Pasil Fish Market", "Spolarium St", "Magallanes St", "Dionsio Jakosalem St", "University of Visayas"]', 5.0),

('12D', 'Labangon - Colon', 'South Area', '₱15', '8.5 km', '20-25 minutes', '5:00 AM - 10:00 PM', 19,
'["Punta Princesa", "Tisa Elementary School", "Tisa National High School", "Katipunan St", "Labangon Public Market", "Labangon Elementary School", "Tres de Abril St", "N Bacalso St", "PDLT", "Cebu City Medical Center", "Cebu South Bus Terminal CSBT", "University of San Jose Recoletos", "University of San Carlos Main Campus", "Gaisano Main", "University of Visayas", "Colon Obelisk", "Vicente Gullas St", "University of Southern Philippines Foundation", "F Urdaneta St"]', 5.0),

('12G', 'Labangon - SM', 'South Area', '₱15', '9.0 km', '20-25 minutes', '5:00 AM - 9:30 PM', 20,
'["Punta Princesa", "Punta Princesa Elementary School", "Miller Hospital", "Cebu Institute of Technology University CITU", "Carlock St", "B Aranas St", "Taboan Public Market", "Lakandula St", "Spolarium St", "University of San Jose Recoletos", "Dionoso Jakosalem St", "Cebu City Hall", "La Nueva", "Legaspi Exit", "Pier 1", "Pier 2", "Pier 3", "Pier 4", "Pier 5", "SM City Cebu"]', 5.0),

('12I', 'Labangon - SM', 'South Area', '₱15', '9.0 km', '20-25 minutes', '5:00 AM - 9:30 PM', 26,
'["Punta Princesa", "Tisa Elementary School", "Tisa", "Katipunan St", "Labangon Public Market", "Labangon Elementary School", "Tres de Abril St", "N Bacalso St", "PDLT", "Cebu City Medical Center", "Cebu South Bus Terminal CSBT", "University of San Jose Recoletos", "University of San Carlos Main Campus", "Gaisano Main", "University of Visayas", "Colon Obelisk", "Vicente Gullas St", "University of Southern Philippines Foundation", "P Burgos St", "Legazpi Exit", "Pier 1", "Pier 2", "Pier 3", "Pier 4", "Pier 5", "SM City Cebu"]', 5.0),

('12L', 'Labangon - Ayala', 'South Area', '₱15', '8.0 km', '20-25 minutes', '5:30 AM - 9:00 PM', 19,
'["Punta Princesa", "Punta Princesa Elementary School", "Miller Hospital", "Labangon Public Market", "Labangon Elementary School", "Tres de Abril St", "N Bacalso St", "PDLT", "Cebu City Medical Center", "Cebu South Bus Terminal CSBT", "University of San Carlos Main Campus", "Calamba Cemetery", "Vicente Sotto Hospital", "Mango Square Mall", "Horizon 101", "Fooda Saversmart", "University of San Carlos North Campus", "Collegio de Immaculada Concepcion", "Ayala Center Cebu"]', 5.0),

('13B', 'Talamban - Carbon', 'North Area', '₱18', '12.0 km', '20-25 minutes', '4:30 AM - 10:00 PM', 34,
'["Tintay Jeepney Terminal", "Cebe Mary Immaculate College", "Talamban Elementary School", "Gaisano Grand Mall", "Aicila Suites Hotel", "University of San Carlos Talamban Campus", "Banilad Town Center", "Gaisano Country Mall", "University of Cebu Banilad Campus", "Paradise Village Road", "Cebu Country Club", "Samantabhadra Institute", "Waterfront Hotel", "P Cabantan", "Pag-ibig", "Standard Chartered Bank", "Insular Life Cebu Business Center", "Ayala Center Cebu", "Hotel Elizabeth Cebu", "Asilo De La Milagrosa", "Collegio de la Immaculada Concepcion", "Gen Echaves St", "Allison Inn", "Ramos Public Market", "LS Pension House", "University of San Jose Recoletos", "Gaisano Main", "University of Visayas", "Colon Obelisk", "Vicente Gullas St", "Dionsio Jakosalem St", "Legaspi St", "Progreso St", "Carbon Public Market"]', 5.0),

('13C', 'Talamban - Colon', 'North Area', '₱18', '12.5 km', '20-25 minutes', '4:30 AM - 10:00 PM', 26,
'["Tintay Jeepney Terminal", "Cebu Mary Immaculate College", "Talamban Elementary School", "Gaisano Grand Mall", "Aicila Suites Hotel", "University of San Carlos Talamban Campus", "Banilad Town Center", "Gaisano Country Mall", "University of Cebu Banilad Campus", "Paradise Village Road", "Samantabhadra Institute", "Waterfront Hotel", "P Cabantan", "Pag-ibig", "Standard Chartered Bank", "Insular Life Cebu Business Center", "Ayala Center Cebu", "Hotel Elizabeth Cebu", "Asilo De La Milagrosa", "Collegio de la Immaculada Concepcion", "Gen Echaves St", "Sikatuna St", "Colon Obelisk", "University of Visayas", "Gaisano Main", "Colonnade Supermarket"]', 5.0),

('13H', 'Pit-os - Mandaue Public Market', 'North Area', '₱18', '11.0 km', '20-25 minutes', '5:00 AM - 9:30 PM', 22,
'["Pit-os", "Bacayan", "Smeag Sparta", "Pelish English School", "Gaisano Grand Mall", "Aicila Suites Hotel", "University of San Carlos Talamban Campus", "Cebu Home Builders Center", "Oftana Suites", "Allure Hotel and Suites", "Benidicto College", "The Orchard Cebu Hotel and Suites", "SM J Mall", "Mandaue City", "Andy Hotel", "A Del Rosario St", "Mandaue Public Market", "Colonnade Supermarket Mandaue", "Mandaue City Sports and Cultural Complex", "Bureau of Internal Revenue", "New Mandaue Public Market"]', 5.0),

('14D', 'Ayala - Colon', 'Central Area', '₱13', '4.0 km', '20-25 minutes', '5:30 AM - 9:30 PM', 15,
'["Ayala Center Cebu", "Quest Hotel Cebu", "Harolds Hotel Cebu", "Escario Central Mall", "Cebu Provincial Capitol", "Cebu Doctors University", "Robinsons Place", "Cebu Institute of Medicine", "University of San Carlos Main Campus", "Gaisano Main", "University of Visayas", "Colon Obelisk", "Vicente Gullas St", "Dionsio Jakosalem St", "Legazpi St"]', 5.0),

('17B', 'Apas Lahug - Carbon', 'North Area', '₱13', '7.0 km', '20-25 minutes', '5:00 AM - 9:30 PM', 26,
'["Apas", "Camp Lapu Lapu Elementary School", "PNP Training Center Field", "IT Park", "University of Southern Philippines", "Salinas Drive", "Lahug", "Jy Square Mall", "Sudlon", "The Church of Christ Latter Day Saints Temple", "Lahug Brgy Hall", "University of Philippines", "Harold Hotel", "Escario Central Hotel", "Cebu Provincial Capitol", "Cebu Doctors University Hospital", "Robinsons Place", "Crown Regency Hotel", "Abellana Sports Complex","Social Security System", "GV Tower Hotel", "Metro Colon", "University of San Jose Recoletos", "Magallanes St", "Progreso St", "Carbon Public Market"]', 5.0),

('17C', 'Apas Lahug - Carbon', 'North Area', '₱13', '7.0 km', '20-25 minutes', '5:00 AM - 9:30 PM', 34,
'["Apas", "Camp Lapu Lapu Elementary School", "PNP Training Center Field", "IT Park", "University of Southern Philippines", "Salinas Drive", "Lahug", "Jy Square Mall", "Sudlon", "The Church of Christ Latter Day Saints Temple", "Lahug Brgy Hall", "University of Philippines", "Gorordo Ave", "Golden Peak Hotel", "Royal Concourse Gourmet Mall", "Asilo Milagrosa", "Collegio de la Immaculada Concepcion", "University of San Carlos North Campus", "Fooda Saversmart", "Horizon 101", "Mango Square Mall", "Robinsons Place", "Cebu Institute of Medicine", "Cofta Mouldings Corporation", "LS Pension House 1", "University of San Carlos Main Campus", "Sogo", "GV Tower Hotel", "University Of Cebu", "Panganiban St", "Katipunan Lumber", "University of San Jose Recoletos", "Progreso St", "Carbon Public Market"]', 5.0),

('17D', 'Apas Lahug - Carbon', 'North Area', '₱13', '7.0 km', '20-25 minutes', '5:00 AM - 9:30 PM', 28,
'["Apas", "Camp Lapu Lapu Elementary School", "PNP Training Center Field", "IT Park", "University of Southern Philippines", "Salinas Drive", "Lahug", "Jy Square Mall", "Sudlon", "The Church of Christ Latter Day Saints Temple", "Lahug Brgy Hall", "University of Philippines", "Harold Hotel", "Escario Central Hotel", "Cebu Provincial Capitol", "Cebu Doctors University Hospital", "Robinsons Place", "Crown Regency Hotel", "Abellana Sports Complex","Social Security System", "GV Tower Hotel", "University of Cebu", "Panganiban St", "Taboan Public Market", "Spolarium St", "University of San Jose Recoletos", "Progreso St", "Carbon Public Market"]', 5.0),

('20A', 'Mandaue - Ayala', 'North Area', '₱15', '8.0 km', '20-25 minutes', '5:00 AM - 9:30 PM', 28,
'["Ayala Center Cebu", "Cebu Business Park Waste Water Treatment Facility", "Mactan St", "The Persimmon", "St Joseph Parish", "Express Inn", "Microdata System and Management Inc", "Ginebra San Miguel Inc", "Kingdom Resources Corporation", "Subangdako Elementary School", "National Telecommunication Office", "Matimco Inc", "Macro Tires Goodyear Autocare", "Collegio de la Immaculada Concepcion", "Hall of Justice", "Cebu International Convention Center", "Mandaue Public Market", "Colonnade Supermarket Mandaue", "Mandaue City Sports and Cultural Complex", "Bureau of Internal Revenue", "New Mandaue Public Market", "Bureau of Immigration", "Mandaue City Hall", "Cortes General Hospital", "SB Cabahug AC Cortes Ave", "Matimco Inc", "Department of Foreign Affairs DFA", "Pacific Mall"]', 5.0),

('21A', 'Mandaue - Cathedral', 'North Area', '₱15', '8.5 km', '20-25 minutes', '5:00 AM - 10:00 PM', 17,
'["Royal Oaks International School", "Kosmos Furniture Designs Philippines Inc", "Bridges Town Square", "Hotel Nenita", "Grand Arcade Building", "Mandaue Coliseum", "STI College", "Savemore", "J Centre", "Mandaue City", "Coca Cola Bottlers Philippines Inc", "Macro Tires Goodyear Autocare", "Matimco Inc", "National Telecommunication Office", "Cebu North Bus Terminal", "F Cabahug St", "SM City Cebu"]', 5.0),

('22A', 'Mandaue - Cathedral', 'North Area', '₱15', '8.5 km', '20-25 minutes', '5:00 AM - 10:00 PM', 26,
'["CM Cabuhug", "A Mabini St", "Mandaue City Central School", "Mandaue City Hall", "Gaisano Grand Mall", "A Del Rosario St", "Collegio de la Immaculada Concepcion", "Macro Tires Goodyear Autocare", "Matimco Inc", "National Telecommunication Office", "Subangdako Elementary School", "Kingdom Resources Corporation", "Ginebra San Miguel Inc", "Microdata System and Management Inc", "Express Inn", "St Joseph Parish", "The Persimmon", "Hopodromo", "Carreta Cemetery", "Imus Ave", "Museo Sugbo", "Cpils", "Tiburcio Padilla St", "National Statistics Office NSO", "Commission on Audit COA", "P Burgos St"]', 5.0),

('22D', 'Mandaue - Cathedral', 'North Area', '₱15', '8.5 km', '20-25 minutes', '5:00 AM - 10:00 PM', 26,
'["CM Cabuhug", "A Mabini St", "Mandaue City Central School", "Mandaue City Hall", "Gaisano Grand Mall", "A Del Rosario St", "Collegio de la Immaculada Concepcion", "Macro Tires Goodyear Autocare", "Matimco Inc", "National Telecommunication Office", "Subangdako Elementary School", "Kingdom Resources Corporation", "Ginebra San Miguel Inc", "Microdata System and Management Inc", "Express Inn", "St Joseph Parish", "The Persimmon", "Hopodromo", "Carreta Cemetery", "Imus Ave", "Museo Sugbo", "Cpils", "Tiburcio Padilla St", "National Statistics Office NSO", "Commission on Audit COA", "P Burgos St"]', 5.0),

('22I', 'Mandaue - Gaisano Country Mall', 'North Area', '₱15', '7.0 km', '20-25 minutes', '5:30 AM - 9:30 PM', 17,
'["New Mandaue Public Market", "Bureau of Immigration", "Mandaue City Hall Post Office", "Mandaue City Hall", "Gaisano Grand Mall", "A Del Rosarios St", "Collegio de la Immaculada Concepcion", "Coca Cola", "Mandaue City", "SM J MALL", "The Orchard Cebu Hotel and Suites", "Benedicto College", "Allure Hotel and Suites", "Oftana Suites", "Cebu Homes and Builders Center", "Banilad Town Center", "Gaisano Country Mall"]', 5.0),

('23-', 'Parkmall', 'North Area', '₱15', '5.0 km', '20-25 minutes', '6:00 AM - 9:00 PM', 29,
'["Parkmall", "S&R Membership Shopping", "Cebu Doctors University", "St James Amusement Park", "Mandaue City Sports and Cultural Complex", "Bureau of Internal Revenue BIR", "New Mandaue Public Market", "Mandaue City Hospital", "Norkis Park", "Mandaue City Central School", "University of Visayas", "Tita Gwapa", "Bridge Towns Square", "Kosmos Furniture Designs Philippines Inc", "UN Avenue", "Mactan Marina Mall", "Savemore", "Ibo Elementary School", "EMD Carmelite School", "American International Training Institute", "Mactan Elementary School", "Mactan Shrine", "Mares Philippines", "Movenpick Hotel Mactan Island Cebu", "AITI Native Center", "BE Resort Macton", "Cebu Sea World", "Punta Engano Elementary and High School", "Amisa Residence"]', 5.0),

('23D', 'Parkmall - Opon', 'North Area', '₱15', '10.0 km', '20-25 minutes', '5:00 AM - 9:30 PM', 18,
'["Parkmall", "S&R Membership Shopping", "Cebu Doctors University", "St James Amusement Park", "Mandaue City Sports and Cultural Complex", "Bureau of Internal Revenue BIR", "New Mandaue Public Market", "Mandaue City Hospital", "Norkis Park", "Mandaue City Central School", "University of Visayas", "Hotel Nenita", "University of Cebu Mandaue and Lapu-Lapu Campus", "Mantawe Road", "Ompad St", "La Nueva Supermarket", "Super Metro Gaisano Lapu-Lapu", "Lapu-Lapu City PUJ Terminal"]', 5.0),

('62B', 'Pit-os - Carbon', 'North Area', '₱18', '13.0 km', '20-25 minutes', '4:30 AM - 10:00 PM', 26,
'["Pit-os", "Bacayan", "Smeag Sparta", "Pelish English School", "Gaisano Grand Mall", "Aicila Suites Hotel", "University of San Carlos Talamban Campus", "Banilad Town Center", "Gaisano Country Mall", "University of Cebu Banilad Campus", "Paradise Village Road", "Samantabhadra Institute", "Keppel Tower Cebu Business Park", "Ayala Center Cebu", "Hotel Elizabeth Cebu", "Asilo De La Milagrosa", "Collegio de la Immaculada Concepcion", "Gen Echaves St", "Allison Inn", "Sikatuna St", "Colon Obelisk", "Vicente Gullas St", "Dionoso Jakosalem St", "Legazpi St", "Progreso St", "Carbon Public Market"]', 5.0),

('MI-01A', 'Mactan', 'North Area', '₱18', '12.0 km', '20-25 minutes', '5:00 AM - 9:30 PM', 18,
'["Ompad St", "La Nueva Supermarket", "Super Metro Gaisano Lapu-Lapu", "Lapu-Lapu PUJ Terminal", "PLDT", "Gaisano Mactan", "Goldberry Suites and Hotel", "Mactan Marina Mall", "Savemore", "Ibo Elementary School", "EMD Carmelite School", "Mactan Shrine", "Mares Philippines", "Movenpick Hotel Mactan Island Cebu", "AITI Native Center", "Be Resorts Mactan", "Cebu Sea World", "Punta Engano Elementary and High School"]', 5.0),

('MI-02B', 'Mandaue - Parkmall', 'North Area', '₱15', '7.5 km', '20-25 minutes', '5:30 AM - 9:30 PM', 23,
'["Imperial Palace Waterpark Resort and Spa", "Mactan Island Aquarium", "Cebu White Sand", "Maribago Bluewater Beach Resort and Spa", "Mactan Oasis Garden", "Sto Nino de Mactan Church", "Mactan Elementary School", "American International Training Institute", "EMD Carmelite School", "Ibo Elementary School", "Savemore", "Mactan Marina Mall", "UN Avenue", "Kosmos Furniture Design Philippines Inc", "Bridges Town Square", "Tita Gwapa", "Hotel Nenita", "Grand Arcade Building", "Mandaue Coliseum", "STI College", "Collegio de la Immaculada Concepcion", "Hall of Justice", "Parkmall"]', 5.0),

('MI-03A', 'Cordova - Lapu Lapu', 'North Area', '₱18', '10.0 km', '20-25 minutes', '5:00 AM - 9:00 PM', 20,
'["Cordova", "Senor San Roque Parish Church", "Cordova Academy Cooperative School", "Cordova Municipal Hall", "Quezon National Highway", "Babang II Road", "Cattleya Gardens and Memorial Park", "Pilipog Elementary School", "Takan Public Market", "Sr Santo Nino Chapel", "Babag 2 Elementary School", "Mother of Perpetual Help Parish", "Babag Night High School", "Babag National High School", "Babag Elementary School", "Maria Ernestine School", "Tojong Hospital", "Lapu-Lapu City Central School", "Opon Kindergarten and Bursery School", "Lapu-Lapu Public Market"]', 5.0),

('MI-03B', 'Mactan', 'North Area', '₱18', '11.0 km', '20-25 minutes', '5:00 AM - 9:30 PM', 32,
'["Mepz1 2nd Ave Road", "Savemore", "Mactan Marina Mall", "The Bellavista Hotel", "Gaisano Mactan", "PLDT", "Lapu-Lapu City PUJ Terminal", "Super Metro Gaisano Lapu-Lapu", "Mantawe Road", "Mantawe Road", "BM Dimataga St", "Opon Plaza", "Our Lady of Rule Parish Church", "Eastern Christian School", "Lapu-Lapu City Central School", "Tojong Hospital", "Marie Ernestine School", "Babag Elementary School", "Babag National High School", "Babag Night High School", "Mother of Perpetual Help", "Babag 2 Elementary School", "Sr Santo Nino Chapel", "Takan Public Market Park", "Pilipog Elementary School", "Cattleya Gardens and Memorial Park", "Babang II Road", "Cordova Central School", "Cordova Central School", "Cordova Municipal Hall", "Senor San Roque Parish Church", "Cordova"]', 5.0),

('MI-04A', 'Mactan - Tamiya', 'North Area', '₱18', '10.5 km', '20-25 minutes', '5:30 AM - 9:00 PM', 10,
'["J Centre", "Savemore", "STI College", "Mandaue Coliseum", "Hotel Nenita", "University of Cebu Mandaue and Lapu-Lapu Campus", "Phoenix Publishing House", "Crown Regency Suites", "Pablo Verde Terminal", "Tamiya Terminal"]', 5.0),

('MI-04B', 'Mactan', 'North Area', '₱18', '11.5 km', '20-25 minutes', '5:00 AM - 9:30 PM', 18,
'["Mepz1 2nd Ave Road", "Savemore", "Mactan Marina Mall", "The Bellavista Hotel", "Gaisano Mactan", "PLDT", "Phoenix Publishing House", "Crown Regency Suites", "Robinsons Supermarket", "Tamiya Terminal", "Tamiya Terminal", "Robinsons Supermarket", "Crown Regency Suites", "Phoenix Publishing House", "PLDT", "Gaisano Mactan", "Goldberry Suites and Hotel", "Mactan Marina Mall", "Mepz1 2nd Ave Rd"]', 5.0),

('MI-05A', 'Mactan - Opon', 'North Area', '₱18', '12.0 km', '20-25 minutes', '5:00 AM - 9:30 PM', 11,
'["Mactan Cebu International Airport", "Timex Philippines Incorporated", "The Bellavista Hotel", "Gaisano Mactan", "PLDT", "Lapu-Lapu City PUJ Terminal", "Super Metro Gaisano Lapu-Lapu", "Mantawe Road", "BM Dimataga St", "Opon Plaza", "Cebu Mactan Ferry Terminal"]', 5.0);