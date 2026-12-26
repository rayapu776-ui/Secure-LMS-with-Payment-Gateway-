# Security

## Controls

- Password values are hashed with bcrypt before storage.
- JWT authentication is stored in HTTP-only cookies.
- Cookies use `secure=true` in production.
- Helmet adds recommended browser security headers.
- CORS is restricted by `CLIENT_URL`.
- `/api` routes are rate-limited.
- Request bodies are limited to 10 KB.
- MongoDB input sanitization and HPP protection are enabled.
- Razorpay signatures are verified with HMAC-SHA256.
- Validation errors include field-level details.

## Secret management

The `.env` file is ignored by Git. Never add API keys, database passwords, JWT secrets, or payment secrets to source files or READMEs.

Use a secret manager or deployment-platform environment variables in production.

## Production checklist

- Set `NODE_ENV=production`.
- Set `SECRET_KEY` to a cryptographically random value.
- Use the hosted MongoDB connection string with TLS.
- Set `CLIENT_URL` to the exact frontend origin.
- Configure Cloudinary credentials.
- Configure Razorpay live credentials only in the secure production environment.
- Terminate HTTPS at the reverse proxy or platform edge.
- Configure log redaction and centralized monitoring.
