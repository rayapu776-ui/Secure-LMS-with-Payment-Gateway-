# Architecture

## System overview

```text
Client
  |
  | HTTP/JSON or multipart form
  v
Express API
  |-- Security middleware
  |-- CORS and cookies
  |-- Route validation
  |-- Controllers
  |-- Mongoose models
  v
MongoDB

Express API
  |-- Cloudinary SDK --> avatar uploads
  `-- Razorpay SDK --> orders and payment verification
```

## Runtime components

- `index.js` creates the Express application and applies global middleware.
- `routes/` maps HTTP endpoints to controllers.
- `controllers/` implements request and business logic.
- `middleware/` handles authentication, validation, and errors.
- `models/` defines Mongoose schemas and domain behavior.
- `utils/` contains database, token, upload, and external-service helpers.

## Request flow

1. Helmet, CORS, rate limiting, and body parsing process the request.
2. Mongo and HPP sanitizers protect database and parameter handling.
3. Route middleware validates input or verifies the JWT cookie.
4. The controller performs the domain operation.
5. Mongoose persists data in MongoDB.
6. A JSON response is returned.

## Data model

- `User` owns authentication, profile, course, and activity fields.
- `Course` represents LMS content and instructors.
- `Lecture` represents course lessons.
- `CourseProgress` tracks lecture completion.
- `CoursePurchase` links a user and course to a payment status and provider ID.

## Operational behavior

MongoDB connection failures are retried up to three times with a five-second interval. The server may continue in degraded mode, while `/health` reports HTTP `503` until the database is healthy.
