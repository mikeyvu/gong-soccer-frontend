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

The Finance tab reads its totals from `GET /captain/finance` (section 12).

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

## 6. Games (Exists; fee rules changing, task 3–5R)

Games are on by default. Building with `VITE_FEATURE_GAMES=false` hides them: Games shows "coming soon" and no games requests are made. The endpoints are on the backend's `main` (mikeyvu/gong-soccer-backend#7). The pending fee, the confirm step and everything marked **(new)** below were decided on 2026-12-21 and are not built yet.

### Rules (decided)

- Joining a game or its wait list needs `balance >= fee`. The full fee comes off the player's balance straight away and is **pending**.
- Moving up from the wait list takes no new charge: the fee is already held.
- Withdrawing, or leaving the wait list, before kick-off gives the whole fee back. (Later, not now: withdrawing locks 30 minutes before the game.)
- **Cancelling** gives the whole fee back to every registered and wait-listed player and clears the wait list.
- After the match the captain **confirms the players** once. That settles every pending fee:
  - took part: the full fee is final;
  - registered but did not show up: half the fee is kept and the other half goes back. If the fee has an odd cent, the kept half is the larger one ($12.55: $6.28 kept, $6.27 back);
  - still on the wait list and did not play: the whole fee goes back;
  - turned up without registering: the captain adds them and they pay the full fee. They need `balance >= fee`.
- A game never takes a balance below zero.
- Until the captain confirms, fees stay pending.
- **Fees and refunds don't touch the team fund.** The fund is the cash the club holds: approved top-ups add to it, and only pitch fees and equipment take from it (phase 6).
- Every fee and refund is recorded as a transaction (for transaction history, phase 6).
- The **fee can't change** once anyone is registered or on the wait list.
- Lowering `maxPlayers` below `registeredCount` moves the last-registered players to the top of the wait list, in their registration order. Their fee stays pending.
- Raising `maxPlayers` moves players up from the wait list, as a withdraw does.
- Leaving the wait list sets `myStatus` back to `"NONE"`. `"WITHDRAWN"` means you were registered and withdrew; you can register again.
- Cancelling clears the wait list, and those players' `myStatus` becomes `"NONE"`.
- A game becomes `PLAYED` once `startsAt` has passed.
- Captains can register for games like any player.

### Shapes

Game (lists):
```json
{ "id": 51, "startsAt": "2026-12-05T16:00:00+11:00", "location": "Beaton Park, Gwynneville", "maxPlayers": 18, "fee": 10,
  "status": "SCHEDULED", "registeredCount": 14, "waitlistCount": 0, "myStatus": "NONE", "myWaitlistPosition": null,
  "myFeeStatus": "NONE", "confirmedAt": null }
```
- `status`: `"SCHEDULED"`, `"CANCELLED"` or `"PLAYED"`.
- `myStatus`: the caller's own place in the game. One of `"NONE"`, `"REGISTERED"`, `"WAITLISTED"` or `"WITHDRAWN"`.
- `myFeeStatus` **(new)**: `"NONE"` (nothing held or paid), `"PENDING"` or `"FINAL"`.
- `confirmedAt` **(new)**: when the captain confirmed the players, or `null`. A `PLAYED` game with `null` still needs confirming.
- **Time zone:** game times follow the team, not the viewer.
  - Every team is in `Australia/Sydney` for now.
  - The backend returns `startsAt` and the other game timestamps with the team's offset, e.g. `"2026-12-26T16:00:00+11:00"`.
  - The frontend shows the date and time exactly as written, whatever the viewer's zone.
  - It sends `startsAt` with the team zone's offset; a value without an offset gets `400`.
  - Later, each team gets its own zone from its location.

Game detail: the game plus these fields:
```json
{ "players": [{ "userId": 2, "fullName": "Liam Nguyen", "email": "liam@email.com", "avatarUrl": null, "registeredAt": "…", "attendance": null }],
  "waitlist": [{ "userId": 9, "fullName": "Kai Ito", "email": "kai@email.com", "avatarUrl": null, "position": 1, "joinedAt": "…" }],
  "feesCollected": 140 }
```
- `attendance` **(new)**: `null` until the captain confirms, then `"PLAYED"` or `"NO_SHOW"`. After confirming, `players` also holds anyone the captain added, and `waitlist` is empty.
- `players` is in registration order; `waitlist` is ordered by position.
- `fullName` can be `null`. `email` is sent to captains only, so players see "Player" when there's no name.
- `feesCollected` is for captains only: the fees currently held or kept for `players`, without the wait list.
- `avatarUrl` is a path relative to the backend (`/uploads/avatars/…`) or `null`.
- Money comes back with 2 decimals (`10.00`).

### Endpoints

| Call | Who | Response | Used by |
|---|---|---|---|
| `GET /games?status=UPCOMING` | any member | `[Game]`, soonest first | Home next game and later games; Games tab |
| `GET /games?status=CANCELLED` | any member | `[Game]` | Games tab, "Cancelled" section |
| `GET /games?status=PLAYED` **(new)** | any member | `[Game]`, newest first, at most 50 | Captain: games to confirm |
| `GET /games/{id}` | any member | Game detail; `404` if not in the caller's team | Game details, Player list, Edit form |
| `POST /captain/games` | captain | `201` Game detail | Create game |
| `PUT /captain/games/{id}` | captain | `200` Game detail | Edit game |
| `POST /captain/games/{id}/cancel` | captain | `200` Game detail, `status: "CANCELLED"` | Cancel game |
| `POST /captain/games/{id}/confirm` **(new)** | captain | `200` Game detail with `confirmedAt` set | Confirm players |
| `POST /games/{id}/register` | any member | `{ "status": "REGISTERED" \| "WAITLISTED", "position": null \| 3, "balance": 32.5 }` | Register / Join the wait list |
| `POST /games/{id}/withdraw` | any member | `{ "status": "WITHDRAWN", "balance": 42.5 }` | Withdraw / Leave the wait list |
| `GET /user/games/history?page=0&size=20` | any member | Paged like top-ups: `{ content: [{ "gameId", "startsAt", "location", "fee", "outcome": "PLAYED" \| "NO_SHOW" \| "WITHDREW" \| "CANCELLED", "charged", "feeStatus": "NONE" \| "PENDING" \| "FINAL" }], page, size, totalElements, totalPages, "playedCount": 2, "totalCharged": 20.00 }`. `playedCount` and `totalCharged` are all-time totals across every page and feed the "Games played" / "Spent on games" tiles, newest first. Default size 20, max 50 | Game history ("Show older games") |

A user with no team gets `403` on every games endpoint. `GET /games` with any other `status` gets `400`; history `size` outside 1–50 gets `400`. History leaves out games the caller only waited on.

History **(new)**: `NO_SHOW` and `feeStatus` are new. `charged` is what the player has paid and not had back. A played game the captain has not confirmed yet shows as `PLAYED` with `feeStatus: "PENDING"`. `playedCount` leaves out no-shows; `totalCharged` includes them.

Confirm body **(new)**: `{ "playedUserIds": [2, 9, 14] }`, everyone who took part, whether they registered, were on the wait list or just turned up. An empty list means nobody played.
- All or nothing: if any part fails, no money moves.
- The list may be longer than `maxPlayers`.
- `400` if the body or the list is missing, holds `null`, or holds someone who is not in the team. Repeated ids count once.
- `409 INSUFFICIENT_BALANCE` if someone who turned up without registering can't cover the fee. The response also has `"userIds": [14]`, everyone it applies to.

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
| `INSUFFICIENT_BALANCE` | Register or join the wait list with `balance < fee`; confirm with an added player who can't cover it | "Your balance is too low for the $10.00 fee. Top up first." |
| `ALREADY_REGISTERED` | Register while registered or waiting | "You're already signed up for this game." |
| `NOT_REGISTERED` | Withdraw while not signed up | "You're not signed up for this game." |
| `GAME_CLOSED` | Register, withdraw, edit or cancel a cancelled or played game | "This game is no longer open for sign-ups." / "…can't be edited." / "…already cancelled or played." |
| `FEE_LOCKED` | Edit changes the fee while anyone is registered or on the wait list (sending the same fee is fine) | "The fee can't change once players have registered." |
| `GAME_NOT_PLAYED` **(new)** | Confirm a game that is cancelled or has not started | "You can confirm players once the game has started." |
| `ALREADY_CONFIRMED` **(new)** | Confirm a game twice | "The players for this game are already confirmed." |

---

## 7. Game history screen and profile button (Planned, task H1)

Decided on 2026-12-23. Everything here adds to the existing endpoints; no current field changes.

### `playedCount` on games
- `GET /games` items, `GET /games/{id}` (and the captain responses with the same shape) and history items gain `"playedCount"`: how many people played. It is `null` until the captain confirms, then the number with `attendance: "PLAYED"` (0 is possible).
- On history **items** this is per game. The all-time total with the same name at the top level of the history response stays as it is.

### `GET /user/games/history?outcome=PLAYED&page=0&size=20`
- New optional `outcome`: `PLAYED` or `NO_SHOW`. Any other value gets `400`. Without it, the response is the same as today.
- `totalElements` and `totalPages` count only the filtered games, so they feed the count beside each section. The all-time `playedCount` and `totalCharged` ignore the filter.
- `PLAYED` includes games the captain has not confirmed yet (`feeStatus: "PENDING"`).

### `GET /captain/games/not-joined?page=0&size=20` (captain only)
- The team's games that have started and were not cancelled, where the captain has no `PLAYED` or `NO_SHOW` history: never signed up, withdrew, or only waited. Newest first.
- Paged like history: `{ content: [<same item as GET /games>], page, size, totalElements, totalPages }`. The same page and size rules (max 50, otherwise `400`).

### Name and photo at login
- `POST /auth/login`: `user` gains `"fullName"` and `"avatarUrl"`, both `null` when there is no profile. `avatarUrl` has the same format as in `GET /captain/team/players`.
- New `GET /user/profile` (any signed-in user): `{ "id", "email", "fullName", "avatarUrl" }`, with `null` for missing values. The frontend calls it once for people who were already signed in before this change.

## 8. Game history as one list (Planned, task H2)

Decided on 2026-12-23. One endpoint feeds the whole Game history screen. It replaces two parts of section 7 that were never released: the `outcome` parameter on `GET /user/games/history`, and `GET /captain/games/not-joined`. Both are removed. `GET /user/games/history` without `outcome` stays as it is.

### `GET /games/history?outcome=NO_SHOW&sort=NEWEST&from=2026-12-01&to=2026-12-31&page=0&size=5` (any team member)

Every parameter is optional.

- `outcome`: `PLAYED`, `NO_SHOW` or `NOT_JOINED`. Without it, all the games the caller may see.
  - `PLAYED` and `NO_SHOW`: the caller's own past games. A game the captain has not confirmed yet counts as `PLAYED`.
  - `NOT_JOINED`: past games of the captain's team where the captain had no spot (never signed up, withdrew, or only waited). For a player this value gets `403`, and without `outcome` a player's list leaves these games out.
- Only games that have started and were not cancelled. For players, games they withdrew from or only waited for are left out.
- `sort`: `NEWEST` (default) or `OLDEST`, by start time, then by id in the same direction.
- `from`, `to`: dates (`YYYY-MM-DD`) in the team's time zone, both inclusive. Either one can be used alone. `from` after `to` gets `400`.
- `page` from 0, `size` 1 to 50, default 5. Invalid values of any parameter get `400`.

```json
{
  "content": [{
    "gameId": 51, "startsAt": "2026-12-23T13:13:00+11:00", "location": "Wollongong", "fee": 10.00,
    "outcome": "PLAYED", "charged": 10.00, "feeStatus": "FINAL",
    "confirmedAt": "2026-12-23T15:00:00+11:00", "registeredCount": 3, "playedCount": 2
  }],
  "page": 0, "size": 5, "totalElements": 12, "totalPages": 3
}
```

- For `NOT_JOINED` items, `charged` is `0` and `feeStatus` is `NONE`.
- `confirmedAt` and `playedCount` are `null` until the captain confirms. `registeredCount` is the same number as in `GET /games`.
- `totalElements` and `totalPages` count the games that match the filters.

## 9. Member details and paying a player back (Planned, task 6P)

Decided on 2026-12-27. Captain only, and only for members of the captain's own team. A payback records real money the captain has returned to a player: the player's balance and the team fund both go down by the same amount. The app moves no real money.

### `GET /captain/team/players` gains `heldAmount`
- `"heldAmount"`: the total of the player's pending game fees (already taken from `balance`, not final yet). `0` when there are none.

### `GET /captain/team/players/{userId}`
```json
{
  "userId": 2, "email": "sam@email.com", "fullName": "Sam Patel", "phone": "0400000017",
  "dateOfBirth": "1993-09-30", "avatarUrl": null, "balance": 45, "heldAmount": 10, "role": "PLAYER"
}
```
- `fullName`, `phone`, `dateOfBirth` and `avatarUrl` are `null` when missing.
- `phone` and `dateOfBirth` are only in this response, never in the list.
- Someone who is not in the captain's team gets `404`.

### `POST /captain/team/players/{userId}/paybacks`
Request: `{ "amount": 45, "paidOn": "2026-12-27", "note": "Left the team, bank transfer" }`
- `amount`: above 0, at most 2 decimal places.
- `paidOn`: optional, defaults to today in the team's time zone. A later date gets `400`.
- `note`: optional, up to 100 characters. Blank is stored as `null`.

Response `201`: `{ "id": 91, "userId": 2, "amount": 45, "paidOn": "2026-12-27", "note": "Left the team, bank transfer", "balance": 0, "fundBalance": 455 }`. `balance` and `fundBalance` are the values after the payback.

`409` with a `reason`, and nothing changes:

| `reason` | When |
|---|---|
| `BALANCE_TOO_LOW` | The amount is more than the player's balance. Held fees don't count. |
| `FUND_TOO_LOW` | The amount is more than the team fund. |

Other invalid values get `400`. Someone who is not in the captain's team gets `404`.

### `DELETE /captain/paybacks/{id}`
For a payback recorded by mistake. The amount goes back to the player's balance and the team fund. Works even if the player has left the team since.

Response `200`: `{ "userId": 2, "balance": 45, "fundBalance": 500 }`. Another team's payback, or one already deleted, gets `404`.

## 10. Transactions

Decided on 2026-12-30. Captain only, and only the captain's own team. One list of the team's money, laid out like Game history.

### `GET /captain/transactions?type=MONEY_IN&sort=NEWEST&from=2026-12-01&to=2026-12-31&page=0&size=5`

Every parameter is optional.

- `type`: without it, everything.

| `type` | Entries | Team fund |
|---|---|---|
| `MONEY_IN` | `TOP_UP`: an approved top-up | up |
| `MONEY_OUT` | `PLAYER_PAYBACK`: a player paid back. `PITCH_FEE` and `EQUIPMENT`: an expense (section 11). | down |
| `GAME_FEES` | `GAME_FEES`: one per confirmed game, the total of the fees kept | no change |
| `REFUNDS` | `REFUND`: one per player, or one per cancelled game | no change |

- `sort`: `NEWEST` (default) or `OLDEST`, by `date`, then by `occurredAt`.
- `from`, `to`: dates (`YYYY-MM-DD`), both inclusive, compared with `date`. Either one can be used alone. `from` after `to` gets `400`.
- `page` from 0, `size` 1 to 50, default 5. Invalid values of any parameter get `400`.
- Left out: rejected and pending top-ups, fees of games not confirmed yet, and deleted paybacks and expenses.

```json
{
  "content": [
    {
      "id": "ledger-91", "kind": "PLAYER_PAYBACK", "amount": 45.00, "date": "2026-12-26",
      "occurredAt": "2026-12-27T10:30:00+11:00", "playerName": "Sam Patel", "location": null,
      "refundReason": null, "note": "Bank transfer", "paybackId": 91, "expenseId": null, "people": []
    },
    {
      "id": "fees-51", "kind": "GAME_FEES", "amount": 15.00, "date": "2026-12-23",
      "occurredAt": "2026-12-23T18:10:00+11:00", "playerName": null, "location": "Beaton Park",
      "refundReason": null, "note": null, "paybackId": null, "expenseId": null,
      "people": [
        { "userId": 2, "name": "Sam Patel", "amount": 10.00, "noShow": false },
        { "userId": 3, "name": "Kai Ito", "amount": 5.00, "noShow": true }
      ]
    }
  ],
  "page": 0, "size": 5, "totalElements": 12, "totalPages": 3
}
```

- `id` is only a key for the list. `amount` is always positive; `kind` says which way it went.
- `date` is in the team's time zone: the day the captain entered for a payback or an expense, otherwise the day of `occurredAt`. `occurredAt` is when it was recorded.
- `playerName` is the full name, or the email without one. `null` for an expense, or when the entry covers a whole game.
- `location` is the game's, for `GAME_FEES` and `REFUND`.
- `refundReason`, for `REFUND` only: `NO_SHOW` (half the fee), `WITHDREW` (also leaving the wait list), `NO_SPOT` (still waiting when the captain confirmed) or `GAME_CANCELLED`.
- `people`: who paid (`GAME_FEES`) or got money back (`GAME_CANCELLED`), by name. Empty for the rest.
- `paybackId`: for `PLAYER_PAYBACK`, the id for `DELETE /captain/paybacks/{id}`.
- `expenseId`: for `PITCH_FEE` and `EQUIPMENT`, the id for `DELETE /captain/expenses/{id}`.

## 11. Expenses

Decided on 2026-12-26. Captain only, for the captain's own team. An expense records real money the captain has already spent from the team fund. Nobody's balance changes. There is no editing: a wrong expense is deleted and recorded again.

### `POST /captain/expenses`
Request: `{ "type": "PITCH_FEE", "amount": 60, "spentOn": "2026-12-30", "note": "Beaton Park" }`
- `type`: `PITCH_FEE` or `EQUIPMENT`.
- `amount`: above 0, at most 2 decimal places.
- `spentOn`: optional, defaults to today in the team's time zone. A later date gets `400`.
- `note`: optional, up to 100 characters. Blank is stored as `null`.

Response `201`: `{ "id": 104, "type": "PITCH_FEE", "amount": 60, "spentOn": "2026-12-30", "note": "Beaton Park", "fundBalance": 440 }`. `fundBalance` is the value after the expense.

More than the team fund holds gets `409` with `{ "reason": "FUND_TOO_LOW" }`, and nothing changes. Other invalid values get `400`.

### `DELETE /captain/expenses/{id}`
The amount goes back to the team fund. Response `200`: `{ "fundBalance": 500 }`. Another team's expense, or one already deleted, gets `404`.

## 12. Finance dashboard

### `GET /captain/finance`
Captain only, for the captain's own team. Response `200`:
```json
{
  "teamId": 33, "fundBalance": 500, "playersCredit": 350, "teamCredit": 150,
  "totalTopUps": 800, "topUpsThisMonth": 120, "totalSpent": 300, "spentThisMonth": 60
}
```
- `playersCredit`: what the team still owes its players. The balances of everyone on the member list, plus their fees on hold for games that aren't confirmed yet.
- `teamCredit`: `fundBalance` minus `playersCredit`. Below zero when the fund no longer covers the players' credit; the card then shows a warning.
- `totalTopUps` and `totalSpent`: all time, the sums of the `MONEY_IN` and `MONEY_OUT` entries in section 10. Money spent includes paying a player back. Deleted entries don't count.
- `topUpsThisMonth` and `spentThisMonth`: the same for the current calendar month in the team's time zone, by the entry's `date`.

## Not called yet (for later)

The design also has equipment. The frontend doesn't call any endpoints for it yet. The request and response shapes will be added here when that screen is built.
