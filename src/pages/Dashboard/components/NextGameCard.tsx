import { MapPin } from "lucide-react";
import type { Game } from "@/types";
import { formatGameDateTime } from "@/lib/formatters";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Display,
  ParticipantStatusBadge,
} from "@/ui";

// TODO: wire Register / Withdraw to the games API once it exists (see mockup screen 4).
function ActionButton({ game }: { game: Game }) {
  if (game.status !== "upcoming") return null;
  if (game.participantStatus === "cancelled") {
    return <Button className="w-full">Register again</Button>;
  }
  return (
    <Button variant="outline" className="w-full">
      {game.participantStatus === "waitingList" ? "Leave the wait list" : "Withdraw from this game"}
    </Button>
  );
}

export default function NextGameCard({ game }: { game: Game }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Next game</CardTitle>
        {game.status === "cancelled" ? (
          <Badge variant="destructive">Game cancelled</Badge>
        ) : (
          <ParticipantStatusBadge status={game.participantStatus} slot={game.participantSlot} />
        )}
      </CardHeader>
      <CardContent>
        <Display as="p" size="sm">
          {formatGameDateTime(game.dateTime)}
        </Display>
        <p className="m-0 text-[15px] font-semibold">{game.title}</p>
        <p className="m-0 flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin aria-hidden="true" className="size-[18px]" />
          {game.venue}
        </p>
      </CardContent>
      <CardFooter>
        <ActionButton game={game} />
      </CardFooter>
    </Card>
  );
}
