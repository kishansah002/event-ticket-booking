# Test report

Generated on 2026-12-12 with Vitest 5.1.2 and V8 coverage, by running in each folder:

```bash
npm run test:coverage
```

## Summary

| Suite | Test files | Tests | Statements | Branches | Functions | Lines |
|---|---|---|---|---|---|---|
| Backend (API, Supertest + in-memory MongoDB replica set) | 12 passed (12) | 136 passed (136) | 95.39% | 89.58% | 98.71% | 97.4% |
| Frontend (React Testing Library + jsdom) | 13 passed (13) | 79 passed (79) | 39.88% | 44.55% | 28.72% | 41.45% |

The backend holds the business rules and was built strictly test-first, so it carries
most of the coverage. Frontend tests focus on the rules the UI must enforce (when
the Book button is disabled, ticket counts, checkout, the event form, past shows);
several pages and the dialog context are not yet covered by tests.

## Backend

```text
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 backend
      Coverage enabled with v8

 ✓ tests/eventPhotos.test.ts > attachEventPhotos > adds the photo and credit to an existing event without changing anything else
 ✓ tests/showcase.test.ts > loadShowcaseEvents > stores each show as an ended event with its photo and credit
 ✓ tests/showcase.test.ts > loadShowcaseEvents > can be run again without creating duplicates
 ✓ tests/pastShows.data.test.ts > past shows data > has unique codes
 ✓ tests/pastShows.data.test.ts > past shows data > COLDPLAY-MUM-25 is a past event with a valid, credited photo
 ✓ tests/pastShows.data.test.ts > past shows data > COLDPLAY-AMD-25 is a past event with a valid, credited photo
 ✓ tests/pastShows.data.test.ts > past shows data > ED-SHEERAN-MUM-24 is a past event with a valid, credited photo
 ✓ tests/pastShows.data.test.ts > past shows data > DILJIT-DEL-24 is a past event with a valid, credited photo
 ✓ tests/pastShows.data.test.ts > past shows data > LOLLA-IN-24 is a past event with a valid, credited photo
 ✓ tests/pastShows.data.test.ts > past shows data > CWC-FINAL-23 is a past event with a valid, credited photo
 ✓ tests/pastShows.data.test.ts > past shows data > IMC-2024 is a past event with a valid, credited photo
 ✓ tests/showcase.test.ts > loadShowcaseEvents > refuses a show dated in the future
 ✓ tests/eventPhotos.test.ts > attachEventPhotos > matches codes case-insensitively and reports codes with no event
 ✓ tests/eventPhotos.test.ts > attachEventPhotos > keeps an image an admin already uploaded
 ✓ tests/eventPhotos.test.ts > attachEventPhotos > can be run again without duplicating images
 ✓ tests/eventPhotos.test.ts > attachEventPhotos > refuses a file that is not an image
 ✓ tests/health.test.ts > GET /api/health > reports the API is up
 ✓ tests/health.test.ts > GET /api/health > returns 404 JSON for unknown routes
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(Use `node --trace-warnings ...` to show where the warning was created)
 ✓ tests/health.test.ts > malformed requests > returns 400 JSON when the body is not valid JSON
 ✓ tests/events.image.test.ts > PUT /api/events/:id/image (admin only) > stores the image and returns the event with an image URL
 ✓ tests/events.image.test.ts > PUT /api/events/:id/image (admin only) > accepts JPEG images
 ✓ tests/events.admin.test.ts > POST /api/events (admin only) > lets an admin create an event and returns it
 ✓ tests/events.admin.test.ts > POST /api/events (admin only) > stores event codes in upper case
 ✓ tests/events.past.test.ts > GET /api/events/past > lists only events that have already happened, most recent first
 ✓ tests/events.past.test.ts > GET /api/events/past > requires a login
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
 ✓ tests/events.browse.test.ts > GET /api/events > lists only upcoming events, soonest first
 ✓ tests/events.browse.test.ts > GET /api/events > includes sold-out upcoming events so the UI can show them as sold out
 ✓ tests/events.browse.test.ts > GET /api/events > requires authentication
 ✓ tests/events.browse.test.ts > GET /api/events/:id > returns a single event
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > books tickets, reduces seats and stores the booking record
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
 ✓ tests/events.image.test.ts > PUT /api/events/:id/image (admin only) > accepts WebP images
 ✓ tests/events.image.test.ts > PUT /api/events/:id/image (admin only) > detects the real file type instead of trusting the Content-Type header
 ✓ tests/events.image.test.ts > PUT /api/events/:id/image (admin only) > rejects files that are not JPEG, PNG or WebP images
 ✓ tests/auth.register.test.ts > POST /api/auth/register > creates a user and returns a token with the public profile
 ✓ tests/events.admin.test.ts > POST /api/events (admin only) > rejects a duplicate event code, ignoring letter case
 ✓ tests/events.admin.test.ts > POST /api/events (admin only) > forbids normal users
 ✓ tests/events.admin.test.ts > POST /api/events (admin only) > requires authentication
 ✓ tests/events.admin.test.ts > POST /api/events (admin only) > rejects missing name
 ✓ tests/events.admin.test.ts > POST /api/events (admin only) > rejects missing venue
 ✓ tests/events.admin.test.ts > POST /api/events (admin only) > rejects unknown category
 ✓ tests/events.browse.test.ts > GET /api/events/:id > returns 404 for an unknown event
 ✓ tests/events.browse.test.ts > GET /api/events/search > returns all upcoming events when no filters are given
 ✓ tests/events.past.test.ts > photo credits > lets an admin record who took the poster photo and where it came from
 ✓ tests/events.past.test.ts > photo credits > only accepts http(s) links for the credit
 ✓ tests/events.past.test.ts > photo credits > clears the credit when the image is removed
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > keeps the price paid even if the event price changes later
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > allows booking exactly the remaining seats
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects zero tickets without changing seats
 ✓ tests/events.image.test.ts > PUT /api/events/:id/image (admin only) > rejects an empty upload
 ✓ tests/events.image.test.ts > PUT /api/events/:id/image (admin only) > rejects images larger than 2 MB
 ✓ tests/events.admin.test.ts > POST /api/events (admin only) > rejects invalid date
 ✓ tests/events.admin.test.ts > POST /api/events (admin only) > rejects date in the past
 ✓ tests/events.admin.test.ts > POST /api/events (admin only) > rejects negative price
 ✓ tests/events.admin.test.ts > POST /api/events (admin only) > rejects fractional seats
 ✓ tests/events.admin.test.ts > POST /api/events (admin only) > rejects negative seats
 ✓ tests/events.browse.test.ts > GET /api/events/search > matches part of the name, ignoring case
 ✓ tests/events.browse.test.ts > GET /api/events/search > matches part of the venue, ignoring case
 ✓ tests/auth.register.test.ts > POST /api/auth/register > never returns or stores the plain-text password
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects negative tickets without changing seats
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects fractional tickets without changing seats
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects non-numeric tickets without changing seats
 ✓ tests/auth.login.test.ts > POST /api/auth/login > returns a token and the user for correct credentials
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
 ✓ tests/events.admin.test.ts > PUT /api/events/:id (admin only) > updates only the fields that were sent
 ✓ tests/events.admin.test.ts > PUT /api/events/:id (admin only) > allows keeping the same code
 ✓ tests/events.admin.test.ts > PUT /api/events/:id (admin only) > rejects changing the code to another event's code
 ✓ tests/events.image.test.ts > PUT /api/events/:id/image (admin only) > replaces an existing image
 ✓ tests/events.image.test.ts > PUT /api/events/:id/image (admin only) > returns 404 for an unknown event
 ✓ tests/events.image.test.ts > PUT /api/events/:id/image (admin only) > refuses normal users and visitors
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
 ✓ tests/events.browse.test.ts > GET /api/events/search > filters by category
 ✓ tests/events.browse.test.ts > GET /api/events/search > filters by date range (inclusive)
 ✓ tests/eventPhotos.data.test.ts > sample event photos data > has a photo for every sample event
 ✓ tests/eventPhotos.data.test.ts > sample event photos data > ROCK-NIGHT has a valid, credited photo
 ✓ tests/eventPhotos.data.test.ts > sample event photos data > DEVCONF-27 has a valid, credited photo
 ✓ tests/eventPhotos.data.test.ts > sample event photos data > CITY-DERBY has a valid, credited photo
 ✓ tests/eventPhotos.data.test.ts > sample event photos data > HAMLET-RT has a valid, credited photo
 ✓ tests/eventPhotos.data.test.ts > sample event photos data > LAUGH-LATE has a valid, credited photo
 ✓ tests/eventPhotos.data.test.ts > sample event photos data > SUMMER-FEST has a valid, credited photo
 ✓ tests/auth.register.test.ts > POST /api/auth/register > stores the email in lower case so sign-in is case-insensitive
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects missing tickets without changing seats
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects more tickets than seats available
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects booking a sold-out event
 ✓ tests/events.admin.test.ts > PUT /api/events/:id (admin only) > rejects invalid values
 ✓ tests/events.admin.test.ts > PUT /api/events/:id (admin only) > returns 404 for an unknown or malformed id
 ✓ tests/events.admin.test.ts > PUT /api/events/:id (admin only) > forbids normal users
 ✓ tests/events.admin.test.ts > DELETE /api/events/:id (admin only) > deletes the event
 ✓ tests/events.image.test.ts > GET /api/events/:id/image > serves the stored bytes without needing a login, so <img> tags work
 ✓ tests/events.image.test.ts > GET /api/events/:id/image > returns 404 when the event has no image
 ✓ tests/events.image.test.ts > DELETE /api/events/:id/image (admin only) > removes the image and clears the image URL
 ✓ tests/events.browse.test.ts > GET /api/events/search > can find past events when an earlier start date is given
 ✓ tests/events.browse.test.ts > GET /api/events/search > filters by price range (inclusive)
 ✓ tests/events.browse.test.ts > GET /api/events/search > combines filters
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
 ✓ tests/auth.register.test.ts > POST /api/auth/register > always creates a normal user, even if the request asks for admin
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects booking an event that has already started
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 404 for an unknown event
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > requires authentication
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
 ✓ tests/events.admin.test.ts > DELETE /api/events/:id (admin only) > returns 404 for an unknown event
 ✓ tests/events.admin.test.ts > DELETE /api/events/:id (admin only) > forbids normal users
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
 ✓ tests/auth.login.test.ts > POST /api/auth/login > accepts the email in any letter case
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
 ✓ tests/events.browse.test.ts > GET /api/events/search > treats special characters in text as plain text
 ✓ tests/events.browse.test.ts > GET /api/events/search > rejects unknown category
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
 ✓ tests/events.image.test.ts > DELETE /api/events/:id/image (admin only) > refuses normal users
 ✓ tests/events.image.test.ts > deleting an event > also deletes its image
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
 ✓ tests/auth.register.test.ts > POST /api/auth/register > rejects an email that is already registered
 ✓ tests/auth.register.test.ts > POST /api/auth/register > rejects missing name with a validation error
 ✓ tests/auth.register.test.ts > POST /api/auth/register > rejects invalid email with a validation error
 ✓ tests/auth.register.test.ts > POST /api/auth/register > rejects short password with a validation error
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
 ✓ tests/events.browse.test.ts > GET /api/events/search > rejects invalid date
 ✓ tests/events.browse.test.ts > GET /api/events/search > rejects non-numeric price
 ✓ tests/events.browse.test.ts > GET /api/events/search > rejects min price above max price
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
 ✓ tests/events.browse.test.ts > GET /api/events/search > rejects start date after end date
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > never oversells when many people book the last seats at once
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats (admin only) > increases the seats available
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats (admin only) > rejects 0 seats
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats (admin only) > rejects -5 seats
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats (admin only) > rejects 2.5 seats
 ✓ tests/auth.login.test.ts > POST /api/auth/login > rejects a wrong password without saying which part was wrong
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats (admin only) > rejects ten seats
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats (admin only) > forbids normal users
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats (admin only) > returns 404 for an unknown event
 ✓ tests/bookings.test.ts > GET /api/bookings/me > lists only the logged-in user's bookings, newest first
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
 ✓ tests/auth.login.test.ts > POST /api/auth/login > rejects an unknown email with the same message
 ✓ tests/auth.login.test.ts > POST /api/auth/login > rejects a request with missing fields
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
 ✓ tests/bookings.test.ts > GET /api/bookings/me > says whether each booking can still be cancelled
 ✓ tests/bookings.test.ts > GET /api/bookings/me > requires authentication
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cancels the booking and returns its tickets to the event
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel the same booking twice
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
 ✓ tests/auth.login.test.ts > GET /api/auth/me (token authentication) > returns the current user for a valid token
(node:17368) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > returns tickets only once even if cancel is sent twice at the same time
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > forbids cancelling someone else's booking
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel after the event has started
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > returns 404 for an unknown booking
 ✓ tests/bookings.test.ts > deleting an event that has bookings > cancels its confirmed bookings but keeps them in the history
 ✓ tests/auth.login.test.ts > GET /api/auth/me (token authentication) > rejects a request without a token
 ✓ tests/auth.login.test.ts > GET /api/auth/me (token authentication) > rejects a malformed or tampered token
 ✓ tests/auth.login.test.ts > GET /api/auth/me (token authentication) > rejects an expired token
 ✓ tests/auth.login.test.ts > GET /api/auth/me (token authentication) > rejects a valid token whose user no longer exists

 Test Files  12 passed (12)
      Tests  136 passed (136)
   Start at  22:50:12
   Duration  6.28s (setup 39%, tests 34%, import 23%, worker 2%, transform 2%)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   95.39 |    89.58 |   98.71 |    97.4 |                   
 src               |     100 |       50 |     100 |     100 |                   
  app.ts           |     100 |       50 |     100 |     100 | 15                
 src/config        |      75 |       50 |     100 |      75 |                   
  env.ts           |      75 |       50 |     100 |      75 | 7                 
 src/middleware    |    90.9 |     87.5 |     100 |   93.54 |                   
  auth.ts          |   94.44 |       90 |     100 |     100 | 41                
  errorHandler.ts  |   86.66 |    83.33 |     100 |   86.66 | 27-28             
 src/models        |     100 |     87.5 |     100 |     100 |                   
  Event.ts         |     100 |     87.5 |     100 |     100 | 65                
 src/services      |   93.57 |    91.91 |   96.77 |   96.39 |                   
  ...ingService.ts |      96 |    88.57 |     100 |     100 | 57,62,107,126     
  eventService.ts  |   85.71 |    87.87 |   91.66 |   89.47 | 26-27,40-41       
 src/utils         |   95.65 |    77.77 |     100 |     100 |                   
  token.ts         |    87.5 |    66.66 |     100 |     100 | 12-20             
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 95.39% ( 290/304 )
Branches     : 89.58% ( 129/144 )
Functions    : 98.71% ( 77/78 )
Lines        : 97.4% ( 263/270 )
================================================================================
```

## Frontend

```text
 RUN  v5.1.2 frontend
      Coverage enabled with v8

 ✓ src/lib/imageFile.test.ts > validateImageFile > accepts image/jpeg
 ✓ src/lib/imageFile.test.ts > validateImageFile > accepts image/png
 ✓ src/lib/imageFile.test.ts > validateImageFile > accepts image/webp
 ✓ src/lib/imageFile.test.ts > validateImageFile > rejects image/gif
 ✓ src/lib/imageFile.test.ts > validateImageFile > rejects image/svg+xml
 ✓ src/lib/imageFile.test.ts > validateImageFile > rejects application/pdf
 ✓ src/lib/imageFile.test.ts > validateImageFile > rejects 
 ✓ src/lib/imageFile.test.ts > validateImageFile > accepts exactly 2 MB but not more
 ✓ src/api/client.test.ts > api client > sends the stored token as a Bearer header
 ✓ src/api/client.test.ts > api client > leaves out empty search filters
 ✓ src/api/client.test.ts > api client > turns error responses into ApiError with the server message
 ✓ src/api/client.test.ts > api client > shows the first field message for validation errors
 ✓ src/api/client.test.ts > api client > explains when the server cannot be reached
 ✓ src/lib/eventRules.test.ts > bookingAvailability > allows booking an upcoming event with seats
 ✓ src/lib/eventRules.test.ts > bookingAvailability > blocks a sold-out event
 ✓ src/lib/eventRules.test.ts > bookingAvailability > blocks an event that has started
 ✓ src/lib/eventRules.test.ts > bookingAvailability > treats an event starting right now as started
 ✓ src/lib/eventRules.test.ts > bookingAvailability > reports "started" before "sold out" when both are true
 ✓ src/lib/eventRules.test.ts > bookingAvailability > calls an event "ended" once it started more than 6 hours ago
 ✓ src/lib/eventRules.test.ts > bookingAvailability > reports a past show as ended even when it has no seats left
 ✓ src/lib/eventRules.test.ts > maxTicketsPerBooking > is capped at 10 per booking
 ✓ src/lib/eventRules.test.ts > maxTicketsPerBooking > never exceeds the seats available
 ✓ src/lib/eventRules.test.ts > maxTicketsPerBooking > is zero when sold out
 ✓ src/lib/checkout.test.ts > parseTicketCount > accepts a whole number between 1 and the seats on offer
 ✓ src/lib/checkout.test.ts > parseTicketCount > rejects null
 ✓ src/lib/checkout.test.ts > parseTicketCount > rejects 
 ✓ src/lib/checkout.test.ts > parseTicketCount > rejects 0
 ✓ src/lib/checkout.test.ts > parseTicketCount > rejects -2
 ✓ src/lib/checkout.test.ts > parseTicketCount > rejects 2.5
 ✓ src/lib/checkout.test.ts > parseTicketCount > rejects abc
 ✓ src/lib/checkout.test.ts > parseTicketCount > rejects 5
 ✓ src/lib/checkout.test.ts > parseTicketCount > never allows more than the per-booking limit
 ✓ src/lib/format.test.ts > formatPrice > formats whole amounts in rupees without decimals
 ✓ src/lib/format.test.ts > formatPrice > uses Indian digit grouping for large amounts
 ✓ src/lib/format.test.ts > formatPrice > shows paise with two decimals when needed
 ✓ src/lib/format.test.ts > formatPrice > shows zero as Free
 ✓ src/lib/format.test.ts > formatEventDate > shows weekday, date and time
 ✓ src/lib/format.test.ts > seatsLabel > 0 seats → Sold out
 ✓ src/lib/format.test.ts > seatsLabel > 1 seats → Only 1 seat left
 ✓ src/lib/format.test.ts > seatsLabel > 7 seats → Only 7 seats left
 ✓ src/lib/format.test.ts > seatsLabel > 10 seats → Only 10 seats left
 ✓ src/lib/format.test.ts > seatsLabel > 11 seats → 11 seats available
 ✓ src/pages/PastShowsPage.test.tsx > PastShowsPage > lists past shows from the archive
 ✓ src/pages/EventDetailPage.test.tsx > EventDetailPage > credits the poster photo with a safe link to its source
 ✓ src/pages/EventDetailPage.test.tsx > EventDetailPage > shows a past show as ended, without booking or a price
 ✓ src/components/BookingDialog.test.tsx > BookingDialog (seat count picker) > asks how many seats, starting with one selected
 ✓ src/components/BookingDialog.test.tsx > BookingDialog (seat count picker) > updates the selection and total when another number is picked
 ✓ src/components/EventCard.test.tsx > EventCard > shows the key event details
 ✓ src/components/EventCard.test.tsx > EventCard > calls onBook when Book is clicked
 ✓ src/components/EventCard.test.tsx > EventCard > disables the button when the event is sold out
 ✓ src/pages/CheckoutPage.test.tsx > CheckoutPage > shows the order summary for the chosen seats
 ✓ src/pages/CheckoutPage.test.tsx > CheckoutPage > offers payment methods with UPI chosen by default
 ✓ src/components/BookingDialog.test.tsx > BookingDialog (seat count picker) > offers at most 10 seats per booking
 ✓ src/components/BookingDialog.test.tsx > BookingDialog (seat count picker) > never offers more seats than are available
 ✓ src/components/admin/EventFormDialog.test.tsx > EventFormDialog poster image > previews the chosen image and passes it along when creating
 ✓ src/components/admin/EventFormDialog.test.tsx > EventFormDialog poster image > creates without an image when none is chosen
 ✓ src/components/EventCard.test.tsx > EventCard > disables the button when the event has started
 ✓ src/components/EventCard.test.tsx > EventCard > shows a past show as ended, with its date instead of price and seats
 ✓ src/components/EventCard.test.tsx > EventCard > hides admin actions from normal users
 ✓ src/components/EventCard.test.tsx > EventCard > shows edit, add seats and delete actions to admins
 ✓ src/components/admin/EventFormDialog.test.tsx > EventFormDialog poster image > refuses files that are not JPEG, PNG or WebP
 ✓ src/components/BookingDialog.test.tsx > BookingDialog (seat count picker) > proceeds to checkout with the chosen number of seats
 ✓ src/components/BookingDialog.test.tsx > BookingDialog (seat count picker) > shows the server error and stays open if it cannot continue
 ✓ src/components/BookingDialog.test.tsx > BookingDialog (seat count picker) > closes on Cancel
 ✓ src/pages/CheckoutPage.test.tsx > CheckoutPage > books the seats when payment succeeds and shows the confirmation
 ✓ src/pages/CheckoutPage.test.tsx > CheckoutPage > shows why the booking failed and lets the user try again
 ✓ src/components/admin/EventFormDialog.test.tsx > EventFormDialog poster image > refuses images over 2 MB
 ✓ src/pages/CheckoutPage.test.tsx > CheckoutPage > refuses a ticket count that is not allowed
 ✓ src/pages/CheckoutPage.test.tsx > CheckoutPage > refuses checkout for an event that has started
 ✓ src/components/admin/EventFormDialog.test.tsx > EventFormDialog poster image > shows the current image when editing and can remove it
 ✓ src/components/admin/EventFormDialog.test.tsx > EventFormDialog poster image > can replace the image when editing
 ✓ src/components/admin/EventFormDialog.test.tsx > EventFormDialog poster image > just closes when editing with no changes at all
 ✓ src/lib/datePresets.test.ts > datePresetRange > today is just the current date
 ✓ src/lib/datePresets.test.ts > datePresetRange > tomorrow is the next date
 ✓ src/lib/datePresets.test.ts > datePresetRange > this weekend is the coming Saturday and Sunday
 ✓ src/lib/datePresets.test.ts > datePresetRange > on a Sunday, this weekend is just today
 ✓ src/lib/datePresets.test.ts > datePresetRange > handles month ends
 ✓ src/lib/filters.test.ts > toApiFilters > turns dates into an inclusive start-of-day to end-of-day range
 ✓ src/lib/filters.test.ts > toApiFilters > trims text and leaves missing dates empty

 Test Files  13 passed (13)
      Tests  79 passed (79)
   Start at  22:50:21
   Duration  7.34s (environment 68%, setup 19%, tests 6%, import 4%, worker 2%, transform 1%)

Environment  jsdom was created 13 times · 33.86s total, 68% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   39.88 |    44.55 |   28.72 |   41.45 |                   
 src               |       0 |      100 |       0 |       0 |                   
  App.tsx          |       0 |      100 |       0 |       0 | 14                
 src/api           |   61.97 |    75.67 |   31.57 |   73.07 |                   
  client.ts        |   61.42 |    75.67 |   31.57 |   72.54 | ...96-101,105-107 
 src/components    |   78.57 |       84 |   88.23 |   78.04 |                   
  ...ingDialog.tsx |     100 |     87.5 |     100 |     100 | 32-46             
  ...ctedRoute.tsx |       0 |        0 |       0 |       0 | 9-23              
 ...mponents/admin |   58.13 |       67 |    62.5 |   57.14 |                   
  ...atsDialog.tsx |       0 |        0 |       0 |       0 | 13-38             
  ...irmDialog.tsx |       0 |        0 |       0 |       0 | 15-29             
  ...ormDialog.tsx |   81.96 |     81.7 |   78.94 |   86.95 | 120-127           
 ...onents/explore |       0 |        0 |       0 |       0 |                   
  ...erSidebar.tsx |       0 |        0 |       0 |       0 | 8-118             
 ...omponents/home |       0 |        0 |       0 |       0 |                   
  EventRow.tsx     |       0 |        0 |       0 |       0 | 16-37             
  HeroCarousel.tsx |       0 |        0 |       0 |       0 | 8-63              
 ...ponents/layout |       0 |        0 |       0 |       0 |                   
  Header.tsx       |       0 |        0 |       0 |       0 | 11-104            
 src/components/ui |   86.11 |       50 |   66.66 |   88.23 |                   
  Icons.tsx        |   81.81 |      100 |   63.63 |   80.95 | 24,33,36,39       
  Modal.tsx        |    90.9 |       50 |      75 |     100 | 17                
 src/context       |       0 |        0 |       0 |       0 |                   
  AuthContext.tsx  |       0 |        0 |       0 |       0 | 17-73             
  ...gsContext.tsx |       0 |        0 |       0 |       0 | 30-129            
  ToastContext.tsx |       0 |        0 |       0 |       0 | 6-37              
 src/lib           |   86.36 |    95.23 |   68.42 |      88 |                   
  payment.ts       |   33.33 |        0 |       0 |      50 | 15                
  ...uncedValue.ts |       0 |        0 |       0 |       0 | 5-10              
 src/pages         |   32.01 |       30 |   21.91 |   34.65 |                   
  AuthPage.tsx     |       0 |        0 |       0 |       0 | 10-113            
  CheckoutPage.tsx |   95.34 |     82.6 |      90 |     100 | 13,34,43,66       
  ...etailPage.tsx |   72.72 |    71.05 |    37.5 |   72.72 | 25,29,86,138-140  
  ExplorePage.tsx  |       0 |        0 |       0 |       0 | 11-88             
  HomePage.tsx     |       0 |        0 |       0 |       0 | 12-80             
  ...kingsPage.tsx |       0 |        0 |       0 |       0 | 14-126            
  ...ShowsPage.tsx |   88.88 |       80 |      80 |     100 | 22,28             
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 39.88% ( 280/702 )
Branches     : 44.55% ( 233/523 )
Functions    : 28.72% ( 81/282 )
Lines        : 41.45% ( 245/591 )
================================================================================
```
