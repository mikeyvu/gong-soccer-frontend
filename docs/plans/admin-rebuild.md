# Plan: rebuild the admin (captain) screens

Status: plan only, nothing built yet. Decisions from review are in section 6.
Mockup: https://claude.ai/artifact/HA5Dzkgs2KZVJwJEMboRnt (page "Mockup", row "Admin", screens 8–18).
Related: `docs/build-notes.md`, `docs/backend-api-requirements.md`, `src/ui/README.md`.

## Goal

Captains get the mockup's admin app: a bottom tab bar (**Home / Games / Finance / Team**) instead of the "Manage team" link card on the dashboard. The content of Manage team and Fund management moves into the Finance and Team tabs. Games, transactions and equipment follow once the backend has them.

Captain is the "Admin" of the mockup. **Decided: the app says "Captain" everywhere**, never "Admin": "Your team · Captain", a "Captain" badge in the member list. The role stays `CAPTAIN` in code.

---

## 1. Navigation model

### Routes

| Route | Screen (mockup #) | Who | Bottom bar | Back goes to |
|---|---|---|---|---|
| `/:teamId/dashboard` | Home (8 for captains, 4 for players) | everyone | captains only | — (tab root) |
| `/:teamId/games` | Games (9) | captain | yes | — (tab root) |
| `/:teamId/games/new` | Create game (10) | captain | no | `/:teamId/games` |
| `/:teamId/games/:gameId` | Game details (11) | captain* | no | `/:teamId/games` (captain) / dashboard (player) |
| `/:teamId/games/:gameId/edit` | Edit game (10, prefilled) | captain | no | `/:teamId/games/:gameId` |
| `/:teamId/games/:gameId/players` | Player list (12) | captain* | no | `/:teamId/games/:gameId` |
| `/:teamId/history` | Game history (7) | everyone | no | role home (see below) |
| `/:teamId/finance` | Finance (13) | captain | yes | — (tab root) |
| `/:teamId/finance/top-ups` | Top-up requests (14) | captain | no | `/:teamId/finance` |
| `/:teamId/finance/transactions` | Transaction history (15) | captain | no | `/:teamId/finance` |
| `/:teamId/team` | Team (16) | captain | yes | — (tab root) |
| `/:teamId/team/members` | Member list (17) | captain | no | `/:teamId/team` |
| `/:teamId/team/equipment` | Equipment (18) | captain | no | `/:teamId/team` |
| `/:teamId/top-up` | Top up (5–6) | everyone | no | role home (see below) |

\* Game details and Player list are captain-only for now. The player side of a game (Register / Withdraw) is a separate piece of work; when it lands, the same route can serve players with the edit/cancel actions hidden by `RoleGate`.

### Which screens show the bar

- **Tab roots only:** Home, Games, Finance, Team. This matches the mockup (sub-screens like Game details, Top-up requests and Member list have a Back button and no bar) and the existing rule in `AppScreen` ("`<BottomNav>` on tab root screens only").
- **Players get no bar (decided).** A player has only one tab (Home), so a bar would be noise. The player dashboard stays as it is today.

### Home is shared

`/:teamId/dashboard` stays one page for both roles. For captains it adds:
- the eyebrow "Your team · Captain" (via `TeamSwitcher`, which already shows the role),
- the bottom bar,
- and **drops the "Manage team" `ListRow`** (the user's main ask).

The Home tab must use `end` on its `NavLink` so it isn't active on other routes.

### Bar items

One shared constant so every tab root renders the same bar:

```ts
// src/lib/adminNav.ts
export function adminNavItems(teamId: string): NavItem[] {
  return [
    { to: `/${teamId}/dashboard`, label: "Home", icon: Home, end: true },
    { to: `/${teamId}/games`, label: "Games", icon: Volleyball /* or CircleDot */ },
    { to: `/${teamId}/finance`, label: "Finance", icon: WalletCards },
    { to: `/${teamId}/team`, label: "Team", icon: Shield },
  ];
}
```

A small wrapper `AdminBottomNav` (in `src/components/`) reads `teamId` from the route and renders `<BottomNav label="Captain sections" items={adminNavItems(teamId)} />`, or nothing for non-captains. Tab roots pass it as `AppScreen bottomNav={<AdminBottomNav />}`.

All four tabs are in the bar from the first PR. A tab whose backend isn't ready opens a **coming soon** screen (see section 3).

Note: NavLink marks a tab active for its sub-routes too (`/finance/top-ups` would light Finance), but sub-screens don't render the bar, so this doesn't matter.

### Captain-only guard

- Keep `ProtectedRoute minRole="CAPTAIN"` on every captain route. A player who types the URL is sent to their home.
- **Small fix to include:** `ProtectedRoute` checks the role of `activeMembership`, not of the team in the URL. With more than one team, a captain of team A could open `/B/finance` while A is active. Check the membership that matches `:teamId` instead (it already looks that membership up). Same idea in `useRole` if a `teamId` is present.
- Group the captain routes under one layout route in `App.tsx` to avoid repeating the guard:

```tsx
<Route path="/:teamId" element={<ProtectedRoute minRole="CAPTAIN"><Outlet /></ProtectedRoute>}>
  <Route path="games" … />
  <Route path="finance" … />
  …
</Route>
```

### Old routes

| Old | New | How |
|---|---|---|
| `/:teamId/manage` | `/:teamId/team` | `<Navigate replace>` (keeps bookmarks working) |
| `/:teamId/manage/fund` | `/:teamId/finance` | `<Navigate replace>` |

Keep the redirects for one release, then remove them. A small `RedirectWithTeam` helper is needed because `<Navigate>` doesn't fill in `:teamId` itself.

### Role-aware Back (from build notes)

Shared screens (Top up, Game history) must go back to the role's home, never a hard-coded player route. Both roles' home is `/:teamId/dashboard` today, so the safe rule is:

- Add `roleHomePath(teamId, role)` in `src/lib/routes.ts` that returns `/${teamId}/dashboard` for both roles now. Shared screens call it instead of building the path themselves. If captains ever get a different home, only this function changes.
- Captain sub-screens go back to their **tab root** (Top-up requests → Finance, Member list → Team), as in the mockup.
- Don't use `navigate(-1)`: it breaks on deep links and after a redirect.

---

## 2. Screen-by-screen mapping

| # | Mockup screen | Today | Plan | New `@/ui` / components |
|---|---|---|---|---|
| 8 | Admin home | `DashboardPage` + "Manage team" card | Same page; remove the card, add the bar for captains. Next game + Game history cards stay off until the games API exists (they're already built: `NextGameCard`, `GameHistoryCard`). | `AdminBottomNav` |
| 9 | Games | — | New `GamesPage`: "Create game" button + "Upcoming" list. | `GameCard` (date, venue, "14 of 18 registered", `Progress`, chip). Chip text from a helper: "4 spots left" / "Full · 3 waiting". |
| 10 | Create game | — | New `GameFormPage` (create and edit). Fields: Date, Kick-off, Location, Max players, Fee each ($). Hint under the form about the wait list. Pinned "Publish game" via `AppScreen footer`. | Uses `Field`; date/time are native `type="date"` / `type="time"` inputs. |
| 11 | Game details | — | New `GameDetailsPage`: details card (date/time, location, fee + collected), pitch card "Registered N / max" with `Progress tone="onPitch"`, Player list link with stacked avatars, Edit game / Cancel game (cancel in an `AlertDialog`). | `DetailRow` (icon tile + label + value), `AvatarStack` |
| 12 | Player list | — | New `GamePlayersPage`: Confirmed (grid of names, "14 of 18") and Wait list (numbered, "Joined Mon 1 Dec"); empty wait list uses a dashed card. | — |
| 13 | Finance | `ManageTeamPage` (fund card) + `FundManagementPage` top part | New `FinancePage`: pitch card "Team fund" (reuse `TeamFundCard`, add optional In/Out this month row), `ListRow` "Top-up requests" with `CountBadge`, `ListRow` "Transaction history". | `TeamFundCard` gets optional `monthIn` / `monthOut` (hidden when missing) |
| 14 | Top-up requests | `FundManagementPage` → `PendingRequestsCard` | New `TopUpRequestsPage`: move the paginated list, approve/reject, 409 handling and race guard from `FundManagementPage` unchanged. Restyle rows as the mockup's cards (avatar, name, ref, date, amount, Decline / Approve). Intro line: "Match each reference with a deposit in the club account before you approve it." | `TopUpRequestCard` (replaces the row inside `PendingRequestsCard`). "Ref" is hidden until the API returns one. |
| 15 | Transaction history | — | New `TransactionsPage`: `Segmented` All / Money in / Money out, list with `Amount` (signed). | `TransactionRow` |
| 16 | Team | `ManageTeamPage` → `TeamInfoCard` | New `TeamPage`: pitch card "Invite players with this team code" with the code and **Share code** (Web Share API, fall back to Copy via existing `useCopy`). Team name + location move to a small plain card under it (mockup shows only the code; we keep name/location since Manage team shows them today). Links: Member list ("22 members"), Equipment. | Reuse `JoinCode` from TeamSetup if it fits; otherwise restyle `TeamInfoCard` as the pitch card. |
| 17 | Member list | `FundManagementPage` → player list (`PlayerCard`) | New `MembersPage`: search box (client-side filter by name/email), "Name / Balance" header, rows with avatar, name, **Captain** badge, balance (`Amount signed={false}`, negative in red). Title "Members · N". | `MemberRow` (from `PlayerCard`) |
| 18 | Equipment | — | New `EquipmentPage`: items with quantity and "Kept by …", "Add item" button. Add/edit in a dialog or a small form page. | `EquipmentRow` |

**Deleted at the end:** `ManageTeamPage`, `FundManagementPage` (and their folders' unused components). Nothing is lost: every card moves somewhere above.

**Pitch card per screen** (design rule): Home = balance, Finance = team fund, Team = team code, Game details = registered count. Games, Top-up requests, Transactions, Members, Equipment have none.

---

## 3. Backend dependencies

### What each screen needs

| Screen | Endpoint | Status |
|---|---|---|
| Home | `GET /user/balance` | Exists |
| Home: next game, history | `GET /teams/{teamId}/games?…` (below) | **Missing** |
| Games, Game details, Player list, Create/Edit/Cancel | games endpoints (below) | **Missing** |
| Finance: team fund | `GET /captain/team/fund-balance` | Planned |
| Finance: in/out this month | add `monthIn`, `monthOut` to fund-balance (below) | **Missing** |
| Finance: pending count badge | `GET /captain/top-ups?status=PENDING&page=0&size=1` → `totalElements` | Exists |
| Top-up requests | `GET /captain/top-ups`, `POST …/approve`, `POST …/reject` | Exists |
| Top-up requests: name, ref | add `userFullName`, `reference` to the top-up item (below) | **Missing** (fields) |
| Transaction history | `GET /captain/transactions` (below) | **Missing** |
| Team: code, name, location | `GET /captain/team` | Planned |
| Team: member count | derived from the members list | Planned (list) |
| Member list | `GET /captain/team/players` | Planned; **needs `role`** (below) |
| Equipment | equipment endpoints (below) | **Missing** |

### Proposed shapes for the missing ones

Same conventions as `docs/backend-api-requirements.md`: paths under `/api`, Bearer token, ISO dates, money as a number in dollars, captain-only endpoints under `/captain/*` return `403` for non-captains, single-team for now (team from the token).

#### Fund balance: add monthly totals

`GET /captain/team/fund-balance` response `200`:
```json
{ "teamId": 33, "fundBalance": 1240, "monthIn": 610, "monthOut": 285 }
```
- `monthIn` / `monthOut`: totals for the current calendar month in the team's time zone, both positive numbers. Optional; the frontend hides the row when missing.

#### Top-up items: name and reference

Add to each item of `GET /captain/top-ups` (and the approve/reject responses):
```json
{ "id": 7, "userId": 2, "userEmail": "sam@email.com", "userFullName": "Sam Patel", "reference": "GS-0117", "amount": 50, "status": "PENDING", "createdAt": "…", "reviewedAt": null }
```
- `userFullName` can be `null`; the frontend shows the email.
- `reference`: the code the player puts on their bank transfer (ties in with the "Pay to" step, mockup 6). Optional until that step exists.

#### Members: add role

`GET /captain/team/players` items gain `role`:
```json
[{ "userId": 2, "email": "sam@email.com", "fullName": "Sam Patel", "avatarUrl": null, "balance": 30, "role": "PLAYER" }]
```
- Includes the captain, so the member count is everyone on the team. The frontend shows a "Captain" badge on that row.
- There's no way to change a member's role (decided: captains can't promote members).

#### Games

`GET /captain/games?status=UPCOMING` (captain only; later `/teams/{teamId}/games` for players too) response `200`:
```json
[
  {
    "id": 51, "startsAt": "2026-12-06T16:00:00+11:00", "location": "Beaton Park, Gwynneville",
    "maxPlayers": 18, "fee": 10, "registeredCount": 14, "waitlistCount": 0,
    "status": "SCHEDULED"
  }
]
```
- `status`: `"SCHEDULED"`, `"CANCELLED"` or `"PLAYED"`. `?status=UPCOMING` = scheduled and in the future, soonest first. `?status=PAST` = played, newest first (for Game history).

`POST /captain/games` request:
```json
{ "startsAt": "2026-12-06T16:00:00+11:00", "location": "Beaton Park", "maxPlayers": 18, "fee": 10 }
```
Response `201`: the game object. `400` if a field is missing, `maxPlayers` < 2, `fee` < 0, or `startsAt` is in the past.

`PUT /captain/games/{id}`: same body, response `200`: the game. `409` if the game is cancelled or played. Lowering `maxPlayers` below `registeredCount` moves the last registered players to the top of the wait list (backend decides; frontend shows a warning).

`POST /captain/games/{id}/cancel`: response `200`: the game with `status: "CANCELLED"`.
- **Decided: fees are refunded.** Cancelling refunds each charged player's fee to their balance and takes it out of the team fund, recorded as transactions. The confirm dialog says so: "Cancel this game? Players get their $10 fee back."

`GET /captain/games/{id}` response `200`: the game object plus
```json
{ "feesCollected": 140,
  "players": [{ "userId": 2, "fullName": "Liam Nguyen", "avatarUrl": null, "registeredAt": "…" }],
  "waitlist": [{ "userId": 9, "fullName": "Kai Ito", "avatarUrl": null, "position": 1, "joinedAt": "…" }] }
```

#### Transactions

`GET /captain/transactions?type=ALL&page=0&size=20` (`type`: `ALL`, `IN`, `OUT`) response `200`, paginated like top-ups:
```json
{
  "content": [
    { "id": 301, "type": "TOP_UP", "direction": "IN", "amount": 50, "description": "Top up · Liam Nguyen", "reference": "GS-0142", "occurredAt": "…" },
    { "id": 300, "type": "GAME_FEES", "direction": "IN", "amount": 140, "description": "Game fees · Sat 29 Nov", "detail": "14 players × $10", "occurredAt": "…" },
    { "id": 299, "type": "EXPENSE", "direction": "OUT", "amount": 120, "description": "Pitch hire · Beaton Park", "occurredAt": "…" }
  ],
  "page": 0, "size": 20, "totalElements": 46, "totalPages": 3
}
```
- `amount` is always positive; `direction` gives the sign. The frontend shows `+$50.00` / `−$120.00`.
- **Decided: expenses (money out) are recorded from Transaction history.** The exact flow and endpoint (likely `POST /captain/transactions` `{ "amount", "description", "occurredAt" }`) will be designed later; tracked in `NoteTaking.md`.

#### Equipment

`GET /captain/equipment` response `200`:
```json
[{ "id": 4, "name": "Match balls", "quantity": 6, "keptBy": { "userId": 2, "fullName": "Ana Silva" } }]
```
- `keptBy` can be `null` ("Not assigned").

`POST /captain/equipment` `{ "name", "quantity", "keptByUserId" }` → `201` the item. `PUT /captain/equipment/{id}` same body → `200`. `DELETE /captain/equipment/{id}` → `204`.

### Until the backend exists (decided: "coming soon")

Screens with no backend yet are **reachable and say "coming soon"**. No mock data in production.

- **Whole tab (Games):** the tab is in the bar from PR 1. It opens a tab root titled "Games" with the bar and a dashed card: "Games are coming soon. You'll create games here and see who's registered."
- **Sub-screens (Transaction history, Equipment):** the `ListRow` on Finance / Team is shown with a "Coming soon" subtitle. It opens the sub-screen (with Back) showing a dashed card, e.g. "Transaction history is coming soon. Every top-up, game fee and expense will show here."
- **Missing field on a working endpoint (monthIn/Out, ref, role):** hide that bit only (the frontend already treats these as optional). No "coming soon" for single fields.
- **Planned endpoint that fails (fund balance, team info, players):** keep today's behaviour: a dashed card with one line ("Team fund unavailable right now.").

New `@/ui` pattern: `ComingSoon` (`Card variant="dashed"` with an icon tile and one sentence; title and text as props), with a preview on `/ui`.

One switch per feature, in one file, so turning a feature on is a one-line change and easy to find:

```ts
// src/lib/features.ts
export const features = {
  games: import.meta.env.VITE_FEATURE_GAMES === "true",
  transactions: import.meta.env.VITE_FEATURE_TRANSACTIONS === "true",
  equipment: import.meta.env.VITE_FEATURE_EQUIPMENT === "true",
};
```

With a flag off, the route renders the coming soon screen; with it on, the real one. Sub-routes of a disabled feature (e.g. `/games/new`) redirect to its root. In dev, flags can be turned on and the screens built against mocked `/api/**` routes (Playwright) before the backend lands.

---

## 4. Phasing (small PRs, in order)

Each PR: `npm run build` and `npm run lint` pass, plus its own checks below, plus the Playwright script in section 5 for that phase.

### PR 1 — Bottom tab bar; Manage team → Finance + Team tabs; coming soon screens

Uses only existing or planned endpoints (`/user/balance`, `/captain/top-ups*`, `/captain/team/fund-balance`, `/captain/team`, `/captain/team/players`).

Files:
- `src/lib/adminNav.ts` (new): `adminNavItems(teamId)`.
- `src/lib/features.ts` (new): `games`, `transactions`, `equipment` flags (all off).
- `src/ui/ComingSoon.tsx` (new) + export from `src/ui/index.ts` + preview on `/ui`.
- `src/pages/Games/GamesPage.tsx` (new): coming soon tab root with the bar.
- `src/pages/Finance/TransactionsPage.tsx`, `src/pages/Team/EquipmentPage.tsx` (new): coming soon sub-screens with Back.
- `src/lib/routes.ts`: add `roleHomePath`.
- `src/components/AdminBottomNav.tsx` (new).
- `src/components/ProtectedRoute.tsx`: check the role of the `:teamId` membership.
- `src/pages/Dashboard/DashboardPage.tsx`: remove the "Manage team" `RoleGate`/`ListRow` and unused imports; pass `bottomNav={<AdminBottomNav />}`.
- `src/pages/Finance/FinancePage.tsx` (new): `TeamFundCard` + Top-up requests row with `CountBadge` (from `totalElements`) + Transaction history row (coming soon).
- `src/pages/Finance/TopUpRequestsPage.tsx` (new): logic moved from `FundManagementPage`; `PendingRequestsCard` moved to `src/pages/Finance/components/`.
- `src/pages/Team/TeamPage.tsx` (new): team code pitch card with Share/Copy, name + location, Member list row (count from players), Equipment row (coming soon).
- `src/pages/Team/MembersPage.tsx` (new): player list moved from `FundManagementPage` + search; `PlayerCard` moved to `src/pages/Team/components/MemberRow.tsx`.
- `src/pages/TopUp/TopUpPage.tsx`: Back uses `roleHomePath`.
- `src/App.tsx`: new routes under a captain layout route; redirects for `/manage` and `/manage/fund`.
- Delete `src/pages/ManageTeam/ManageTeamPage.tsx`, `src/pages/FundManagement/FundManagementPage.tsx` (move `TeamFundCard`, `TeamInfoCard` to their new folders first).
- `docs/build-notes.md`: update the "Admin bottom nav" gap.

Acceptance:
- Captain dashboard: no "Manage team" card; bar with Home / Games / Finance / Team, Home active (volt pill), `aria-current="page"` on it.
- Games tab opens a coming soon screen with the bar (Games active). Transaction history and Equipment rows open coming soon screens with Back.
- Player dashboard: no bar, no captain links.
- Finance shows team fund and "Top-up requests" with the pending count; tapping it opens the list; approve/reject behave exactly as today (balance + fund update, 409 reloads the list, pagination steps back on an empty last page).
- Team shows the code (captain only), Share falls back to Copy, Member list opens with search filtering by name/email.
- `/:teamId/manage` → `/:teamId/team`, `/:teamId/manage/fund` → `/:teamId/finance`.
- A player opening `/:teamId/finance` lands on their dashboard.
- Back on sub-screens goes to the tab root; Back on Top up goes to the dashboard.
- At 390px wide: no horizontal scroll; bar sits at the bottom with the safe-area padding.

### PR 2 — Mockup polish on PR 1 screens (field additions)

- Top-up request cards in the mockup layout (`TopUpRequestCard`) with name + optional reference.
- Member rows with the **Captain** badge once `role` is returned (hidden otherwise).
- Finance "In / Out this month" row when `monthIn`/`monthOut` exist.
- `src/types/index.ts`: optional fields; `docs/backend-api-requirements.md`: add the field requests.

Acceptance: with the fields mocked, they show; without them, the screens look like PR 1 with no blank gaps.

### PR 3 — Games tab (list + create)

Behind `features.games`.
- `src/services/gameService.ts`, types `TeamGame`, `GameDetail`.
- `src/pages/Games/GamesPage.tsx`, `GameFormPage.tsx` (create), `src/ui` additions: `GameCard` (+ preview on `/ui`).
- With the flag on, the Games tab shows the real screen instead of coming soon.
- `docs/backend-api-requirements.md`: games section.

Acceptance: with the flag on, the Games tab shows the list; empty state "No games yet. Create one and players can register." when the list is empty; Create validates (required fields, max players ≥ 2, fee ≥ 0, date not in the past) with errors under each field; on success goes to the new game's details.

### PR 4 — Game details, player list, edit, cancel

- `GameDetailsPage`, `GamePlayersPage`, edit mode of `GameFormPage`, cancel `AlertDialog`.
- `DetailRow`, `AvatarStack` in `@/ui` (+ previews).

Acceptance: registered count + progress match the data; "Full · N waiting" chip when full; Cancel asks first, then shows the game as cancelled; Edit saves and returns to details.

### PR 5 — Home: next game and game history

- Turn on `NextGameCard` / `GameHistoryCard` with real data (both roles); `/:teamId/history` route with role-aware Back.
- Remove `src/mocks/dashboardMocks.ts` when unused.

### PR 6 — Transaction history

Behind `features.transactions`. `TransactionsPage`, `TransactionRow`, `Segmented` filter, paginated "Load more". With the flag on, the Finance row opens the real screen instead of coming soon. Adding an expense here comes later (see `NoteTaking.md`).

### PR 7 — Equipment

Behind `features.equipment`. `EquipmentPage` with list, Add item / edit in a dialog, delete with confirm. With the flag on, the Team row opens the real screen instead of coming soon.

### PR 8 — Clean-up

Remove the `/manage` redirects (after one release), any feature flag whose backend is live everywhere, and `ComingSoon` once nothing uses it.

---

## 5. Testing

### Every PR

```bash
npm run build
npm run lint
```

### Playwright script per phase

A script kept out of the repo (decided: no committed e2e suite) that:

1. Starts Vite against a fake API host:
   ```bash
   VITE_API_BASE_URL=http://localhost:5179/api npx vite --port 5173
   ```
   (Turn on flags for later phases, e.g. `VITE_FEATURE_GAMES=true`.)
2. Seeds a session before the app loads:
   ```js
   await context.addInitScript(({ workspace, user }) => {
     localStorage.setItem("gong_token", "test-token");
     localStorage.setItem("gong_user", JSON.stringify(user));
     localStorage.setItem("gong_workspace", JSON.stringify(workspace));
     localStorage.setItem("gong_has_profile", "true");
   }, { user, workspace });
   ```
   Two workspaces: captain (`role: "CAPTAIN"`) and player (`role: "PLAYER"`), team id `"12"`.
3. Mocks the API with `page.route("http://localhost:5179/api/**", …)`, returning the shapes from `docs/backend-api-requirements.md` (and section 3 above for new ones). Record approve/reject calls to assert they happened.
4. Runs at 390×844 and checks:
   - **PR 1:** captain dashboard has `nav[aria-label="Captain sections"]` with 4 links and no "Manage team" text; player dashboard has no nav; tapping Finance → `/12/finance`, team fund shows `$1,240.00`, badge shows pending count; Top-up requests → approve one → POST sent, row gone, count updated; Team shows the join code; Members search filters; `/12/manage` and `/12/manage/fund` redirect; player on `/12/finance` ends on `/12/dashboard`; `document.documentElement.scrollWidth <= 390` on each screen.
   - **PR 2:** with and without the new optional fields.
   - **PR 3–7:** each new screen loads from mocks, empty state, error state (mock a `500`), and the main action sends the right request body.
5. Takes a screenshot of each screen (deviceScaleFactor 1 for checks) to compare side by side with the mockup.

Also check keyboard use once per PR: Tab reaches every bar item and row, focus ring visible, Enter activates.

---

## 6. Decisions (from review)

| # | Question | Decision |
|---|---|---|
| 1 | Screens with no backend yet | Show them with a **coming soon** state (not hidden). |
| 2 | Bottom bar for players | **No bar** for players. |
| 3 | Team name + location on the Team tab | **Keep them**, under the team code card. |
| 4 | Fees when a game is cancelled | **Refunded** to players' balances (and taken out of the team fund). |
| 5 | Recording expenses (money out) | From **Transaction history**. Details later; see `NoteTaking.md`. |
| 6 | "Admin" or "Captain" in copy | **Captain** everywhere. |
| 7 | Captains promoting members | **No.** No role changes in the app. |
| 8 | Commit a Playwright suite | **No.** Test scripts stay out of the repo. |
