// Read-only cutover check. Run before allowing writes on the new release.
require("dotenv").config();
const assert = require("node:assert/strict");
const { PrismaClient } = require("@prisma/client");
const db = new PrismaClient();

async function verify() {
  const [summary] = await db.$queryRaw`
    SELECT COUNT(*) AS accounts,
      COUNT(r.id) AS registrations,
      COUNT(h.userEmail) AS hackers, COUNT(v.userEmail) AS volunteers,
      SUM(eh.submitted) AS submittedHackers, SUM(ev.submitted) AS submittedVolunteers,
      COUNT(CASE WHEN r.id IS NULL OR NOT (
        r.qr = u.qr AND r.checkedIn = u.\`check\` AND
        (r.rsvp = 'CONFIRMED') = (cr.B IS NOT NULL) AND
        (h.userEmail IS NULL) = (eh.registrationId IS NULL) AND
        (v.userEmail IS NULL) = (ev.registrationId IS NULL) AND
        COALESCE(eh.submitted, 0) = (ch.B IS NOT NULL) AND
        COALESCE(ev.submitted, 0) = (cv.B IS NOT NULL) AND
        (h.firstName,h.lastName,h.phone,h.age,h.yog,h.school,h.country,h.diet,
         h.shirt,h.experience,h.outreach,h.conduct,h.privacy) <=>
        (eh.firstName,eh.lastName,eh.phone,eh.age,eh.yog,eh.school,eh.country,eh.diet,
         eh.shirt,eh.experience,eh.outreach,eh.conduct,eh.privacy) AND
        (v.firstName,v.lastName,v.phone,v.age,v.role,v.affiliation,v.diet,v.shirt) <=>
        (ev.firstName,ev.lastName,ev.phone,ev.age,ev.role,ev.affiliation,ev.diet,ev.shirt)
      ) THEN 1 END) AS mismatches
    FROM User u
    LEFT JOIN Registration r ON r.userEmail=u.email AND r.eventId=1
    LEFT JOIN HackerApp h ON h.userEmail=u.email
    LEFT JOIN VolunteerApp v ON v.userEmail=u.email
    LEFT JOIN EventHackerApp eh ON eh.registrationId=r.id
    LEFT JOIN EventVolunteerApp ev ON ev.registrationId=r.id
    LEFT JOIN _CompletedToUser ch ON ch.B=u.email AND ch.A='HACKERAPP'
    LEFT JOIN _CompletedToUser cv ON cv.B=u.email AND cv.A='VOLUNTEERAPP'
    LEFT JOIN _CompletedToUser cr ON cr.B=u.email AND cr.A='RSVP'`;
  console.table(
    Object.fromEntries(
      Object.entries(summary).map(([key, value]) => [key, Number(value)]),
    ),
  );
  assert.equal(Number(summary.mismatches), 0, "Legacy records differ");
  const event = await db.event.findUniqueOrThrow({
    where: { year: 2027 },
    include: { _count: true },
  });
  assert.equal(event.registrationOpen, false);
  assert.equal(event._count.registrations, 0, "2027 must start empty");
}

verify()
  .catch(() => {
    console.error(
      "Cutover verification failed. Keep writes paused and investigate.",
    );
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
