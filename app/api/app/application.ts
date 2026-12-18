import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { ServerClient } from "postmark";
import {
  hackerSchema,
  volunteerSchema,
  hackerDraft,
  volunteerDraft,
} from "app/app/schemas";
import { prisma } from "db";
import { authOptions } from "utils/auth";
import { currentEvent, currentYear } from "utils/event";

const application = (role: "hacker" | "volunteer", submit: boolean) => {
  return async (req: NextRequest) => {
    const session = await getServerSession(authOptions);
    const email = session?.user?.email;
    if (!email || email === "ADMIN")
      return NextResponse.json(null, { status: 403 });

    const event = await currentEvent();
    if (
      !event.registrationOpen ||
      req.headers.get("x-event-year") !== String(currentYear)
    )
      return NextResponse.json(null, { status: 409 });

    const schemas = submit
      ? { hacker: hackerSchema(currentYear), volunteer: volunteerSchema }
      : { hacker: hackerDraft, volunteer: volunteerDraft };
    const parsed = schemas[role].safeParse(await req.json().catch(() => null));
    if (!parsed.success || !Object.keys(parsed.data).length)
      return NextResponse.json(null, { status: 400 });

    const saved = await prisma
      .$transaction(async (tx) => {
        await tx.user.upsert({
          where: { email },
          update: {},
          create: { email },
        });
        const key = { userEmail: email, eventId: event.id };
        const { id } = await tx.registration.upsert({
          where: { userEmail_eventId: key },
          create: key,
          update: {},
        });
        const data = submit
          ? { ...parsed.data, submitted: true, submittedAt: new Date() }
          : parsed.data;
        // Reject late autosaves and repeated submissions, even from another tab.
        const args = {
          where: { registrationId: id, submitted: false },
          create: { registrationId: id, ...data },
          update: data,
        };
        if (role === "hacker") await tx.hackerApp.upsert(args);
        else await tx.volunteerApp.upsert(args);
        return true;
      })
      .catch((error) => {
        if (error.code === "P2002") return false;
        throw error;
      });
    if (!saved) return NextResponse.json(null, { status: 409 });

    if (submit) {
      try {
        await new ServerClient(
          process.env.POSTMARK_API_TOKEN,
        ).sendEmailWithTemplate({
          From: "hello@hackthenest.org",
          To: email,
          TemplateAlias: `${role}Confirmation`,
          TemplateModel: {
            name: parsed.data.firstName,
            email,
            year: currentYear,
          },
          MessageStream: "outbound",
        });
      } catch {
        // eslint-disable-next-line no-console
        console.error(
          "Application saved but confirmation email failed",
          role,
          currentYear,
        );
      }
    }
    return NextResponse.json({ saved: true });
  };
};

export default application;
