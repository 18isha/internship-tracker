# Internship Tracker

A MERN-stack web app that helps students track every internship application in one place, from wishlist to offer.

## Problem

During placement and internship season a student applies to dozens of companies across LinkedIn, Internshala, career pages and email. Deadlines get missed, online assessments are forgotten, and nobody remembers which stage each application is at. Spreadsheets work until they don't: there is no validation, no per-user privacy and no quick view of the pipeline.

Internship Tracker gives each student a private dashboard where every application has a status, deadline, stipend and notes, with a one-glance summary of where things stand.

## Features

- **Accounts**: register and log in with email and password. Passwords are hashed with bcrypt; sessions use JWT.
- **Private data**: every application belongs to one user; other users get `404` on someone else's records.
- **Create, edit and delete applications**: company, role, status, location, work mode, stipend, applied date, deadline, job link and notes.
- **Status pipeline**: Wishlist → Applied → OA → Interview → Offer / Rejected, changeable straight from each card.
- **Dashboard stats**: count per status; click a count to filter by it.
- **Search and sort**: search across company, role and location (debounced); sort by newest, oldest, deadline or company.
- **Validation on both sides**: form checks in React, plus `express-validator` rules on every API input and Mongoose schema rules in the database layer.
- **Clear error handling**: one central error middleware returns consistent JSON (`{ message, details }`) for validation errors, bad IDs, duplicate emails, malformed JSON, missing routes and auth failures. The UI shows these messages to the user, including a "cannot reach the server" message.
- **Responsive UI**: works on desktop and mobile.

### User workflows

1. **Sign up / sign in** → lands on the dashboard (session kept across reloads).
2. **Add an application** → "+ Add application" → fill the form → Save → appears in the list and stats update.
3. **Move it through the pipeline** → change the status pill on a card (e.g. Applied → Interview).
4. **Find something** → click a status count, type in search, or change the sort.
5. **Edit or delete** → Edit opens the same form pre-filled; Delete asks for confirmation.
6. **Log out**.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router 6, Axios, Vite |
| Backend | Node.js, Express 4 |
| Database | MongoDB with Mongoose 8 |
| Auth | JSON Web Tokens, bcryptjs |
| Validation | express-validator, Mongoose schema validation |
| Testing | Jest, Supertest, mongodb-memory-server |
| AI tool | Code0 VS Code extension |

## Architecture

```
React (Vite, :5173)  ──/api (proxy)──▶  Express API (:5000)  ──Mongoose──▶  MongoDB
  pages / components                     routes → validators → controllers
  AuthContext (JWT in localStorage)      middleware: auth, validate, errorHandler
  api/client.js (Axios + interceptors)   models: User, Application
```

```
internship-tracker/
├── client/                     React frontend
│   └── src/
│       ├── api/client.js       Axios instance, token interceptor, API calls, error messages
│       ├── context/AuthContext.jsx   login / register / logout, session restore
│       ├── pages/              AuthPage (login + register), Dashboard
│       └── components/         StatsBar, ApplicationCard, ApplicationForm
├── server/                     Express backend
│   ├── src/
│   │   ├── app.js              Express app: middleware + routes (no DB, so tests can import it)
│   │   ├── server.js           Connects to MongoDB, then starts listening
│   │   ├── config/db.js        Mongoose connection
│   │   ├── models/             User (password hashing), Application (schema + indexes)
│   │   ├── routes/             URL → validation rules → controller
│   │   ├── controllers/        Request handling and database logic
│   │   ├── middleware/         auth (JWT), validate, errorHandler
│   │   ├── utils/              AppError, asyncHandler
│   │   └── seed.js             Demo data
│   └── tests/api.test.js       14 API + database tests
└── docs/                       TESTING.md, CODE0_USAGE.md, screenshots/
```

**Design decisions**
- `app.js` is separate from `server.js` so tests can run the real app against an in-memory MongoDB without opening a port.
- Every application query filters by `user: req.user._id`, so ownership is enforced on the server, not just hidden in the UI.
- `asyncHandler` + `AppError` keep controllers free of try/catch; every error flows to one place.
- Only whitelisted fields are copied from the request body (`pick`), so a client cannot overwrite `user` or `_id`.

### API

All `/api/applications` routes need `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Create account → `{ token, user }` |
| POST | `/api/auth/login` | Log in → `{ token, user }` |
| GET | `/api/auth/me` | Current user |
| GET | `/api/applications` | List. Query: `status`, `search`, `sort`, `page`, `limit` |
| GET | `/api/applications/stats` | `{ total, byStatus }` |
| GET | `/api/applications/:id` | One application |
| POST | `/api/applications` | Create (company and role required) |
| PATCH | `/api/applications/:id` | Update any fields |
| DELETE | `/api/applications/:id` | Delete → `204` |

Error format: `{ "message": "Validation failed", "details": [{ "field": "company", "message": "Company is required" }] }`

## Setup and installation

**Requirements:** Node.js 18+ and MongoDB (local Community Server, or a free MongoDB Atlas cluster).

```bash
git clone https://github.com/<your-username>/internship-tracker.git
cd internship-tracker
npm run install:all          # installs server and client packages
```

Create `server/.env` from the example:

```bash
cp server/.env.example server/.env      # Windows: copy server\.env.example server\.env
```

| Variable | Meaning |
|---|---|
| `PORT` | API port (default 5000) |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/internship_tracker` for local, or your Atlas connection string |
| `JWT_SECRET` | Any long random string |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| `CLIENT_URL` | Frontend URL for CORS (default `http://localhost:5173`) |

Optional demo data:

```bash
npm run seed       # creates demo@tracker.dev / Demo@1234 with 5 sample applications
```

## Running the application

Open two terminals from the project root:

```bash
npm run server     # API on http://localhost:5000
npm run client     # React app on http://localhost:5173
```

Open http://localhost:5173, register (or use the demo login) and start adding applications.

Run the tests (no MongoDB install needed; they use an in-memory database):

```bash
npm test
```

## Screenshots

| Login | Dashboard |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Dashboard](docs/screenshots/dashboard.png) |

| Add application | Validation error |
|---|---|
| ![Form](docs/screenshots/add-form.png) | ![Validation](docs/screenshots/validation.png) |

Demo video: <!-- add your Loom / Google Drive link here -->

## Testing

14 automated tests cover registration, login, auth protection, validation, create/read/update/delete, filtering, search, stats, ownership (another user cannot read or delete), bad IDs, and checks that records really exist in MongoDB. Manual test cases and results are in [docs/TESTING.md](docs/TESTING.md).

## AI development experience (Code0)

<!-- Write this section in your own words after using Code0. Keep it to 3-5 entries. -->

I used the Code0 VS Code extension throughout development. Details of each task, what Code0 suggested, what I checked myself and the result are in [docs/CODE0_USAGE.md](docs/CODE0_USAGE.md).

| # | Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |

## Known limitations

- JWT is stored in `localStorage`; a production version would use httpOnly cookies and refresh tokens.
- No email verification or password reset.
- No reminders or notifications for upcoming deadlines yet.
- Search uses a case-insensitive regex, fine for one user's data but not for very large collections (a text index would be better).
- The dashboard loads up to 100 applications at once; the API supports pagination but the UI does not page yet.
- No rate limiting on login.
- Frontend has no automated tests; it was tested manually (see docs/TESTING.md).

## Future improvements

Deadline reminders by email, a Kanban board with drag-and-drop, CSV export, and resume/version tracking per application.

## Author

Kasaraneni Isha · B.Tech CSE, KL University
