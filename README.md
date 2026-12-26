# LMS Backend API

A secure Node.js and Express backend for a Learning Management System. It provides authentication, user profiles, course purchase records, health monitoring, Cloudinary media uploads, and Razorpay payments.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [API reference](docs/API.md)
- [Razorpay integration](docs/PAYMENT.md)
- [Environment setup](docs/SETUP.md)
- [Security](docs/SECURITY.md)
- [Deployment](docs/DEPLOYMENT.md)

## Features

- JWT cookie authentication
- Role-aware user model
- MongoDB persistence with Mongoose
- Secure password hashing
- Profile and avatar updates
- Razorpay order creation and signature verification
- Health and database status endpoint
- Helmet, CORS, rate limiting, HPP, and Mongo sanitization

## Quick start

### Requirements

- Node.js 20 or later
- MongoDB 6 or later
- A Cloudinary account for avatar uploads
- A Razorpay test account for payments

### Installation

```bash
npm install
cp .env.example .env
npm run dev
```

Set all required values in `.env`, then open `http://localhost:8000/health`.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start with Nodemon |
| `npm start` | Start in normal mode |
| `npm run check` | Run syntax checks |
| `npm run health` | Query the running health endpoint |

## Main endpoints

| Method | Endpoint | Authentication |
|---|---|---|
| `POST` | `/api/v1/user/signup` | No |
| `POST` | `/api/v1/user/signin` | No |
| `POST` | `/api/v1/user/signout` | No |
| `GET` | `/api/v1/user/profile` | Yes |
| `PATCH` | `/api/v1/user/profile` | Yes |
| `POST` | `/api/v1/payment/create-order` | Yes |
| `POST` | `/api/v1/payment/verify` | Yes |
| `GET` | `/health` | No |

See the [API reference](docs/API.md) for request and response examples.


## License

ISC
