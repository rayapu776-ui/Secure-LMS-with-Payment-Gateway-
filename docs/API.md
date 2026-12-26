# API reference

Base URL:

```text
http://localhost:8000
```

All JSON responses use HTTP status codes and, for errors, a `message` field.

## Authentication

Authentication uses an HTTP-only `token` cookie.

### Sign up

```http
POST /api/v1/user/signup
Content-Type: application/json

{"name":"Jane Doe","email":"jane@example.com","password":"strong-password"}
```

### Sign in

```http
POST /api/v1/user/signin
Content-Type: application/json

{"email":"jane@example.com","password":"strong-password"}
```

### Sign out

```http
POST /api/v1/user/signout
Cookie: token=<jwt>
```

## Profile

### Get profile

```http
GET /api/v1/user/profile
Cookie: token=<jwt>
```

### Update profile

```http
PATCH /api/v1/user/profile
Cookie: token=<jwt>
Content-Type: multipart/form-data

name=Jane Doe
email=jane@example.com
bio=Backend developer
avatar=@avatar.jpg
```

## Payments

- `POST /api/v1/payment/create-order`
- `POST /api/v1/payment/verify`

See [Razorpay integration](PAYMENT.md).

## Health

```http
GET /health
```

Returns `200` when MongoDB is healthy and `503` when it is unavailable or degraded.
