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

## Not called yet (for later)

The design also has games (create a game; register, withdraw and the wait list; game history), transaction history and equipment. The frontend doesn't call any endpoints for these yet. Their request and response shapes will be added here when those screens are built.
