# Build notes

Decisions and fixes found while reviewing the app mockup, to apply when we build the real screens.

Mockup: https://claude.ai/artifact/HA5Dzkgs2KZVJwJEMboRnt

## Navigation

- **Back must follow the user's role.** Game history (screen 7) and the top-up flow (screens 5–6) are shared by players and admins. Going back must return to that role's home: Admin home (8) for admins, Player dashboard (4) for players. The mockup always goes back to the player dashboard. When building, route by the logged-in user's role (or return to the previous route), never to a hard-coded player route.

## Design system

- Build every screen from `@/ui` (shadcn/ui themed to the mockup). Rules and component map: `src/ui/README.md`. Live preview in dev: `/ui`.
- All existing pages (Auth, Complete profile, Dashboard, Top up, Manage team, Fund management) are on `@/ui`. Logic and API calls were left unchanged.

## Gaps between the app and the mockup (still to build)

- **Admin bottom nav (Home / Games / Finance / Team).** Not added yet: Games, Finance and Team screens don't exist. Captains reach Manage team from a link card on the dashboard. Switch to `BottomNav` once those screens exist.
- **Top up: "Pay to" step (mockup screen 6).** The app submits a top-up request straight away; there are no club bank details or reference in the API yet.
- **Next game and game history on the dashboard.** Restyled (`NextGameCard`, `GameHistoryCard`) but still switched off until the games API exists. Register / Withdraw buttons aren't wired.
- **Sign up "Team code" and the success screen (mockup 1–2).** The app signs up with email + password, then email verification. No team code field yet.
- **Profile and Settings** in the profile menu are disabled until those screens exist.
- `public/soccer-background.jpg` is no longer used (the new auth screens have no photo). Delete it if we don't bring it back.
