import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "db";
import { authOptions } from "utils/auth";
import { currentYear } from "utils/event";

const registrations = (
  list: "users" | "emails" | "hackers" | "volunteers" | "incomplete" | "rsvp",
) => {
  return async (req: NextRequest) => {
    const session = await getServerSession(authOptions);
    if (session?.user?.email !== "ADMIN")
      return NextResponse.json(null, { status: 403 });
    const year = req.nextUrl.searchParams.get("year") ?? String(currentYear);
    if (year !== "legacy" && !/^[1-9]\d{3}$/.test(year))
      return NextResponse.json(null, { status: 400 });
    const where: Prisma.RegistrationWhereInput = {
      event: { year: year === "legacy" ? null : Number(year) },
    };
    if (list === "users") {
      return NextResponse.json(
        await prisma.registration.findMany({
          where,
          include: { hackerApp: true, volunteerApp: true },
        }),
      );
    }
    if (list === "hackers") where.hackerApp = { submitted: true };
    if (list === "incomplete") where.hackerApp = { submitted: false };
    if (list === "volunteers") where.volunteerApp = { submitted: true };
    if (list === "rsvp") where.rsvp = "CONFIRMED";
    const rows = await prisma.registration.findMany({
      where,
      select: { userEmail: true },
    });
    const key = list === "hackers" || list === "volunteers" ? list : "emails";
    return NextResponse.json({ [key]: rows.map((row) => row.userEmail) });
  };
};

export default registrations;
