import { useState, type ReactNode } from "react"
import { Clock, Home, CalendarDays, Wallet, Shield, Plus, MapPin, Users, User, ArrowUpRight } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Amount,
  AppScreen,
  Badge,
  BottomNav,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  ComingSoon,
  CountBadge,
  Display,
  Eyebrow,
  Field,
  IconTile,
  ListRow,
  MemberAvatar,
  Pagination,
  ParticipantStatusBadge,
  Progress,
  ScreenHeader,
  Segmented,
  StatTile,
  ToggleGroup,
  ToggleGroupItem,
  type NavItem,
} from "@/ui"
import type { ParticipantStatus } from "@/types"

const aud = (n: number) => `$${n.toFixed(2)}`

const NAV: NavItem[] = [
  { to: "/ui", label: "Home", icon: Home, end: true },
  { to: "/ui/games", label: "Games", icon: CalendarDays },
  { to: "/ui/finance", label: "Finance", icon: Wallet },
  { to: "/ui/team", label: "Team", icon: Shield },
]

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 pt-6">
      <Eyebrow as="h2" className="uppercase tracking-wider">
        {title}
      </Eyebrow>
      {children}
    </section>
  )
}

/**
 * Dev-only reference page for the design system (route /ui).
 * The top half is the player dashboard from the mockup, built only from
 * "@/ui"; the rest shows each component and its variants.
 */
export default function UiPreviewPage() {
  const [status, setStatus] = useState<ParticipantStatus | "open">("open")
  const [filter, setFilter] = useState<"all" | "in" | "out">("all")
  const [amount, setAmount] = useState("50")
  const [page, setPage] = useState(4)

  return (
    <AppScreen bottomNav={<BottomNav items={NAV} label="Captain sections" />}>
      <ScreenHeader
        eyebrow="Your team"
        title="Gong FC"
        action={
          <Button variant="outline" size="icon" aria-label="Profile and log out">
            <User aria-hidden="true" />
          </Button>
        }
      />

      {/* Example: player dashboard (mockup screen 4) */}
      <Card variant="pitch">
        <CardTitle className="font-normal text-pitch-muted">Your balance</CardTitle>
        <div className="flex items-center justify-between gap-3">
          <Display as="p" size="lg">$42.50</Display>
          <Button size="sm">
            <Plus aria-hidden="true" strokeWidth={2.4} />
            Top up
          </Button>
        </div>
        <p className="m-0 text-[13px] text-pitch-muted">Enough for 4 more games at $10 each</p>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Next game</CardTitle>
          {status !== "open" && <ParticipantStatusBadge status={status} slot={status === "waitingList" ? 2 : undefined} />}
        </CardHeader>
        <CardContent>
          <Display as="p" size="sm">Sat 6 Dec · 4:00 pm</Display>
          <p className="m-0 flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin aria-hidden="true" className="size-[18px]" /> Beaton Park, Gwynneville
          </p>
          <p className="m-0 flex items-center gap-2 text-sm text-muted-foreground">
            <Users aria-hidden="true" className="size-[18px]" /> 14 of 18 spots taken · $10 a game
          </p>
          <Progress value={14} max={18} aria-label="Spots taken" className="mt-2" />
        </CardContent>
        <CardFooter className="flex-col items-stretch">
          {status === "open" || status === "cancelled" ? (
            <Button className="w-full" onClick={() => setStatus("registered")}>
              {status === "open" ? "Register for this game" : "Register again"}
            </Button>
          ) : (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="w-full">
                  {status === "registered" ? "Withdraw from this game" : "Leave the wait list"}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Withdraw from Sat 6 Dec?</AlertDialogTitle>
                  <AlertDialogDescription>Your spot goes to the next player on the wait list.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep my spot</AlertDialogCancel>
                  <AlertDialogAction onClick={() => setStatus("cancelled")}>Withdraw</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
          <button
            type="button"
            className="h-11 text-[13px] font-medium text-muted-foreground underline-offset-4 hover:underline"
            onClick={() => setStatus(status === "waitingList" ? "open" : "waitingList")}
          >
            Preview: {status === "waitingList" ? "reset" : "show wait list state"}
          </button>
        </CardFooter>
      </Card>

      <ListRow
        to="/ui"
        leading={
          <IconTile>
            <Clock />
          </IconTile>
        }
        title="Game history"
        subtitle="12 games played this season"
      />

      {/* Component reference */}
      <Section title="Buttons">
        <Button>Primary action</Button>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline">Back</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="destructive">Cancel game</Button>
          <Button variant="ghost">Ghost</Button>
        </div>
        <div className="flex items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="sm" variant="outline">Decline</Button>
          <Button size="icon" variant="outline" aria-label="Add">
            <Plus aria-hidden="true" />
          </Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section title="Badges">
        <div className="flex flex-wrap gap-2">
          <ParticipantStatusBadge status="registered" />
          <ParticipantStatusBadge status="waitingList" slot={2} />
          <ParticipantStatusBadge status="cancelled" />
          <Badge variant="destructive">Declined</Badge>
          <Badge variant="success">Approved</Badge>
          <CountBadge count={3} label="3 requests waiting" />
        </div>
      </Section>

      <Section title="Fields">
        <Field label="Email" type="email" placeholder="you@email.com" autoComplete="email" />
        <Field label="Team code" hint="From your team admin, e.g. GONG-24" />
        <Field label="Fee each" prefix="$" defaultValue="10.00" inputMode="decimal" />
        <Field label="Password" type="password" error="Use at least 8 characters." defaultValue="abc" />
        <Eyebrow>Amount presets (ToggleGroup)</Eyebrow>
        <ToggleGroup type="single" value={amount} onValueChange={(v) => v && setAmount(v)} aria-label="Top-up amount" className="grid grid-cols-3">
          {["20", "50", "100"].map((v) => (
            <ToggleGroupItem key={v} value={v}>
              ${v}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Section>

      <Section title="Pages">
        <Pagination page={page} totalPages={12} onChange={setPage} />
      </Section>

      <Section title="Stats and money">
        <div className="grid grid-cols-2 gap-2.5">
          <StatTile onPitch value="12" label="Games played" />
          <StatTile value="$120" label="Spent on games" />
        </div>
        <Segmented
          label="Filter transactions"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All" },
            { value: "in", label: "Money in" },
            { value: "out", label: "Money out" },
          ]}
        />
        <Card className="gap-0 py-0">
          {[
            { what: "Top up · Liam Nguyen", sub: "Today · Ref GS-0142", v: 50 },
            { what: "Pitch hire · Beaton Park", sub: "Fri 28 Nov", v: -120 },
          ]
            .filter((t) => filter === "all" || (filter === "in" ? t.v > 0 : t.v < 0))
            .map((t) => (
              <ListRow
                key={t.what}
                variant="plain"
                leading={
                  <IconTile className={t.v > 0 ? "bg-success-soft text-success" : "bg-destructive-soft text-destructive"}>
                    <ArrowUpRight className={t.v > 0 ? "rotate-180" : undefined} />
                  </IconTile>
                }
                title={t.what}
                subtitle={t.sub}
                trailing={<Amount value={t.v} format={aud} />}
              />
            ))}
        </Card>
      </Section>

      <Section title="Members">
        <Card className="gap-0 py-0">
          {["Ana Silva", "Liam Nguyen", "Matt Lee"].map((n, i) => (
            <ListRow
              key={n}
              variant="plain"
              leading={<MemberAvatar name={n} />}
              title={n}
              trailing={<Amount value={[112, 42.5, -20][i]} format={aud} signed={false} />}
            />
          ))}
        </Card>
        <Card variant="dashed">Nobody's waiting yet. New sign-ups queue here once the game is full.</Card>
      </Section>

      <Section title="Coming soon">
        <ComingSoon icon={<CalendarDays />} title="Games are coming soon">
          You'll create games here and see who's registered.
        </ComingSoon>
      </Section>
    </AppScreen>
  )
}
