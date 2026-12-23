# Build notes

Decisions and fixes found while reviewing the app mockup, to apply when we build the real screens.

Mockup: https://claude.ai/artifact/HA5Dzkgs2KZVJwJEMboRnt

## Navigation

- **Game history** (2026-12-23): players open it from Home, captains from the Games tab, and Back returns each to where they came from. This replaces the captain part of the next point for Game history.
- **Back must follow the user's role.** Game history (screen 7) and the top-up flow (screens 5–6) are shared by players and admins. Going back must return to that role's home: Admin home (8) for admins, Player dashboard (4) for players. The mockup always goes back to the player dashboard. When building, route by the logged-in user's role (or return to the previous route), never to a hard-coded player route.

## Design system

- Build every screen from `@/ui` (shadcn/ui themed to the mockup). Rules and component map: `src/ui/README.md`. Live preview in dev: `/ui`.
- All existing pages (Auth, Complete profile, Dashboard, Top up, Finance, Team) are on `@/ui`. Logic and API calls were left unchanged.

## Gaps between the app and the mockup (still to build)

- **Captain bottom nav (Home / Games / Finance / Team).** Done (phase 1 of `docs/plans/admin-rebuild.md`). Manage team and Fund management are gone: their content is now on the Finance and Team tabs. Games, Transaction history and Equipment show a "coming soon" state until their APIs exist.
- **Top up: "Pay to" step (mockup screen 6).** The app submits a top-up request straight away; there are no club bank details or reference in the API yet.
- **Games (phases 3–5) are on by default** and need the backend's games endpoints (contract: `docs/backend-api-requirements.md`, section 6). To hide them, set `VITE_FEATURE_GAMES=false` in `.env`: Games then shows "coming soon", Home has no next game, and game routes redirect.
- **Sign up "Team code" and the success screen (mockup 1–2).** The app signs up with email + password, then email verification. No team code field yet.
- **Profile and Settings** in the profile menu are disabled until those screens exist.
- `public/soccer-background.jpg` is no longer used (the new auth screens have no photo). Delete it if we don't bring it back.

## Team setup (create or join a team)

Built from the canvas page "Team setup (new)". Flow: Log in → Complete profile (first time) → `/team-setup` when the account has no team → dashboard. Any team page visited without a team redirects to `/team-setup` (`src/lib/routes.ts`, `ProtectedRoute`).

- `/team-setup`: choose Create a new team or Join an existing team.
- `/team-setup/join`: enter the team ID. A valid code adds the player straight away (no captain approval), then shows the "You're on <team>" screen.
- `/team-setup/create`: team name + location. The creator becomes captain and sees the team ID with Copy / Share.
- The **Team** tab (captain-only) shows the team ID with Share / Copy, then the name and location. Players never see the ID.

Decided: the team ID is a random code (e.g. `GS-7K4Q`), never the database id, and is not case-sensitive.

**Backend endpoints the frontend now calls (planned, not built yet):**

| Call | Request | Response |
|---|---|---|
| `POST /api/teams` | `{ name, location }` | `{ team: { id, name, location, joinCode }, role: "CAPTAIN" }`; the creator becomes captain |
| `POST /api/teams/join` | `{ joinCode }` (upper-cased, trimmed) | `{ team: { id, name, location }, role: "PLAYER" }`; `404` unknown code, `409` already a member |
| `GET /api/captain/team` | | `{ id, name, location, joinCode }` |

The login response must return `memberships: []` for a user with no team, so the app can route them to team setup.
