import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import QRCode from "react-qr-code";
import AuthNav from "app/components/AuthNav";
import { authOptions } from "utils/auth";
import { participantEvent, currentYear } from "utils/event";
import Confirmation from "./Confirmation";
import DashboardButton from "./DashboardButton";

interface Props {
  searchParams: { confirm: string | undefined };
}

const Dashboard = async ({ searchParams }: Props) => {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/login");
  const { event, registration } = await participantEvent(session.user.email);
  const available = event.registrationOpen ? "INCOMPLETE" : "UNAVAILABLE";

  return (
    <div className="min-h-screen bg-black">
      <AuthNav />
      <section className="pt-32">
        <h2 className="gradient-text mb-8">dashboard {currentYear}</h2>
        <h3 className="mb-8 text-3xl font-semibold text-gold">
          welcome back, {session?.user?.name ?? session?.user?.email}
        </h3>

        {!event.registrationOpen && <p>Registration is closed.</p>}
        <Confirmation
          confirm={
            (searchParams.confirm === "hackerapp" &&
              registration?.hackerApp?.submitted) ||
            (searchParams.confirm === "volunteerapp" &&
              registration?.volunteerApp?.submitted)
              ? searchParams.confirm
              : undefined
          }
        />

        <div className="flex w-full flex-col gap-8 lg:flex-row">
          {registration && (
            <div className="rounded-md bg-white p-4">
              <QRCode className="mx-auto" size={224} value={registration.qr} />
            </div>
          )}
          <div className="flex w-full flex-col gap-8">
            <DashboardButton
              name="hacker registration"
              href="/app/hacker"
              status={
                registration?.hackerApp?.submitted ? "COMPLETE" : available
              }
            />
            <DashboardButton
              name="volunteer registration"
              href="/app/volunteer"
              status={
                registration?.volunteerApp?.submitted ? "COMPLETE" : available
              }
            />
            <DashboardButton
              name="rsvp"
              status={
                registration?.rsvp === "CONFIRMED" ? "COMPLETE" : "UNAVAILABLE"
              }
            />
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
