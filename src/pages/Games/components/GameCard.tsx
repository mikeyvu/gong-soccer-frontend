import { Link } from "react-router-dom";
import { Card, Display, Progress } from "@/ui";
import { fillPercent, formatGameWhen } from "@/lib/games";
import type { TeamGame } from "@/types";
import { SpotsBadge } from "./GameBadges";

/** One game in the captain's Games list (mockup 9). */
export default function GameCard({ game, to }: { game: TeamGame; to: string }) {
  return (
    <Card interactive asChild className="gap-0">
      <Link to={to} aria-label={`${formatGameWhen(game.startsAt)}, ${game.location}`}>
        <div className="flex items-center justify-between gap-3">
          <Display as="h3" size="xs">
            {formatGameWhen(game.startsAt)}
          </Display>
          <SpotsBadge game={game} />
        </div>
        <p className="m-0 mt-1.5 text-sm text-muted-foreground">
          {game.location} · {game.registeredCount} of {game.maxPlayers} registered
        </p>
        <Progress value={fillPercent(game)} className="mt-3" aria-label="Registered" />
      </Link>
    </Card>
  );
}
