# Backend API requirements (from the frontend)

Every API call the Gong Soccer frontend makes, and the exact request and response shapes it expects.
Source of truth: `src/services/*.ts` and `src/types/index.ts` on branch `claude/optimistic-noether-wquy0y`.

**Status key:**
- **Exists:** the frontend already uses it against the backend. Keep the shape.
- **Planned:** the frontend already calls it, but the backend doesn't have it yet. **Build these.**
- **Requested field:** an optional field on an existing endpoint. The frontend reads it when it's there and hides that bit of the screen when it isn't.

## Conventions

- **Base URL:** `VITE_API_BASE_URL`, e.g. `https://<host>/api`. All paths below are relative to `/api`.
- **Auth:** every endpoint except `/auth/*` gets `Authorization: Bearer <token>` (the token from `POST /auth/login`).
- **JSON** request and response bodies, except `POST /user/profile` (multipart).
- **Dates:** ISO 8601 strings, e.g. `"2026-11-28T09:12:00Z"`.
- **Money:** a JSON number in dollars, e.g. `50` or `42.5`. The frontend formats it.
- **IDs:** team and user ids are numbers in responses. The frontend turns team ids into strings for its routes.
- **Roles:** `"CAPTAIN"`, `"PLAYER"` or `"SPECTATOR"`. The frontend also accepts a `ROLE_` prefix (`"ROLE_CAPTAIN"`).
- **Captain-only endpoints** (`/captain/*`) return `403` for non-captains. They're single-team for now: the team comes from the token.
- **Expired or invalid token:** return `401`. On a `401` from any call except `/auth/*`, the frontend signs the user out and shows "Your session has expired. Please log in again." on the login screen.
- **Error bodies** are ignored, except the `reason` on a team setup `409` (below).

---

## 1. Team setup: create or join a team (Planned, build first)

Flow: a user with no team logs in, then picks *Create a new team* or *Join an existing team*.

### Join code rules (decided)

- Every team has a **random join code** that players type to join, e.g. `GS-7K4Q`.
- **Never use the database id** as the code: ids are sequential and easy to guess.
- Generate it when the team is created, and make it unique across all teams.
- Use 4–6 characters after `GS-`, from an alphabet without look-alikes (no `0/O`, `1/I/L`).
- Store and compare it upper-case. The frontend upper-cases and trims what the user types before sending.

### `POST /teams` — create a team (Planned)

The caller creates a team and **becomes its captain**.

Request:
```json
{ "name": "Wollongong Wolves", "location": "Fairy Meadow" }
```
- `name`: required, trimmed, at most 60 characters.
- `location`: required, trimmed, at most 80 characters (a suburb or area).

Response `201`:
```json
{
  "team": { "id": 33, "name": "Wollongong Wolves", "location": "Fairy Meadow", "joinCode": "GS-9M2P" },
  "role": "CAPTAIN"
}
```

Errors:
- `400`: name or location is missing or too long.
- `409` with `{ "reason": "ALREADY_IN_A_TEAM" }`: the caller is already on a team (one team per user for now). Shown: "You're already on a team. For now you can only be on one team."
- Any other error: the frontend shows "Couldn't create the team. Please try again."

### `POST /teams/join` — join a team by code (Planned)

Adds the caller to the team **straight away as a PLAYER**, with no captain approval.

Request:
```json
{ "joinCode": "GS-7K4Q" }
```

Response `200`:
```json
{
  "team": { "id": 12, "name": "Gong FC", "location": "Gwynneville" },
  "role": "PLAYER"
}
```
- `location` is optional; the frontend hides that row if it's missing.
- **Don't** return `joinCode` here. Only captains may see it.

Errors (the frontend shows these exact cases):

| Status | When | Message shown |
|---|---|---|
| `404` | No team has this code | "No team found with that ID. Check it with your captain and try again." |
| `409` + `{ "reason": "ALREADY_MEMBER" }` | The caller is already a member of this team | "You're already on this team." |
| `409` + `{ "reason": "ALREADY_IN_A_TEAM" }` | The caller is on a different team (one team per user for now) | "You're already on another team. For now you can only be on one team." |
| other | anything else | "Couldn't join the team. Please try again." |

### `GET /captain/team` — team information (Planned, captain only)

Shown on the Team tab (captain only). This is the only place, besides the create response, where the join code appears.

Response `200`:
```json
{ "id": 33, "name": "Wollongong Wolves", "location": "Fairy Meadow", "joinCode": "GS-9M2P" }
```
- `403` if the caller isn't a captain. The join code must never reach players.

### ⚠️ Token after creating or joining

The frontend keeps using the **same token** after creating or joining a team. It does not log in again. Later calls must therefore work for the new team straight away:
- the captain endpoints after creating a team;
- `/user/balance` and `/user/top-ups` after joining.

Either resolve the user's team from the database rather than from claims in the token, **or** add a fresh `"token"` field to both responses above. If you choose the second option, tell the frontend so it can store the new token. It doesn't read a `token` field today.

---

## 2. Auth (Exists)

### `POST /auth/signup`
Request: `{ "email": "kai@email.com", "password": "secret123" }`.
Response: any `2xx`; the body is ignored. Any error shows "Sign up failed. Email may already be registered."

### `POST /auth/verify`
Request: `{ "email": "kai@email.com", "verificationCode": "123456" }` (6 digits).
Response: any `2xx`; the body is ignored.

### `POST /auth/resend-verification`
Request: `{ "email": "kai@email.com" }`.
Response: any `2xx`; the body is ignored.

### `POST /auth/login`
Request: `{ "email": "kai@email.com", "password": "secret123" }`.

Response `200`:
```json
{
  "token": "<jwt>",
  "hasProfile": true,
  "user": { "id": "9", "fullName": "Kai Ito", "email": "kai@email.com", "phone": "…", "dateOfBirth": "2000-01-31", "avatarUrl": "/uploads/avatars/9.jpg" },
  "memberships": [
    { "team": { "id": 12, "name": "Gong FC" }, "role": "PLAYER" }
  ]
}
```
- **Required for team setup:** a user with no team must get `"memberships": []`. The frontend sends them to team setup when the list is empty.
- `hasProfile`: `false` sends the user to Complete profile first. If it's missing, the frontend treats it as `true`.
- `user`: can be `null` before the profile is complete.
- `avatarUrl`: can be a path relative to the backend origin (`/uploads/...`) or a full URL.
- Any error shows "Invalid email or password."

## 3. Profile and balance (Exists)

### `POST /user/profile` — complete profile
Request: `multipart/form-data` with these fields:
- `fullName`: required.
- `phone`: optional.
- `dateOfBirth`: optional, `YYYY-MM-DD`.
- `avatar`: optional, an image file.

Response `200`: the `user` object, in the same shape as in the login response.

### `GET /user/balance`
Response `200`: `{ "userId": 9, "balance": 42.5 }`.

## 4. Top-ups (Exists)

### `POST /user/top-ups` — player requests a top-up
Request: `{ "amount": 50 }`, a number greater than 0 with at most 2 decimals.
Response `200`: `{ "id": 3, "amount": 50, "status": "PENDING", "createdAt": "2026-11-28T09:00:00Z" }`.

### `GET /user/top-ups` — the player's own requests
Response `200`: an array of the object above, newest first. `status` is one of `"PENDING"`, `"APPROVED"` or `"REJECTED"`.

### `GET /captain/top-ups?status=PENDING&page=0&size=5` — captain only
Response `200`, paginated with a zero-based `page`:
```json
{
  "content": [
    { "id": 7, "userId": 2, "userEmail": "sam@email.com", "amount": 50, "status": "PENDING", "createdAt": "2026-11-28T09:12:00Z", "reviewedAt": null }
  ],
  "page": 0, "size": 5, "totalElements": 7, "totalPages": 2
}
```

### `POST /captain/top-ups/{id}/approve` and `POST /captain/top-ups/{id}/reject` — captain only
- Response `200`: the updated request, in the same shape as an item in `content`.
- Approving adds `amount` to **both** the player's balance and the team fund. The frontend updates both without refetching.
- `409` if the request was already reviewed. The frontend then reloads the list.

**Requested fields (phase 2):** add to each top-up item (in `content` and in the approve/reject responses):
```json
{ "userFullName": "Sam Patel", "reference": "GS-0117" }
```
- `userFullName`: can be `null`; the frontend shows `userEmail` instead.
- `reference`: the code the player puts on their bank transfer. Shown as "Ref GS-0117" on the request card. Optional until the top-up "Pay to" step exists.

## 5. Team fund and players (Exists)

### `GET /captain/team/fund-balance` — captain only
Response `200`: `{ "teamId": 33, "fundBalance": 1240 }`.

**Requested fields (phase 2):** `{ "monthIn": 610, "monthOut": 285 }`
- Totals for the current calendar month in the team's time zone, both positive numbers.
- Shown as "In this month +$610.00" and "Out this month −$285.00" on the Finance tab. The row is hidden unless both are present.

### `GET /captain/team/players` — captain only
Response `200`:
```json
[
  { "userId": 2, "email": "sam@email.com", "fullName": "Sam Patel", "avatarUrl": null, "balance": 30 }
]
```
- `fullName` can be `null`; the frontend shows the email instead.
- `balance` can be negative.
- Includes the captain.

**Requested field (phase 2):** `"role": "CAPTAIN"` (or `"PLAYER"`; a `ROLE_` prefix is fine) on each item. The member list shows a Captain badge on that row.

---

## 6. Games (Built on backend branch `feature/games`, not merged yet)

The frontend calls these only when it's built with `VITE_FEATURE_GAMES=true`. With the switch off, Games shows "coming soon" and no games requests are made. This is the final contract from the backend (`feature/games`, commits `308a25a` and `33a8975`, tested end to end; backend PR mikeyvu/gong-soccer-backend#7). Turn the switch on once that branch is merged and deployed.

### Rules (decided)

- The fee comes off the player's balance when they **register**. It goes back on withdraw and when the game is cancelled.
- **Fees and refunds don't touch the team fund.** The fund is the cash the club holds, so only approved top-ups add to it. `feesCollected` is worked out from the registrations.
- Every fee and refund is recorded as a transaction (for transaction history, phase 6).
- When a game is full, new sign-ups join the **wait list** and aren't charged.
  - When a registered player withdraws, the first on the wait list moves up and is charged then.
  - That charge can take their balance below zero.
- Registering for a free spot needs `balance >= fee`.
- **Cancelling** refunds every registered player from the team fund and clears the wait list.
- The **fee can't change** once anyone has registered.
- Lowering `maxPlayers` below `registeredCount` refunds the last-registered players and moves them to the top of the wait list, in their registration order.
- Raising `maxPlayers` promotes players from the wait list and charges them, as a withdraw does.
- Leaving the wait list sets `myStatus` back to `"NONE"`. `"WITHDRAWN"` means you were registered and withdrew; you can register again.
- Cancelling clears the wait list, and those players' `myStatus` becomes `"NONE"`.
- A game becomes `PLAYED` once `startsAt` has passed.
- Captains can register for games like any player.

### Shapes

Game (lists):
```json
{ "id": 51, "startsAt": "2026-12-05T16:00:00+11:00", "location": "Beaton Park, Gwynneville", "maxPlayers": 18, "fee": 10,
  "status": "SCHEDULED", "registeredCount": 14, "waitlistCount": 0, "myStatus": "NONE", "myWaitlistPosition": null }
```
- `status`: `"SCHEDULED"`, `"CANCELLED"` or `"PLAYED"`.
- `myStatus`: the caller's own place in the game. One of `"NONE"`, `"REGISTERED"`, `"WAITLISTED"` or `"WITHDRAWN"`.
- **Time zone:** game times follow the team, not the viewer.
  - Every team is in `Australia/Sydney` for now.
  - The backend returns `startsAt` and the other game timestamps with the team's offset, e.g. `"2026-12-26T16:00:00+11:00"`.
  - The frontend shows the date and time exactly as written, whatever the viewer's zone.
  - It sends `startsAt` with the team zone's offset; a value without an offset gets `400`.
  - Later, each team gets its own zone from its location.

Game detail: the game plus these fields:
```json
{ "players": [{ "userId": 2, "fullName": "Liam Nguyen", "email": "liam@email.com", "avatarUrl": null, "registeredAt": "…" }],
  "waitlist": [{ "userId": 9, "fullName": "Kai Ito", "email": "kai@email.com", "avatarUrl": null, "position": 1, "joinedAt": "…" }],
  "feesCollected": 140 }
```
- `players` is in registration order; `waitlist` is ordered by position.
- `fullName` can be `null`. `email` is sent to captains only, so players see "Player" when there's no name.
- `feesCollected` is for captains only: the fees currently held for registered players.
- `avatarUrl` is a path relative to the backend (`/uploads/avatars/…`) or `null`.
- Money comes back with 2 decimals (`10.00`).

### Endpoints

| Call | Who | Response | Used by |
|---|---|---|---|
| `GET /games?status=UPCOMING` | any member | `[Game]`, soonest first | Home next game and later games; Games tab |
| `GET /games?status=CANCELLED` | any member | `[Game]` | Games tab, "Cancelled" section |
| `GET /games/{id}` | any member | Game detail; `404` if not in the caller's team | Game details, Player list, Edit form |
| `POST /captain/games` | captain | `201` Game detail | Create game |
| `PUT /captain/games/{id}` | captain | `200` Game detail | Edit game |
| `POST /captain/games/{id}/cancel` | captain | `200` Game detail, `status: "CANCELLED"` | Cancel game |
| `POST /games/{id}/register` | any member | `{ "status": "REGISTERED" \| "WAITLISTED", "position": null \| 3, "balance": 32.5 }` | Register / Join the wait list |
| `POST /games/{id}/withdraw` | any member | `{ "status": "WITHDRAWN", "balance": 42.5 }` | Withdraw / Leave the wait list |
| `GET /user/games/history?page=0&size=20` | any member | Paged like top-ups: `{ content: [{ "gameId", "startsAt", "location", "fee", "outcome": "PLAYED" \| "WITHDREW" \| "CANCELLED", "charged" }], page, size, totalElements, totalPages, "playedCount": 2, "totalCharged": 20.00 }`. `playedCount` and `totalCharged` are all-time totals across every page and feed the "Games played" / "Spent on games" tiles, newest first. Default size 20, max 50 | Game history ("Show older games") |

A user with no team gets `403` on every games endpoint. `GET /games` with any other `status` gets `400`; history `size` outside 1–50 gets `400`. History leaves out games the caller only waited on.

Create and edit body: `{ "startsAt": "2026-12-26T16:00:00+11:00", "location": "Wollongong Showground", "maxPlayers": 18, "fee": 12.5 }`. Return `400` if:
- the body or a field is missing;
- `startsAt` has no offset;
- `maxPlayers` is below 2 or above 40;
- `fee` is below 0 or has more than 2 decimals;
- `location` is blank or longer than 80 characters;
- `startsAt` is in the past.

The `balance` in the register and withdraw responses is the caller's new balance. Home updates the balance card from it without refetching.

`409` reasons (the frontend shows a message for each):

| Reason | When | Message shown |
|---|---|---|
| `INSUFFICIENT_BALANCE` | Register for a free spot with `balance < fee` | "Your balance is too low for the $10.00 fee. Top up first." |
| `ALREADY_REGISTERED` | Register while registered or waiting | "You're already signed up for this game." |
| `NOT_REGISTERED` | Withdraw while not signed up | "You're not signed up for this game." |
| `GAME_CLOSED` | Register, withdraw, edit or cancel a cancelled or played game | "This game is no longer open for sign-ups." / "…can't be edited." / "…already cancelled or played." |
| `FEE_LOCKED` | Edit changes the fee while at least one player is registered (wait-listed players don't count; sending the same fee is fine) | "The fee can't change once players have registered." |

---

## Not called yet (for later)

The design also has transaction history and equipment. The frontend doesn't call any endpoints for these yet. Their request and response shapes will be added here when those screens are built.
