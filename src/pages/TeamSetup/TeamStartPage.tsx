import { Link } from "react-router-dom";
import { ChevronRight, Plus, UserPlus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { AuthScreen, Card } from "@/ui";
import { TEAM_SETUP_PATH } from "@/lib/routes";

function Option({
  to,
  icon,
  iconClass,
  title,
  description,
}: {
  to: string;
  icon: React.ReactNode;
  iconClass: string;
  title: string;
  description: string;
}) {
  return (
    <Card asChild interactive className="flex-row items-center gap-4 py-5">
      <Link to={to}>
        <span
          aria-hidden="true"
          className={`flex size-[52px] shrink-0 items-center justify-center rounded-tile [&_svg]:size-6 ${iconClass}`}
        >
          {icon}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[17px] font-semibold">{title}</span>
          <span className="mt-0.5 block text-sm text-muted-foreground">{description}</span>
        </span>
        <ChevronRight aria-hidden="true" className="size-5 shrink-0" />
      </Link>
    </Card>
  );
}

/** T1: a signed-in user with no team picks between creating and joining one. */
export default function TeamStartPage() {
  const { auth, logout } = useAuth();
  const firstName = auth.user?.fullName?.split(" ")[0];

  return (
    <AuthScreen
      title="Find your team"
      intro={
        <>
          {firstName ? `Hi ${firstName}, welcome aboard. ` : ""}
          Start a new team or join the team you play with.
        </>
      }
      footer={
        <>
          Wrong account?{" "}
          <button
            type="button"
            onClick={logout}
            className="inline-flex h-11 items-center font-semibold text-foreground underline-offset-4 hover:underline"
          >
            Log out
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <Option
          to={`${TEAM_SETUP_PATH}/create`}
          icon={<Plus strokeWidth={2.4} />}
          iconClass="bg-primary text-primary-foreground"
          title="Create a new team"
          description="You'll be the captain and get a team ID to share."
        />
        <Option
          to={`${TEAM_SETUP_PATH}/join`}
          icon={<UserPlus />}
          iconClass="bg-pitch text-primary"
          title="Join an existing team"
          description="Enter the team ID your captain gave you."
        />
      </div>
    </AuthScreen>
  );
}
