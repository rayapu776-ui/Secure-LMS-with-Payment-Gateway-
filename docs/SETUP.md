# Local setup

## 1. Install dependencies

```bash
npm install
```

## 2. Configure environment variables

Copy `.env.example` to `.env` and replace placeholders:

```dotenv
PORT=8000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URL=mongodb://127.0.0.1:27017/lms
SECRET_KEY=<long-random-secret>

API_KEY=<Cloudinary API key>
API_SECRET=<Cloudinary API secret>
CLOUD_NAME=<Cloudinary cloud name>

RAZORPAY_KEY_ID=<Razorpay key ID>
RAZORPAY_KEY_SECRET=<Razorpay key secret>
RAZORPAY_WEBHOOK_SECRET=<optional webhook secret>
```

Generate a secure JWT secret using Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## 3. Start MongoDB

Ensure MongoDB is reachable at `MONGO_URL`.

## 4. Start the API

```bash
npm run dev
```

The API listens on `http://localhost:8000` unless `PORT` is changed.

## 5. Verify

```bash
curl http://localhost:8000/health
npm run check
```
