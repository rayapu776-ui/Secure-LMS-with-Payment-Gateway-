# Razorpay payment integration

The backend creates Razorpay orders and verifies the signed response returned by Razorpay Checkout.

## Configuration

Add test credentials to `.env`:

```dotenv
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
```

Never expose `RAZORPAY_KEY_SECRET` to the browser or commit real credentials.

## Payment flow

```text
Authenticated client
  -> POST create-order
  -> Backend creates Razorpay order
  -> Backend saves pending purchase
  <- Order and key details
Client opens Razorpay Checkout
  -> Razorpay authorizes payment
  -> Client receives order, payment, and signature IDs
  -> POST verify
  <- Signature verified and purchase completed
```

## Create an order

```http
POST /api/v1/payment/create-order
Content-Type: application/json
Cookie: token=<jwt>

{"courseId":"<MongoDB course ID>"}
```

The backend recalculates the amount from the course record and sends it to Razorpay in paise. The configured currency is `INR`.

## Verify a payment

```http
POST /api/v1/payment/verify
Content-Type: application/json
Cookie: token=<jwt>

{
  "razorpay_order_id": "order_...",
  "razorpay_payment_id": "pay_...",
  "razorpay_signature": "<HMAC signature>"
}
```

Verification is HMAC-SHA256 over:

```text
razorpay_order_id + "|" + razorpay_payment_id
```

Using `RAZORPAY_KEY_SECRET`, with a constant-time comparison for the signature.

## Security rules

- Never trust a client-provided amount or status.
- Only the authenticated purchase owner may verify it.
- Keep payment verification on the server.
- Store the provider order ID and mark a purchase complete only after signature verification.
- Use HTTPS and secure cookies in production.
