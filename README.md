# GreenMile Frontend

React, Vite, Tailwind, Firebase Authentication, React Router, and Google Maps power the battery-aware journey planner. Backend research calculations remain server-side.

## Run locally

From this directory, with Node and npm available:

```sh
npm install
npm run dev
npm run lint
npm run build
npm run preview
```

The existing backend must run separately. Set `VITE_API_BASE_URL` to its `/api` base; development defaults to `http://localhost:5000/api`. Configure the six `VITE_FIREBASE_*` fields used in `src/firebase/firebase.js` and `VITE_GOOGLE_MAPS_API_KEY` in your local environment. Never put backend credentials in frontend variables or commit `.env` files. This phase did not change configuration values.

## Organization

- `src/api/`: authenticated JSON client and focused endpoint modules.
- `src/context/`: authentication state and account-safe profile orchestration.
- `src/hooks/`: authentication access, atomic battery polling, and route searches.
- `src/components/`: shared auth, vehicle, battery, map, simulation, and route UI.
- `src/pages/`: Home, Login, Register, and VehicleSetup.
- `src/Routes/Route.jsx`: protected routes and vehicle requirements.
- `src/utils/`: geocoding, warning thresholds, formatting, and polyline decoding.

Normal vehicle setup requires an owned battery device identifier and nominal vehicle capacity. Guests receive the backend-provided dedicated demo vehicle. Simulation submits only a cycle count; the backend chooses the target and processes the readings.

## Safe browser tests

Run the tests from a fresh copy with:

```sh
npm install
npx playwright install chromium
npm run test:smoke
```

`tests/frontend-smoke.mjs` replaces Firebase, Maps, geocoding and all backend requests with mocks, so it needs no keys or `.env` file and never writes to the real database. It prints one line per check and the total at the end. To use a browser that is already installed, set `GREENMILE_BROWSER` to its executable and skip the second command. Port 4178 must be free. Screenshots and results go to the ignored `test-artifacts/` folder.
