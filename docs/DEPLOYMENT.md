# Deployment

## Environment

The service runs as a Node.js process. Set all variables documented in [SETUP.md](SETUP.md) at the platform or host level.

Required variables:

- `PORT` when not provided by the platform
- `NODE_ENV=production`
- `CLIENT_URL`
- `MONGO_URL`
- `SECRET_KEY`
- `API_KEY`, `API_SECRET`, `CLOUD_NAME`
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`

## Process

```bash
npm install --omit=dev
npm start
```

For a platform that supports health checks, use:

```text
GET /health
```

A healthy database returns `200`; degraded or unavailable database status returns `503`.

## Reverse proxy

- Redirect HTTP to HTTPS.
- Forward normal Express headers.
- Set platform-managed trusted proxy behavior if Express needs forwarded IP values.
- Keep the same origin or configure it explicitly in `CLIENT_URL`.

## MongoDB

Use managed MongoDB with network allowlisting and credentials. The application currently expects one MongoDB URI and does not require a migration runner.

## Payments

Use Razorpay test credentials while testing and live credentials only after the domain, Checkout integration, HTTPS, and server verification flow are ready.
