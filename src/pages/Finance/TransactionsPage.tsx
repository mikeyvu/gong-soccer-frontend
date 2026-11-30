import { useParams } from "react-router-dom";
import { ListOrdered } from "lucide-react";
import { AppScreen, ComingSoon, ScreenHeader } from "@/ui";

/** Transaction history (mockup 15). Coming soon until the transactions API exists. */
export default function TransactionsPage() {
  const { teamId } = useParams<{ teamId: string }>();

  return (
    <AppScreen>
      <ScreenHeader title="Transactions" backTo={`/${teamId}/finance`} backLabel="Back to finance" />
      <ComingSoon icon={<ListOrdered />} title="Transaction history is coming soon">
        Every top-up, game fee and expense will show here.
      </ComingSoon>
    </AppScreen>
  );
}
