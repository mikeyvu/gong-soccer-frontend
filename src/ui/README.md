# Gong Soccer UI

The design system for the app, taken from the approved mockup
([Gong Soccer App Mockup](https://claude.ai/artifact/HA5Dzkgs2KZVJwJEMboRnt)).
Every screen is built from it.

- **Import everything from `@/ui`.** Don't import from `@/components/ui/*` in pages.
- **Preview:** run `npm run dev` and open [`/ui`](http://localhost:5173/ui) (dev builds only).
  It rebuilds the player dashboard from these parts and shows every variant.

## How it's built

| Layer | Where | What |
|---|---|---|
| Theme | `src/index.css`, `tailwind.config.js` | shadcn CSS variables set to the Gong palette, plus brand tokens |
| Primitives | `src/components/ui/*` | shadcn/ui components (new-york style, Radix based), restyled |
| Patterns | `src/ui/*` | Gong building blocks composed from the primitives |

To add another shadcn component, run `npx shadcn@2 add <name>` from your machine
(`components.json` is set up). Then restyle it with the tokens below and re-export it
from `src/ui/index.ts`. Use `shadcn@2` because this project is on Tailwind 3.

## Colour

Use the Tailwind names. Never write hex values in components.

| Token | Tailwind | Value | Use |
|---|---|---|---|
| Ground | `bg-background` | `#F4F3EE` | App background |
| Card | `bg-card` | `#FFFFFF` | Cards, inputs |
| Ink | `text-foreground`, `bg-secondary` | `#121614` | Text, strong buttons, selected filters |
| Muted text | `text-muted-foreground` | `#5B615D` | Labels, secondary lines (5.6:1 on ground) |
| Sunken | `bg-muted` | `#ECEAE2` | Hover fills, progress track, row dividers |
| Border | `border-border` | `#E3E1D8` | Card borders |
| Input border | `border-input` | `#CFCDC3` | Inputs, outline buttons |
| **Pitch** | `bg-pitch`, `text-pitch-muted` | `#0E3B2E` / `#BFD3C9` | Hero card, avatars, focus ring |
| **Volt** | `bg-primary` | `#C6F432` | The main action, active tab, counts |
| Success | `text-success` on `bg-success-soft` | `#14593A` / `#DDF2E4` | Confirmed, approved, money in |
| Warning | `text-warning` on `bg-warning-soft` | `#7A4F00` / `#FBEBC8` | Wait list, pending |
| Danger | `text-destructive` on `bg-destructive-soft` | `#9A2B1F` / `#F7DEDA` | Declined, cancel, money out, debt |

Rules:
- **Volt marks the main action.** One volt button per screen. Volt text on white fails
  contrast, so volt is only ever a fill, with ink text on it.
- **One pitch card per screen,** for the screen's key number (balance, team fund,
  registered count).
- Status is never colour alone. Badges always have words, and amounts always have a sign.
- No violet or purple, no gradients, no shadows. Depth comes from borders and the pitch card.

## Type

- **Inter** for all body text, at 15px base.
- **Barlow Condensed**, bold and uppercase (`<Display>`), for headings and big numbers only:
  - `xl` 56: onboarding headlines
  - `lg` 52: money
  - `md` 36: tab titles
  - `sm` 30: screen titles
  - `xs` 26: list titles
- `<Eyebrow>` (13px, muted) labels a value: "Your balance", "Next game".

## Shape and spacing

- Screen gutter is 20px (`px-gutter`). Column widths: see Layout below.
- Radius by role:
  - `rounded-lg` 14px: inputs
  - `rounded-tile` 14px: icon tiles
  - `rounded-card` 20px: cards
  - `rounded-hero` 24px: pitch card, sheets
  - `rounded-full`: buttons, badges, avatars
- Controls are 52px tall (`h-13`). Every tap target is at least 44px.
- Space between cards on a screen is 14px (AppScreen's gap).

## Layout

Screens are designed phone-first, then use the space on wider screens. `AppScreen` does this,
so pages don't set their own page width.

| Width | Content column | Tab bar | Card and row lists |
|---|---|---|---|
| Phone, below 768px | 480px (`max-w-app`) | Bottom | One column |
| Tablet, `md` | 720px (`max-w-app-md`) | Bottom, full width | Two columns |
| Computer, `lg` (1024px) | 1040px (`max-w-app-lg`) | Side navigation on the left | Two or more columns |

- **Forms and focused steps** (create and edit game, top up, team setup) use
  `<AppScreen width="narrow">`: 480px on every screen, with the submit button right under the
  form from `md`. `AuthScreen` is always narrow.
- **Columns:** `CardGrid` for cards side by side, `RowGrid` for divided rows inside one list Card.
  Confirmed players are two columns on phones, three from `md`, four from `lg`. The wait list is
  always one row per player, because its order matters.
- **Phones first:** plain classes are the phone layout; add `md:` / `lg:` / `xl:` for wider screens.
  Nothing may scroll sideways at 320px: give flexible text `min-w-0`, and use `grid-cols-1`
  (not a bare `grid`).
- **The page scrolls,** never a box inside it. The tab bar and `footer` are sticky and take up
  their own space, so the last row always clears them. Don't use `fixed` for page content.
- **Full-width buttons** outside a card get `md:w-auto md:self-start` so they don't stretch.
- **Dialogs** are the exception: never taller than the screen. Put everything above the buttons in
  `AlertDialogBody`, which scrolls, and keep `AlertDialogFooter` outside it.

## Components

| Need | Use |
|---|---|
| Page frame | `AppScreen` (+ `bottomNav` on tab roots, `footer` for pinned actions, `width="narrow"` for forms) |
| Cards side by side on wide screens | `CardGrid` |
| List rows in two columns on wide screens | `Card className="gap-0 py-0"` + `RowGrid` |
| Title with back button | `ScreenHeader backTo=…` |
| Profile button, tab roots only | `ScreenHeader action={<ProfileMenu />}` (from `@/components/ProfileMenu`) |
| Admin tabs | `BottomNav items=[Home, Games, Finance, Team]` |
| Main action | `Button` (default = volt) |
| Back, Withdraw, Decline | `Button variant="outline"` |
| Action the user can't take yet (says why) | `UnavailableButton reason=…` (`aria-disabled` + tooltip on hover, focus or tap) |
| Cancel game, delete | `Button variant="destructive"` inside an `AlertDialog` confirm (`AlertDialogBody` + `AlertDialogFooter`) |
| Icon-only | `Button size="icon" variant="outline" aria-label=…` |
| Content block | `Card` + `CardHeader` / `CardTitle` / `CardContent` / `CardFooter` |
| Key number | `Card variant="pitch"` + `Display size="lg"` |
| Link to a sub-screen | `ListRow to=… leading={<IconTile>…}` |
| List inside a card | `Card className="gap-0 py-0"` + `ListRow variant="plain"` |
| Registration status | `ParticipantStatusBadge status slot` |
| Other status | `Badge variant="success \| warning \| destructive \| neutral"` |
| Pending count | `CountBadge` |
| Form field | `Field label hint error prefix` (never a bare `Input`) |
| Filter or preset choice | `Segmented` or `ToggleGroup type="single"` |
| Capacity | `Progress value max aria-label` (`tone="onPitch"` inside pitch) |
| Person | `MemberAvatar name src` |
| Money in lists | `Amount value format` (`signed={false}` for balances) |
| Summary numbers | `StatTile` |
| Empty state | `Card variant="dashed"` with one sentence on what fills it |

## Motion

- Buttons rise 1px on hover and press down 1px on click.
- Linked cards and rows lift 2px on hover.
- Dialogs slide up from the bottom on phones.
- All of it sits behind `motion-safe:`, so it stops under reduced motion. Nothing animates on scroll.

## Copy

- Buttons are a verb plus an object: "Register for this game", "Approve", "Top up".
- Headings name the thing: "Next game", "Top-up requests".
- Messages say what happens next: "You move up automatically if someone withdraws."

## Accessibility checklist

- Every input has a visible label (`Field`), and errors sit under their own field.
- Icon-only buttons have an `aria-label`. Decorative icons are `aria-hidden`.
- Focus shows a pitch ring (`ring-ring`) on every control.
- Text contrast is at least 4.5:1. The tokens above already pass, so don't introduce new greys.
