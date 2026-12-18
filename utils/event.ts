import { prisma } from "db";

export const currentYear = Number(process.env.CURRENT_EVENT_YEAR ?? 2027);

export const currentEvent = () =>
  prisma.event.findUniqueOrThrow({ where: { year: currentYear } });

export const participantEvent = async (userEmail: string) => {
  const event = await currentEvent();
  const registration = await prisma.registration.findUnique({
    where: { userEmail_eventId: { userEmail, eventId: event.id } },
    include: { hackerApp: true, volunteerApp: true },
  });
  return { event, registration };
};
