-- 1. Friends / Crew Roster
CREATE TABLE friends (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    phone VARCHAR(20),
    first_year_attended INTEGER, -- first year attended the Indy 500
    tenure INT, -- number of years attended
    attended_last_year BOOLEAN DEFAULT TRUE,
    favorite_driver VARCHAR(50),
    favorite_team VARCHAR(50),
    seat_info VARCHAR(100) -- e.g., "NW Vista, Sec 12, Row T, Seat 4"
);

-- Adding login details to friends table
ALTER TABLE friends 
ADD COLUMN IF NOT EXISTS email VARCHAR(100),
ADD COLUMN IF NOT EXISTS login_pin VARCHAR(4),
ADD COLUMN IF NOT EXISTS pin_expires_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS session_token VARCHAR(64);

-- 2. Weekend Schedule
CREATE TABLE schedule (
    id SERIAL PRIMARY KEY,
    day VARCHAR(20) NOT NULL,      -- e.g., "Friday (Carb Day)", "Sunday (Race Day)"
    event_time VARCHAR(20) NOT NULL,
    title VARCHAR(100) NOT NULL,
    location VARCHAR(100),
    notes TEXT
);

-- 3. Shared Expenses & Ticket Costs
CREATE TABLE expenses (
    id SERIAL PRIMARY KEY,
    item VARCHAR(100) NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    paid_by VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed starter data
INSERT INTO schedule (day, event_time, title, location, notes) VALUES
('Saturday', '04:00 PM', 'Arrive at Ben''s House', '15 Beech Ct Greenwood, IN 46142', 'Arrive at Ben''s House'),
('Saturday', '04:30 PM', 'Sandwich Line', '15 Beech Ct Greenwood, IN 46142', 'A true staple that must continue.'),
('Saturday', '05:00 PM', 'Games Begin', '15 Beech Ct Greenwood, IN 46142', 'Games and shenanigans begin.'),
('Saturday', '06:00 PM', 'Dinner', '15 Beech Ct Greenwood, IN 46142', 'Dinner at Ben''s House.'),
('Saturday', '08:00 PM', 'Hangout', '15 Beech Ct Greenwood, IN 46142', 'Hangout and draft drivers for the race.'),
('Sunday', '04:30 AM', 'Wake Up, Eat, Pack', '15 Beech Ct Greenwood, IN 46142', 'Breakfast and pack coolers and cars.'),
('Sunday', '05:00 AM', 'Leave for IMS', '15 Beech Ct Greenwood, IN 46142', 'Leave house no later than 5:30 AM.'),
('Sunday', '06:00 AM', 'Guns Fire / Gates Open', 'IMS Gates', 'Leave house no later than 5:30 AM to beat 16th St traffic.'),
('Sunday', '11:45 AM', 'Driver Introductions', 'Frontstretch', 'Be in seats with coolers stocked.'),
('Sunday', '12:45 PM', 'Green Flag', 'IMS Oval', '200 laps / 500 miles.'),
('Sunday', '03:30 PM', 'Tailgate Time', 'Turn 4 Parking', 'Meet back at cars and eat and hang.'),
('Sunday', '05:00 PM', 'Head Home', 'IMS Oval', 'Pack up and head home.');

INSERT INTO friends (name, phone, first_year_attended, tenure, attended_last_year, favorite_driver, favorite_team) VALUES
('Zach Whitehead', '3174453995', 2018, 8, TRUE, 'Kyle Kirkwood', 'Andretti Global Racing'),
('Ben Whitehead', '3175257452', 2019, 6, TRUE, 'Pato O''Ward', 'Arrow McLaren Racing'),
('Luke Calvert', '3179975524', 2021, 6, TRUE, ' Scott Dixon', 'Newgarden Racing'),
('Reid Zimmerman', '2604668049', 2020, 6, TRUE, 'Pato O''Ward', 'Arrow McLaren Racing'),
('Ben Bacon', '3174162783', 2019, 5, TRUE, 'Alex Palou', 'Chip Ganassi Racing'),
('Jake Habig', '3174891488', 2021, 6, TRUE, ' Josef Newgarden', 'Team Penske'),
('Nate Miller', '3176257218', 2020, 5, TRUE, 'Alexander Rossi', 'Rossi Racing'),
('Franco Lanzino', '5079938156', 2021, 2, TRUE, 'Denis Hauger', 'Dale Coyne Racing'),
('Mark Hofstrom', '3868686921', 2020, 2, TRUE, 'Josef Newgarden', 'Team Penske'),
('Drew Calvert', '3174403014', 2021, 7, FALSE, 'Conor Daly', 'Dreyer and Reinbold Racing');

UPDATE friends SET email = 'bensbacon@gmail.com' WHERE name = 'Ben Bacon';
UPDATE friends SET email = 'benjaminmatthewwhitehead@gmail.com' WHERE name = 'Ben Whitehead';
UPDATE friends SET email = 'drewlcalvert@gmail.com' WHERE name = 'Drew Calvert';
UPDATE friends SET email = 'franco.lanzino@remodelhealth.com' WHERE name = 'Franco Lanzino';
UPDATE friends SET email = 'jakehabig52@gmail.com' WHERE name = 'Jake Habig';
UPDATE friends SET email = 'lukec@cultivatenyc.com' WHERE name = 'Luke Calvert';
UPDATE friends SET email = 'mark.hofstrom@remodelhealth.com' WHERE name = 'Mark Hofstrom';
UPDATE friends SET email = 'nwmiller1994@gmail.com' WHERE name = 'Nate Miller';
UPDATE friends SET email = 'reid.zimmerman@remodelhealth.com' WHERE name = 'Reid Zimmerman';
UPDATE friends SET email = 'zacharydwhitehead@gmail.com' WHERE name = 'Zach Whitehead';