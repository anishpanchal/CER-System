--auth_user (Django Auth Table - Admin & Students)--
CREATE TABLE auth_user (
    id SERIAL PRIMARY KEY,
    password VARCHAR(128) NOT NULL,
    last_login TIMESTAMP WITH TIME ZONE NULL,
    is_superuser BOOLEAN NOT NULL DEFAULT FALSE,
    username VARCHAR(150) NOT NULL UNIQUE,
    first_name VARCHAR(150) NOT NULL,
    last_name VARCHAR(150) NOT NULL,
    email VARCHAR(254) NOT NULL,
    is_staff BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    date_joined TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

SELECT * FROM auth_user;


--events_studentprofile (Student Academic Details)--

CREATE TABLE events_studentprofile (
    id BIGSERIAL PRIMARY KEY,
    roll_number VARCHAR(50) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    branch VARCHAR(100) NOT NULL,
    year INTEGER NULL,
    user_id INTEGER NOT NULL UNIQUE,
    CONSTRAINT fk_student_user FOREIGN KEY (user_id) 
        REFERENCES auth_user(id) ON DELETE CASCADE
);

SELECT * FROM events_studentprofile;

--events_event (Events Published by Admin)--

CREATE TABLE events_event (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    date DATE NOT NULL,
    venue VARCHAR(200) NOT NULL,
    image VARCHAR(100) NULL
);


SELECT * FROM events_event;

--events_registration (Student Event Registrations)--


CREATE TABLE events_registration (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(254) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    branch VARCHAR(100) NOT NULL,
    year INTEGER NOT NULL,
    registered_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    event_id BIGINT NOT NULL,
    user_id INTEGER NULL,
    CONSTRAINT fk_registration_event FOREIGN KEY (event_id) 
        REFERENCES events_event(id) ON DELETE CASCADE,
    CONSTRAINT fk_registration_user FOREIGN KEY (user_id) 
        REFERENCES auth_user(id) ON DELETE SET NULL
);


SELECT * FROM events_registration;

-- Index for fast user lookup
CREATE INDEX idx_registration_user ON events_registration(user_id);
CREATE INDEX idx_registration_event ON events_registration(event_id);


--events_missingeventrequest (Missing Event Proposals)--


CREATE TABLE events_missingeventrequest (
    id BIGSERIAL PRIMARY KEY,
    student_name VARCHAR(150) NOT NULL,
    email VARCHAR(254) NOT NULL,
    event_name VARCHAR(200) NOT NULL,
    related_event VARCHAR(200) NULL,
    category VARCHAR(50) NOT NULL,
    reason TEXT NOT NULL,
    additional_suggestions TEXT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);


SELECT * FROM events_missingeventrequest;

--Live Student Demand & Analytics Queries--

SELECT 
    event_name,
    category,
    COUNT(id) AS total_requests
FROM events_missingeventrequest
GROUP BY event_name, category
ORDER BY total_requests DESC
LIMIT 10;


--Category-wise Student Demand Breakdown--

SELECT 
    category,
    COUNT(id) AS request_count
FROM events_missingeventrequest
GROUP BY category
ORDER BY request_count DESC;


--Status Breakdown of Requests (Pending vs Planned vs Rejected)--


SELECT 
    status,
    COUNT(id) AS total
FROM events_missingeventrequest
GROUP BY status;


--Event & Registration Queries--

SELECT id, title, description, date, venue, image 
FROM events_event 
WHERE date >= CURRENT_DATE 
ORDER BY date ASC;


--Event Popularity / Total Headcount per Event--

SELECT 
    e.title AS event_title,
    e.venue,
    e.date,
    COUNT(r.id) AS total_registered_students
FROM events_event e
LEFT JOIN events_registration r ON e.id = r.event_id
GROUP BY e.id, e.title, e.venue, e.date
ORDER BY total_registered_students DESC;


--Student Dashboard Query (JOIN with Event Details)--

SELECT 
    r.id AS registration_id,
    e.title AS event_title,
    e.venue,
    e.date AS event_date,
    r.registered_at
FROM events_registration r
INNER JOIN events_event e ON r.event_id = e.id
WHERE r.user_id = 1
ORDER BY r.registered_at DESC;


--Duplicate Registration Check--


SELECT COUNT(*) 
FROM events_registration 
WHERE user_id = 1 AND event_id = 2;



--Update Request Status by Admin--

UPDATE events_missingeventrequest
SET status = 'Added to Event Schedule'
WHERE id = 1;


--Cancel / Delete Student Registration--

DELETE FROM events_registration
WHERE id = 5 AND user_id = 1;




