import { useParams } from "react-router-dom";
import { Package } from "lucide-react";
import { AppScreen, ComingSoon, ScreenHeader } from "@/ui";

/** Equipment (mockup 18). Coming soon until the equipment API exists. */
export default function EquipmentPage() {
  const { teamId } = useParams<{ teamId: string }>();

  return (
    <AppScreen>
      <ScreenHeader title="Equipment" backTo={`/${teamId}/team`} backLabel="Back to team" />
      <ComingSoon icon={<Package />} title="Equipment is coming soon">
        You'll keep track of the team's gear and who has it here.
      </ComingSoon>
    </AppScreen>
  );
}
