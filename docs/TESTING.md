# Testing

## Automated (server)

```bash
cd server && npm test
```

Uses Jest + Supertest against the real Express app and a throwaway in-memory MongoDB (`mongodb-memory-server`), so tests never touch your real data.

| # | Test | Expected | Result |
|---|---|---|---|
| 1 | Register with a 3-character password | 400, error on `password` | Pass |
| 2 | Register a new user | 201, token returned, no password in response | Pass |
| 3 | Register the same email in different case | 409 | Pass |
| 4 | Login with wrong password | 401 | Pass |
| 5 | Login, then GET /auth/me | 200, correct email | Pass |
| 6 | GET /applications without a token | 401 | Pass |
| 7 | Create with no company or role | 400, both fields listed | Pass |
| 8 | Create with status "Maybe" | 400 | Pass |
| 9 | Create a valid application | 201, document found in MongoDB, default status Applied | Pass |
| 10 | PATCH status to Interview | 200, status updated | Pass |
| 11 | Filter by status, search "ibm", read stats | Correct counts and match | Pass |
| 12 | Second user reads / deletes first user's record | 404 both | Pass |
| 13 | GET /applications/not-an-id | 400 | Pass |
| 14 | DELETE, then GET same id | 204, then 404 | Pass |

## Manual (frontend)

<!-- Run these yourself and mark the Result column. -->

| # | Steps | Expected | Result |
|---|---|---|---|
| 1 | Register with a new email | Lands on dashboard with "Hi, <name>" | |
| 2 | Reload the page | Still logged in | |
| 3 | Log out, log in with a wrong password | "Invalid email or password" shown | |
| 4 | Add an application with company and role empty | "Company and role are required" | |
| 5 | Add an application with an invalid job link (e.g. `abc`) | Browser/API URL error shown | |
| 6 | Add a valid application | Card appears, All and status counts go up | |
| 7 | Change the status pill on a card | Card and stats update | |
| 8 | Click a status count | Only that status shown | |
| 9 | Search by company name | Matching cards only | |
| 10 | Edit an application | Form opens pre-filled, changes saved | |
| 11 | Delete an application, confirm | Card removed, counts drop | |
| 12 | Stop the server, try to add | "Cannot reach the server" message | |
| 13 | Open on a phone-width window | Layout stacks into one column | |

## Bugs found and fixed

<!-- Note real bugs you hit while building, e.g.: -->

| Bug | Cause | Fix |
|---|---|---|
| | | |
