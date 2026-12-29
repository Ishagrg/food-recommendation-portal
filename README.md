# Chaar: food recommendation portal

Bachelor project. The portal recommends dishes near you that match your taste.
"Chaar" means "four" in Nepali, for the four tastes: spicy, sweet, salty and sour.

- **Users** set their tastes and allergies and get dishes nearby, best match first.
- **Restaurants** manage their profile and dishes.

| Part     | Made with                                                 |
| -------- | --------------------------------------------------------- |
| Frontend | React, Vite, Tailwind CSS, React Router, Axios, Leaflet   |
| Backend  | Node.js, Express, Mongoose, zod (input checks)            |
| Database | MongoDB Atlas with a 2dsphere index for nearby search     |
| Login    | bcrypt and JWT                                            |
| Photos   | Cloudinary                                                |

## Try it quickly (no accounts needed)

You need Node.js 22. Open two terminals in this folder.

Terminal 1, the backend with a temporary database and sample data:

```bash
cd backend && npm install && npm run demo
```

Terminal 2, the frontend:

```bash
cd frontend && npm install && npm run dev
```

Open http://localhost:5180. The first start downloads a small MongoDB (about 85 MB).
All demo data is gone when you stop the backend. Photo upload needs Cloudinary keys.

## Run it with a real database

1. Create a free database at [MongoDB Atlas](https://www.mongodb.com/atlas). Add a database user and allow your IP address.
2. Create a free account at [Cloudinary](https://cloudinary.com).
3. Copy `backend/.env.example` to `backend/.env` and fill in every value.
4. Copy `frontend/.env.example` to `frontend/.env`.
5. Run `npm run dev` in `backend` and in `frontend`.

Never commit a `.env` file. `.gitignore` already leaves them out.

## Commands (in `backend`)

| Command                                | What it does                                      |
| -------------------------------------- | ------------------------------------------------- |
| `npm run dev`                          | Starts the backend and restarts it after changes  |
| `npm run demo`                         | Starts it with a temporary database               |
| `npm test`                             | Runs all tests                                    |
| `npm run seed`                         | Adds 10 sample restaurants with 5 dishes each     |
| `npm run seed:remove`                  | Removes the sample data only                      |
| `npm run approve`                      | Lists restaurants that wait for approval          |
| `npm run approve -- owner@example.com` | Approves the restaurant of this account           |

## How the recommendation works

Everything is in [`backend/src/services/recommendation.js`](backend/src/services/recommendation.js), with comments.

**1. Filter.** A dish is removed when it is unavailable, too far away, too expensive, not vegetarian (if asked), from a
restaurant that is not approved, or contains one of the user's allergens. If the user has any allergy, dishes with
unconfirmed allergens are removed too.

**2. Score.** Every part is a number from 0 to 1.

| Part       | Weight | How                                                                           |
| ---------- | ------ | ----------------------------------------------------------------------------- |
| Taste      | 50%    | Cosine similarity between the user's tastes and the dish's tastes             |
| Distance   | 20%    | 1 right here, 0 at the edge of the chosen distance                            |
| Rating     | 20%    | (average stars - 1) / 4, or 0.5 without ratings                               |
| Past likes | 10%    | Cosine similarity with the average of dishes rated 4 or 5, or 0.5 without any |

**Example.** Taste 0.96, distance 0.84, no ratings, no past likes:
0.5 × 0.96 + 0.2 × 0.84 + 0.2 × 0.5 + 0.1 × 0.5 = **0.80**

**Known limits**

- Cosine similarity compares the balance of tastes, not their strength. A user with 1 for every taste matches a dish with
  5 for every taste perfectly, although the two shapes on the dish page look different.
- Restaurants set the taste scores themselves, so two restaurants may judge "spicy" differently.
- The distance is a straight line, not the route by road.

## Security

- The backend checks the login, role and owner on every request. The checks in React are only for convenience.
- A restaurant can only find and change its own dishes. For all others it gets "not found".
- No API route can approve a restaurant. Only the script can, with access to the database.
- All input is checked with zod. Unknown fields, such as `approved`, are thrown away.
- Login stops after 10 failed attempts in 15 minutes.
- Only the address in `CLIENT_URL` is allowed by CORS.
- Photos must really be JPG, PNG or WebP (the first bytes are checked) and smaller than 5 MB.
- The login token is kept in the browser's `localStorage`. This is simple, but a script injected into the page could read
  it. React escapes all text, which lowers this risk.

## Put it online

**Backend on Render**

1. New > Web Service, and choose this repository.
2. Root directory `backend`, build command `npm install`, start command `npm start`.
3. Add the variables from `backend/.env.example`, and `NODE_ENV` = `production`. Leave out `PORT` and `SEED_PASSWORD`.
4. In MongoDB Atlas, open Network Access and allow the outbound IP addresses that Render shows for your service.

**Frontend on Vercel**

1. Add New > Project, and choose this repository.
2. Root directory `frontend`. Vercel finds Vite by itself.
3. Add `VITE_API_URL` = `https://your-backend.onrender.com/api`.

**Connect them**

Set `CLIENT_URL` on Render to your Vercel address, without a `/` at the end. A free Render service sleeps when nobody uses
it, so the first request can take about a minute.

To add the sample data or approve a restaurant online, run the commands above on your computer with the Atlas address in
`backend/.env`.

## Change the city, currency or name

Edit `frontend/src/config.js`. The sample restaurants are in `backend/scripts/sampleData.js`.

## Credits

- Map: © OpenStreetMap contributors
- Sample photos: Wikimedia Commons. Each dish page names the photographer and licence. The full list is in
  `backend/scripts/samplePhotos.js`.
- Fonts: Bricolage Grotesque and Figtree (SIL Open Font License)

All sample restaurants, dishes and prices are fictional.
