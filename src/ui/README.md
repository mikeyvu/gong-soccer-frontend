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
  contrast, so volt is only ever a fill, with ink text on it. The exception is an icon button
  whose filter or sort is in use (Game history, Transactions).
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

- Screen gutter is 20px (`px-gutter`). The content column is at most 480px (`max-w-app`).
- Radius by role:
  - `rounded-lg` 14px: inputs
  - `rounded-tile` 14px: icon tiles
  - `rounded-card` 20px: cards
  - `rounded-hero` 24px: pitch card, sheets
  - `rounded-full`: buttons, badges, avatars
- Controls are 52px tall (`h-13`). Every tap target is at least 44px.
- Space between cards on a screen is 14px (AppScreen's gap).

## Components

| Need | Use |
|---|---|
| Long pages | The page scrolls, never a box inside it (the exceptions are Game history and Transactions: the list, and the names in its pop-up). The tab bar and `footer` are sticky, so the last row always clears them |
| Page frame | `AppScreen` (+ `bottomNav` on tab roots, `footer` for pinned actions) |
| Screen that fits the window, with one list that scrolls (Game history and Transactions only) | `AppScreen fill`; the list gets `min-h-* flex-[1_1_0px] overflow-y-auto`, `tabIndex={0}` and an `aria-label` |
| Title with back button | `ScreenHeader backTo=…` |
| Profile button, tab roots, Game history and Transactions only | `ScreenHeader action={<ProfileMenu />}` (from `@/components/ProfileMenu`) |
| Admin tabs | `BottomNav items=[Home, Games, Finance, Team]` |
| Main action | `Button` (default = volt) |
| Back, Withdraw, Decline | `Button variant="outline"` |
| Action the user can't take yet (says why) | `UnavailableButton reason=…` (`aria-disabled` + tooltip on hover, focus or tap) |
| Cancel game, delete | `Button variant="destructive"` inside an `AlertDialog` confirm: everything above the buttons in `AlertDialogBody`, which scrolls when it doesn't fit |
| Details over a list, nothing to confirm | `DetailsDialog`: closes with its button, Escape or a tap outside, and focus goes back to its trigger. Details in `DetailsDialogBody`, which scrolls. Pass `open`/`onOpenChange` only to stop it closing, e.g. while saving |
| Date, sort and filter icons over a list | `ListControls` (from `@/components/ListControls`) |
| Pages of a list | `Pagination page totalPages onChange` (zero-based; hides itself for one page, shortens to "1 … 5 … 12") |
| Icon-only | `Button size="icon" variant="outline" aria-label=…`. One that opens a filter also gets `aria-expanded`, and a volt fill while its filter is in use |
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
