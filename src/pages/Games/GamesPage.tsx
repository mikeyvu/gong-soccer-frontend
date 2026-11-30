import { CalendarDays } from "lucide-react";
import CaptainBottomNav from "@/components/CaptainBottomNav";
import { AppScreen, ComingSoon, ScreenHeader } from "@/ui";

/** Games tab (mockup 9). Coming soon until the games API exists. */
export default function GamesPage() {
  return (
    <AppScreen bottomNav={<CaptainBottomNav />}>
      <ScreenHeader title="Games" />
      <ComingSoon icon={<CalendarDays />} title="Games are coming soon">
        You'll create games here and see who's registered.
      </ComingSoon>
    </AppScreen>
  );
}
