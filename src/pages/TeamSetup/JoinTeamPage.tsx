import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";
import { Check } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { joinTeam, normalizeJoinCode, teamConflictReason } from "@/services/teamService";
import { TEAM_SETUP_PATH } from "@/lib/routes";
import { AuthScreen, Button, Display, Field } from "@/ui";
import type { JoinTeamResponse, TeamMembership } from "@/types";

function joinErrorMessage(err: unknown): string {
  const conflict = teamConflictReason(err);
  if (conflict === "ALREADY_IN_A_TEAM") return "You're already on another team. For now you can only be on one team.";
  if (conflict === "ALREADY_MEMBER") return "You're already on this team.";
  if (isAxiosError(err) && err.response?.status === 404) {
    return "No team found with that ID. Check it with your captain and try again.";
  }
  return "Couldn't join the team. Please try again.";
}

/** T3: confirmation after joining, on the pitch-green success screen. */
function JoinedView({ joined, membership }: { joined: JoinTeamResponse; membership: TeamMembership }) {
  const navigate = useNavigate();
  const rows = [
    ["Team", joined.team.name],
    ...(joined.team.location ? [["Location", joined.team.location]] : []),
    ["Your role", membership.role === "CAPTAIN" ? "Captain" : "Player"],
  ];
  return (
    <div className="min-h-dvh bg-pitch font-sans text-[15px] text-pitch-foreground">
      <div className="mx-auto flex min-h-dvh max-w-app flex-col px-6 pb-7 pt-8 md:justify-center">
        <div className="flex flex-1 flex-col justify-center md:flex-none">
          <span className="flex size-[88px] items-center justify-center rounded-full bg-primary text-pitch">
            <Check aria-hidden="true" className="size-11" strokeWidth={2.6} />
          </span>
          <Display as="h1" size="xl" className="mt-8" role="status">
            You're on {joined.team.name}
          </Display>
          <p className="m-0 mt-3 text-[17px] leading-relaxed text-pitch-muted">
            You joined as a player. Top up your balance and you're ready to register for games.
          </p>
          <dl className="m-0 mt-7 border-t border-pitch-line">
            {rows.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 border-b border-pitch-line py-3 last:border-b-0">
                <dt className="text-pitch-muted">{label}</dt>
                <dd className="m-0 min-w-0 text-right font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Button className="w-full md:mt-8" onClick={() => navigate(`/${membership.teamId}/dashboard`)}>
          Go to dashboard
        </Button>
      </div>
    </div>
  );
}

/** T2: join an existing team with the code from its captain. */
export default function JoinTeamPage() {
  const { addMembership } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ joined: JoinTeamResponse; membership: TeamMembership } | null>(null);

  const joinCode = normalizeJoinCode(code);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!joinCode || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const joined = await joinTeam(joinCode);
      const membership = addMembership(joined);
      setResult({ joined, membership });
    } catch (err) {
      setError(joinErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (result) return <JoinedView {...result} />;

  return (
    <AuthScreen
      backTo={TEAM_SETUP_PATH}
      backLabel="Back to get started"
      title="Join a team"
      intro="Ask your captain for the team ID. They'll find it in Manage team."
    >
      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4">
        <Field
          label="Team ID"
          name="joinCode"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="GS-0000"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setError("");
          }}
          hint="Letters and numbers. Capitals don't matter."
          error={error || undefined}
          required
          className="h-16 text-center font-display text-[32px] font-bold uppercase tracking-[0.12em]"
        />
        <Button type="submit" disabled={!joinCode || submitting} className="mt-auto w-full">
          {submitting ? "Joining…" : "Join team"}
        </Button>
      </form>
    </AuthScreen>
  );
}
