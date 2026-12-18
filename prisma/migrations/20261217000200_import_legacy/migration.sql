-- Preserve every original table. The old completion times were shared across users.
START TRANSACTION;
INSERT INTO `Event` (id, year, name) VALUES
  (1, NULL, 'Legacy registrations'), (2, 2027, 'Hack the Nest 2027');

INSERT INTO Registration (userEmail, eventId, qr, checkedIn, rsvp, createdAt)
SELECT u.email, 1, u.qr, u.`check`, IF(c.B IS NULL, 'PENDING', 'CONFIRMED'), NULL
FROM `User` u LEFT JOIN _CompletedToUser c ON c.B = u.email AND c.A = 'RSVP';

INSERT INTO EventHackerApp
  (registrationId, submitted, firstName, lastName, phone, age, yog, school,
   country, diet, shirt, experience, outreach, conduct, privacy)
SELECT r.id, c.B IS NOT NULL, a.firstName, a.lastName, a.phone, a.age, a.yog,
       a.school, a.country, a.diet, a.shirt, a.experience, a.outreach, a.conduct, a.privacy
FROM HackerApp a JOIN Registration r ON r.userEmail = a.userEmail AND r.eventId = 1
LEFT JOIN _CompletedToUser c ON c.B = a.userEmail AND c.A = 'HACKERAPP';

INSERT INTO EventVolunteerApp
  (registrationId, submitted, firstName, lastName, phone, age, role, affiliation, diet, shirt)
SELECT r.id, c.B IS NOT NULL, a.firstName, a.lastName, a.phone, a.age, a.role,
       a.affiliation, a.diet, a.shirt
FROM VolunteerApp a JOIN Registration r ON r.userEmail = a.userEmail AND r.eventId = 1
LEFT JOIN _CompletedToUser c ON c.B = a.userEmail AND c.A = 'VOLUNTEERAPP';
COMMIT;
