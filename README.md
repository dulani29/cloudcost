# CloudCost

Full-stack cloud cost estimator: React (Vite), Express, MongoDB, Docker and GitHub Actions.

> All provider rates are illustrative demo rates, not official AWS, Azure or Google Cloud prices.

Requires Node.js 20.19 or newer.

## Run locally (with MongoDB Atlas)
1. In Atlas, create a free cluster and a database user, and add your IP address under Network Access.
2. Copy `backend/.env.example` to `backend/.env` and fill in `MONGODB_URI` and `JWT_SECRET`.
3. Optional: copy `frontend/.env.example` to `frontend/.env` and set `VITE_SUPPORT_EMAIL`.
4. Run:

```bash
npm run install:all
npm run dev
```

Open http://localhost:5173 and create an account.

## Run with Docker
Put `JWT_SECRET=...` in a `.env` file next to `docker-compose.yml`, then `docker compose up --build` and open http://localhost:4000.

## Test
```bash
npm test --prefix backend
```
These tests use an in-memory store. The CI smoke test runs the Docker image against a real MongoDB.

## Deploy (Render + Atlas)
1. Push this folder to a GitHub repository (branch `main`). The CI workflow tests, builds and publishes the image.
2. In Render choose **New > Blueprint** and select the repository (`render.yaml`).
3. Enter `MONGODB_URI` and `VITE_SUPPORT_EMAIL` when asked. `JWT_SECRET` is generated.
4. In Atlas Network Access, allow Render's outbound IP addresses (shown on the service page).

The backend serves the frontend, so `VITE_API_URL` and `CLIENT_ORIGIN` are not needed. If you host them separately, set
`VITE_API_URL=https://your-api/api` for the frontend build and `CLIENT_ORIGIN=https://your-site` on the backend.
The backend's content security policy applies only to pages it serves.

## API
Public: `GET /api/health`, `POST /api/estimate`, `GET /api/compare`, `POST /api/auth/register`, `POST /api/auth/login`

Signed in (`Authorization: Bearer <token>`): `GET /api/auth/me`, `GET|POST|DELETE /api/estimates`, `DELETE /api/estimates/:id`, `GET /api/summary`
