# Seatwise: Event Ticket Booking System

A full-stack ticket booking app for concerts, conferences, sports, theatre, comedy and
festivals, built test-first for the Incubyte TDD kata.

Users register, browse and search upcoming events, pick how many seats they want, go
through a (demo) checkout and manage their bookings. Admins create, edit and delete
events, upload poster images and add seats. All prices are in Indian rupees (₹).

**Live demo: https://seatwise-booking.vercel.app**
(API: https://event-ticket-booking-api-a3nb.onrender.com/api/health). The API runs on
Render's free plan, which sleeps when idle, so the first request can take up to a
minute; after that it is fast. Register an account to try it.

![Home page](docs/screenshots/01-home.png)

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Deployment](#deployment)
- [API](#api)
- [Business rules](#business-rules)
- [Testing and TDD](#testing-and-tdd)
- [Screenshots](#screenshots)
- [Project structure](#project-structure)
- [Design decisions](#design-decisions)
- [My AI Usage](#my-ai-usage)
- [Image credits](#image-credits)

## Features

**For everyone (after logging in)**

- Register and log in; the session is kept with a JWT.
- Home page with a featured carousel, category shortcuts and rows of upcoming events.
- Search from the header, and an **All events** page with filters for date (today,
  tomorrow, this weekend or a custom range), category, price (presets or a custom
  range) and venue.
- An event page with poster, date, venue, seats left and price.
- A **Book** button on every event that opens a seat picker. It reads **Sold out** or
  **Event started** and is disabled when the event can't be booked.
- A checkout page (demo payment: no money is charged and no payment details are asked
  for). The booking is created only when you "pay".
- **My Bookings**, with upcoming and all bookings, and a **Cancel** button on bookings
  that can still be cancelled.
- A **Past shows** archive of real events that have already taken place, with
  credited photos.

**For admins**

- Add, edit and delete events from any page (a confirmation is asked before deleting).
- Upload a poster image (JPEG, PNG or WebP, up to 2 MB) with an optional photo credit.
- Add seats to an event.

The layout is responsive, from phones to wide desktop screens.

## Tech stack

| Part | Technology |
|---|---|
| Backend | Node.js, TypeScript, Express 5 |
| Database | MongoDB Atlas with Mongoose 9 (transactions for booking and cancelling) |
| Auth | JWT (`jsonwebtoken`), passwords hashed with `bcryptjs` |
| Validation | zod 4 |
| Backend tests | Vitest, Supertest, `mongodb-memory-server` (an in-memory replica set, used **only** by the tests) |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router |
| Frontend tests | Vitest, React Testing Library, jsdom |

## Getting started

### Prerequisites

- Node.js 20.19+ or 22.12+ (developed on Node 24) and npm
- A MongoDB database. A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
  works; any MongoDB 6+ server that supports transactions (a replica set) will do.

### 1. Clone

```bash
git clone https://github.com/kishansah002/event-ticket-booking.git
cd event-ticket-booking
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env        # on Windows: copy .env.example .env
```

Edit `backend/.env`:

| Variable | What it is |
|---|---|
| `PORT` | API port (default `5050`) |
| `MONGODB_URI` | Your MongoDB connection string, e.g. `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/ticketing` |
| `JWT_SECRET` | Any long random string |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `1d` |
| `CLIENT_ORIGIN` | Frontend URL(s) allowed by CORS, comma-separated (default `http://localhost:5173`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | The admin account the seed script creates |

Seed the database, then start the API:

```bash
npm run seed          # collections + indexes, the admin account, 6 sample events with photos
npm run seed:past     # optional: 7 real past shows with credited photos (the Past shows page)
npm run dev           # API on http://localhost:5050
```

All seed scripts are safe to run again. `npm run seed:photos` adds the sample photos to
sample events that were created before photos existed; it never replaces an image an
admin uploaded.

### 3. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev           # app on http://localhost:5173
```

Open http://localhost:5173 and log in with the admin account from `.env`, or register
a new (regular) account. During development Vite forwards `/api` to the backend, so no
extra configuration is needed. To point it at another API, set `API_PROXY_TARGET`.

### Useful scripts

| Folder | Command | What it does |
|---|---|---|
| backend | `npm run dev` | Start the API with reload on change |
| backend | `npm test` / `npm run test:coverage` | Run the tests / with coverage |
| backend | `npm run build` / `npm start` | Compile `src/` to `dist/` / run the compiled API (production) |
| backend | `npm run typecheck` | Type-check the app and the tests |
| frontend | `npm run dev` | Start the app |
| frontend | `npm test` / `npm run test:coverage` | Run the tests / with coverage |
| frontend | `npm run build` | Type-check and build for production |

## Deployment

The app deploys as three free pieces: the database stays on **MongoDB Atlas**, the API
runs on **Render** and the frontend on **Vercel**. It takes about 30–45 minutes the
first time. In production the API runs compiled JavaScript (`npm run build`, then
`npm start`), and `frontend/vercel.json` sends every page URL to the React app, so
links such as `/events/<id>` work after a refresh.

### 1. Atlas: allow connections from the host

Free hosts don't have fixed IP addresses. In Atlas, open **Network Access → Add IP
Address → Allow access from anywhere** (`0.0.0.0/0`). The database is still protected
by its user name and password.

The live site can use the same database you seeded locally, so there is nothing to
seed. To start clean instead, create a new database, point `MONGODB_URI` at it and
run `npm run seed` (and optionally `npm run seed:past`) locally once.

### 2. Render: the API

1. Sign in at [render.com](https://render.com) with GitHub and choose
   **New → Web Service**, then pick this repository.
2. Settings:

   | Setting | Value |
   |---|---|
   | Root Directory | `backend` |
   | Runtime | Node |
   | Build Command | `npm ci --include=dev && npm run build` |
   | Start Command | `npm start` |
   | Instance Type | Free |
   | Health Check Path (Advanced) | `/api/health` |

3. Under **Environment**, add the same values as your local `backend/.env`:
   `MONGODB_URI`, `JWT_SECRET` (use a new long random string), `JWT_EXPIRES_IN`
   (e.g. `1d`) and `CLIENT_ORIGIN` (put `http://localhost:5173` for now; it is fixed
   in step 4). Don't set `PORT`; Render provides it.
4. Click **Create Web Service** and wait for the log to show `Connected to MongoDB`.
   Open `https://<your-service>.onrender.com/api/health`; it should return
   `{"status":"ok"}`.

### 3. Vercel: the frontend

1. Sign in at [vercel.com](https://vercel.com) with GitHub and choose
   **Add New → Project**, then import this repository. Vercel can only import it once
   your Vercel account is linked to GitHub (Account Settings → Authentication) and the
   Vercel GitHub app is installed on the repository; it asks for both if they are
   missing.
2. Leave **Root Directory** as `./`. The `vercel.json` at the repository root tells
   Vercel to install and build the `frontend` folder and serve `frontend/dist`. (If
   you set Root Directory to `frontend` instead, `frontend/vercel.json` is used.)
3. Under **Environment Variables**, add `VITE_API_URL` =
   `https://<your-service>.onrender.com` (no trailing slash, no `/api`).
4. Click **Deploy** and note the site address, e.g. `https://<your-project>.vercel.app`.

### 4. Connect the two

On Render, set `CLIENT_ORIGIN` to your Vercel address (with `https://`) and save;
Render redeploys the API. To allow more than one address, for example a custom
`*.vercel.app` name you added under **Settings → Domains** and the original one,
separate them with commas. Without this the browser blocks
the frontend's requests (a CORS error in the console).

### 5. Check it

Open the Vercel address, register an account, book a seat, cancel it, and log in as
the admin to try the admin screens. Then add the live link at the top of this README.

**Notes**

- On Render's free plan the API sleeps after about 15 minutes without traffic. The
  first request after that takes up to a minute while it wakes up; later requests are
  fast.
- `VITE_API_URL` is built into the frontend, so after changing it, redeploy on Vercel.
- Only the addresses listed in `CLIENT_ORIGIN` can call the API; preview deployments
  on other addresses can't.
- Pushing to `main` redeploys both services automatically.

## API

All responses are JSON. Errors look like `{ "error": "message", "details": [...] }`,
where `details` lists `{ field, message }` for validation errors.

Send the token from register/login as `Authorization: Bearer <token>`.

| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create an account (`name`, `email`, `password` of 6+ characters) and get a token |
| POST | `/api/auth/login` | Public | Log in and get a token |
| GET | `/api/auth/me` | User | The logged-in user |
| GET | `/api/events` | User | All upcoming events, soonest first |
| GET | `/api/events/search` | User | Search with `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` (all optional, combined) |
| GET | `/api/events/past` | User | Events that have already happened, latest first |
| GET | `/api/events/:id` | User | One event |
| POST | `/api/events` | Admin | Add an event |
| PUT | `/api/events/:id` | Admin | Update an event (any subset of fields) |
| DELETE | `/api/events/:id` | Admin | Delete an event |
| POST | `/api/events/:id/book` | User | Book tickets: `{ "tickets": 2 }` |
| POST | `/api/events/:id/add-seats` | Admin | Add seats: `{ "seats": 50 }` |
| GET | `/api/bookings/me` | User | The logged-in user's bookings |
| POST | `/api/bookings/:id/cancel` | Owner | Cancel your own booking |
| GET | `/api/events/:id/image` | Public | The event's poster (public so `<img>` tags can load it) |
| PUT | `/api/events/:id/image` | Admin | Upload a poster (raw JPEG/PNG/WebP body, up to 2 MB) |
| DELETE | `/api/events/:id/image` | Admin | Remove the poster |
| GET | `/api/health` | Public | Health check |

An event has an `id`, a unique `code`, `name`, `venue`, `category` (concert,
conference, sports, theatre, comedy, festival or other), `dateTime`, `price`,
`seatsAvailable` and an optional `description` and image.

Example:

```bash
curl -X POST http://localhost:5050/api/events/<eventId>/book \
  -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -d '{"tickets": 2}'
```

## Business rules

Every rule below is covered by backend tests.

- **Unique event code.** Adding or updating an event with a code that already exists
  is rejected with `409` and a clear message. Codes are stored in upper case, so
  `rock-1` and `ROCK-1` count as the same code.
- **Ticket count.** Tickets must be a whole number of at least 1 and no more than the
  seats available. Invalid requests are rejected and seats available do not change.
- **No past events.** An event whose date and time have passed can't be booked.
- **Booking record.** Each booking stores the user, the event, the number of tickets,
  the total price (price at the time of booking × tickets), the booking time and a
  status (`confirmed` or `cancelled`). It also keeps a snapshot of the event's name,
  venue and date, so the booking still reads correctly if the event changes later.
- **Cancellation.** Only the user who made a booking can cancel it, only before the
  event starts, and only once. Cancelling returns the tickets to the seats available.
- **Roles.** Everyone who registers is a regular user. The admin account is created by
  `npm run seed`, so nobody can make themselves an admin through the API.

## Testing and TDD

The backend was built red-green: for each feature a failing test was committed first
(`test: ... (red)`), then the code that makes it pass (`feat: ... (green)`). The commit
history shows these pairs from the first endpoint onwards.

The backend tests run the real Express app through Supertest against an in-memory
MongoDB **replica set**, so transactions behave as they do on Atlas, and no test
touches your real database.

| Suite | Tests | Line coverage |
|---|---|---|
| Backend | 136 passed (12 files) | 97.4% (95.4% statements, 89.6% branches) |
| Frontend | 79 passed (13 files) | 41.5% |

Full output, including every test name and coverage by file:
**[docs/test-report.md](docs/test-report.md)**.

The frontend tests focus on the rules the UI must enforce, such as when the Book
button is disabled, ticket count limits, checkout, the event form and past shows.
Several pages are not covered yet.

```bash
cd backend && npm run test:coverage
cd frontend && npm run test:coverage
```

## Screenshots

| | |
|---|---|
| **Home** ![Home](docs/screenshots/01-home.png) | **All events with filters** ![Explore and filters](docs/screenshots/02-explore-filters.png) |
| **Event page** ![Event detail](docs/screenshots/03-event-detail.png) | **Choose how many seats** ![Seat picker](docs/screenshots/04-choose-seats.png) |
| **Checkout (demo payment)** ![Checkout](docs/screenshots/05-checkout.png) | **Booking confirmed** ![Booking confirmed](docs/screenshots/06-booking-confirmed.png) |
| **My Bookings, with Cancel** ![My bookings](docs/screenshots/07-my-bookings.png) | **Admin: new event with poster upload** ![New event form](docs/screenshots/08-admin-new-event.png) |
| **Admin: add seats** ![Add seats](docs/screenshots/09-admin-add-seats.png) | **Past shows archive** ![Past shows](docs/screenshots/10-past-shows.png) |
| **Login** ![Login](docs/screenshots/11-login.png) | **Mobile** <br> <img src="docs/screenshots/12-mobile-home.jpg" alt="Home page on a phone" width="260"> |

## Project structure

```text
backend/
  src/
    app.ts, server.ts      Express app (routes, error handler) and entry point
    config/                Environment variables
    middleware/            JWT authentication, role checks, error handler
    models/                Mongoose models: User, Event, Booking, EventImage
    routes/                HTTP layer: parse the request, call a service, send JSON
    services/              Business rules: auth, events, bookings, images
    validation/            zod schemas for every request body and query
    utils/                 AppError, JWT helpers, transaction helper
    scripts/               Seed scripts and their data (sample events, past shows, photos)
  tests/                   API tests (Vitest + Supertest)
  seed-images/             Freely licensed photos used by the seed scripts, with CREDITS.md
frontend/
  src/
    api/                   Typed API client and types
    components/            Event cards, posters, booking dialog, filters, admin dialogs, UI parts
    context/               Auth state, and the dialogs for booking and admin actions
    lib/                   Pure helpers: booking rules, formatting, validation, demo payment
    pages/                 Home, All events, Event, Checkout, My Bookings, Past shows, Login/Register
docs/                      Test report and screenshots
prompts/                   AI chat history for this assessment
```

## Design decisions

- **Routes, services, models.** Routes only deal with HTTP; services hold the business
  rules and know nothing about Express, which keeps them easy to test and change.
- **Safe seat counts under load.** Booking decreases seats with one conditional update
  (`seatsAvailable >= tickets` and the event in the future) inside a transaction that
  also writes the booking. Two people can't buy the last seat at the same time, and a
  failed booking never changes the seat count. Cancelling works the same way.
- **One error shape.** Services throw `AppError` (400, 401, 403, 404, 409); a single
  error handler turns those and zod errors into the same JSON shape, which the
  frontend shows next to the right form field.
- **Images in MongoDB.** Posters are stored in their own collection (not on the event
  document), so event lists stay small. The file type is checked from the file's own
  bytes, not from what the browser claims, and image URLs carry a version so browsers
  can cache them safely.
- **Demo checkout.** The spec has no payment step; a demo checkout makes the flow feel
  real without collecting card details. The booking is created only after "payment".
- **Past shows.** The archive uses real events with factual descriptions and freely
  licensed photos, each credited on the page, to show what ended events look like.

## My AI Usage

### Tools I used

- **Claude Code** (Anthropic's coding agent, in the Claude desktop app), using the
  **Claude Opus 5.5** model, for the whole project.

Every commit made with AI help carries the trailer
`Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. The complete chat history
is in the [`prompts/`](prompts/) folder.

### How I used it

- **Planning.** I gave Claude the kata PDF and had it read the requirements back. I
  made the main decisions myself when it asked: MongoDB Atlas as the database (with an
  in-memory replica set only for tests), Vite + React + Tailwind, admins created by a
  seed script, local-only running and prices in rupees.
- **Test-first backend.** For each endpoint, Claude wrote the failing tests first and
  committed them as "red", then wrote the code to pass them and committed that as
  "green". I reviewed the test cases against the business rules in the spec.
- **Frontend.** Claude built the React app from my direction. I asked for a layout
  similar to popular ticket booking sites, then asked for changes after trying it,
  such as a separate payment page after confirming a booking, fixing the login page
  cards and adding poster uploads in the admin form.
- **Database setup.** Claude walked me through creating the Atlas cluster; I entered
  the credentials myself into `backend/.env`, which is never committed.
- **Debugging.** Claude found and fixed problems such as a blank page caused by a
  React effect returning a value and a test mock that replaced a whole module.
- **Content.** Claude researched real past events (checking dates and venues against
  news sources) and found freely licensed photos on Wikimedia Commons, with credits.
- **Checking in the browser.** Claude ran the app and clicked through the flows
  (booking, checkout, cancelling, admin dialogs) to confirm changes worked beyond the
  tests, and took the screenshots in this README.
- **Documentation.** Claude drafted this README and the test report.
- **Deployment.** Claude prepared the production build and set up the Render and
  Vercel projects in the browser. I signed in, approved the GitHub access and pasted
  the database connection string myself.

### Reflection

Working with an AI agent changed my role from typing code to directing and reviewing
it. The TDD rhythm helped here: because every feature started from a failing test I
could read, I could check that the behaviour matched the spec before looking at the
implementation, and the tests caught regressions when later UI requests touched the
same code.

The AI was fastest at boilerplate, test cases for edge conditions I might have skipped
(double cancellation, booking the last seat, invalid ticket counts) and debugging. It
still needed clear direction: decisions about the stack, the database, what the UI
should feel like and what counts as "done" were mine, and I had to try the app myself
to spot things the tests didn't, like the login page layout. I also learned to ask it
to be honest about limits, for example about which photos were from the exact event
and which were stand-ins, and about frontend test coverage being much lower than the
backend's.

## Image credits

Event photos come from Wikimedia Commons under Creative Commons licences or the public
domain. Each photo's author, licence and source link are shown under the image on its
event page and listed in
[backend/seed-images/past-shows/CREDITS.md](backend/seed-images/past-shows/CREDITS.md)
and [backend/seed-images/current-events/CREDITS.md](backend/seed-images/current-events/CREDITS.md).
The sample upcoming events are fictional; their photos show a similar kind of event.
