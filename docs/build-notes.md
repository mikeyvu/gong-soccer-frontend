# Build notes

Decisions and fixes found while reviewing the app mockup, to apply when we build the real screens.

Mockup: https://claude.ai/artifact/HA5Dzkgs2KZVJwJEMboRnt

## Navigation

- **Back must follow the user's role.** Game history (screen 7) and the top-up flow (screens 5–6) are shared by players and admins. Going back must return to that role's home: Admin home (8) for admins, Player dashboard (4) for players. The mockup always goes back to the player dashboard. When building, route by the logged-in user's role (or return to the previous route), never to a hard-coded player route.

## Design system

- Build every screen from `@/ui` (shadcn/ui themed to the mockup). Rules and component map: `src/ui/README.md`. Live preview in dev: `/ui`.
- Existing pages (Auth, Dashboard, Top up, Manage team, Fund management, Complete profile) still use their old hard-coded colours. Migrate each to `@/ui` when we rebuild that screen.
