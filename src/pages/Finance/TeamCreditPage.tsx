import { useParams } from "react-router-dom";
import { Wallet } from "lucide-react";
import ProfileMenu from "@/components/ProfileMenu";
import { AppScreen, ComingSoon, ScreenHeader } from "@/ui";

/** Opened from the Team's credit card. What it will show isn't decided yet. */
export default function TeamCreditPage() {
  const { teamId } = useParams<{ teamId: string }>();

  return (
    <AppScreen>
      <ScreenHeader title="Team's credit" backTo={`/${teamId}/finance`} backLabel="Back to finance" action={<ProfileMenu />} />
      <ComingSoon icon={<Wallet />} title="Team's credit is coming soon">
        You'll see more here about the money your team is free to spend.
      </ComingSoon>
    </AppScreen>
  );
}
