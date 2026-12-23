import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Shield } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { createTeam, teamConflictReason } from "@/services/teamService";
import { TEAM_SETUP_PATH } from "@/lib/routes";
import { AppScreen, AuthScreen, Badge, Button, Card, CardTitle, Display, Field, FormMessage } from "@/ui";
import type { CreateTeamResponse, TeamMembership } from "@/types";
import { CopyCodeButton, ShareCodeButton } from "./components/JoinCode";

/** T5: the team exists; the new captain sees the team ID to share. */
function CreatedView({ created, membership }: { created: CreateTeamResponse; membership: TeamMembership }) {
  const navigate = useNavigate();
  const { team } = created;
  return (
    <AppScreen width="narrow" className="px-6 pt-8 md:pt-16">
      <span className="flex size-16 items-center justify-center rounded-full bg-primary text-pitch">
        <Check aria-hidden="true" className="size-8" strokeWidth={2.6} />
      </span>
      <div>
        <Display as="h1" size="xl" role="status">
          {team.name} is ready
        </Display>
        <p className="m-0 mt-2 text-muted-foreground">
          You're the captain. Share the team ID with your players so they can join.
        </p>
      </div>

      <Card variant="pitch" aria-labelledby="team-id-title">
        <CardTitle id="team-id-title" className="font-normal text-pitch-muted">
          Team ID
        </CardTitle>
        <Display as="p" size="lg" className="tracking-[0.06em]">
          {team.joinCode}
        </Display>
        <div className="flex gap-2.5 pt-1">
          <CopyCodeButton code={team.joinCode} variant="default" className="flex-1" />
          <ShareCodeButton
            code={team.joinCode}
            teamName={team.name}
            className="flex-1 border-pitch-line text-pitch-foreground hover:bg-pitch-line"
          />
        </div>
      </Card>

      <Card className="gap-0 py-1">
        <dl className="m-0">
          <div className="flex justify-between gap-3 border-b border-muted py-3">
            <dt className="text-muted-foreground">Team</dt>
            <dd className="m-0 min-w-0 text-right font-semibold">{team.name}</dd>
          </div>
          <div className="flex justify-between gap-3 border-b border-muted py-3">
            <dt className="text-muted-foreground">Location</dt>
            <dd className="m-0 min-w-0 text-right font-semibold">{team.location}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 py-3">
            <dt className="text-muted-foreground">Your role</dt>
            <dd className="m-0">
              <Badge variant="success">Captain</Badge>
            </dd>
          </div>
        </dl>
      </Card>
      <p className="m-0 px-0.5 text-[13px] text-muted-foreground">
        Only captains can see this ID. Find it again any time in Manage team.
      </p>

      <Button className="mt-auto w-full" onClick={() => navigate(`/${membership.teamId}/dashboard`)}>
        Go to dashboard
      </Button>
    </AppScreen>
  );
}

/** T4: create a team; the creator becomes its captain. */
export default function CreateTeamPage() {
  const { addMembership } = useAuth();
  const [form, setForm] = useState({ name: "", location: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ created: CreateTeamResponse; membership: TeamMembership } | null>(null);

  const name = form.name.trim();
  const location = form.location.trim();
  const canSubmit = Boolean(name && location) && !submitting;

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError("");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError("");
    try {
      const created = await createTeam({ name, location });
      const membership = addMembership(created);
      setResult({ created, membership });
    } catch (err) {
      setError(
        teamConflictReason(err)
          ? "You're already on a team. For now you can only be on one team."
          : "Couldn't create the team. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (result) return <CreatedView {...result} />;

  return (
    <AuthScreen
      backTo={TEAM_SETUP_PATH}
      backLabel="Back to get started"
      title="Create a team"
      intro="Tell us about your team. You can change these later."
    >
      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4">
        <Field
          label="Team name"
          name="name"
          autoComplete="organization"
          placeholder="e.g. Gong FC"
          value={form.name}
          onChange={handleChange}
          hint="Players see this name when they join."
          maxLength={60}
          required
        />
        <Field
          label="Location"
          name="location"
          autoComplete="address-level2"
          placeholder="Suburb or area, e.g. Gwynneville"
          value={form.location}
          onChange={handleChange}
          hint="Where the team usually plays."
          maxLength={80}
          required
        />
        <Card className="mt-1 flex-row items-start gap-3 text-sm">
          <Shield aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-pitch" />
          <p className="m-0">
            You'll be the team's <strong>captain</strong>. You manage games and money, and you'll get a team ID to
            share with your players.
          </p>
        </Card>
        {error && <FormMessage>{error}</FormMessage>}
        <Button type="submit" disabled={!canSubmit} className="mt-auto w-full">
          {submitting ? "Creating team…" : "Create team"}
        </Button>
      </form>
    </AuthScreen>
  );
}
