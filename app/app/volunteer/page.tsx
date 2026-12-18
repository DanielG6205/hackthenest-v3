import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "utils/auth";
import { participantEvent, currentYear } from "utils/event";
import AppForm from "./AppForm";

const ApplicationPage = async () => {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/login");
  const { event, registration } = await participantEvent(session.user.email);
  const app = registration?.volunteerApp;
  if (!event.registrationOpen || app?.submitted) redirect("/dashboard");

  return (
    <>
      <h2 className="gradient-text pb-8 text-3xl">
        volunteer registration {currentYear}
      </h2>
      <AppForm app={app ?? undefined} year={currentYear} />
    </>
  );
};

export default ApplicationPage;
