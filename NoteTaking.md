# Notes to come back to

Things we've decided in principle but still need to design. Remove an item once it's built or properly specced.

## Recording expenses (money out)

- **Decided:** captains record team expenses (pitch hire, new balls, etc.) from the **Transaction history** screen (mockup screen 15). There's no separate expense screen.
- **Still to decide:**
  - Where the action sits on Transaction history (e.g. an "Add expense" button) and what the form asks for (amount, description, date, maybe a category or receipt).
  - The backend endpoint. A first guess: `POST /captain/transactions` with `{ "amount", "description", "occurredAt" }`, which takes the amount out of the team fund.
  - Whether an expense can be edited or deleted afterwards.
- Context: `docs/plans/admin-rebuild.md`, section 3 (Transactions) and PR 6.
