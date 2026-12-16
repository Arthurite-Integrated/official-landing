# Festive Gift Hunt — AWS Lambda + DynamoDB Setup Guide

Plain Python 3.11+ Lambda handler (`handler.py`) using `boto3` (included in the AWS Lambda Python runtime) and DynamoDB transactions.

---

## 1. Create the 3 DynamoDB Tables (On-Demand / PAY_PER_REQUEST)

1. **`FestivePrizes`** — Partition key: `id` (`String`)
2. **`FestiveClaims`** — Partition key: `email` (`String`) _(enforces 1 claim per email)_
3. **`FestiveRateLimits`** — Partition key: `pk` (`String`), then enable **TTL** on attribute `expires_at`

Seed initial prizes:

```sh
PRIZES_TABLE=FestivePrizes python backend/festive-lambda/seed_prizes.py
```

---

## 2. Verify Sender Email in Amazon SES

- In **Amazon SES**, verify your `SENDER_EMAIL` (e.g. `gifts@arthuriteintegrated.com` or your domain).
- If your SES account is still in the sandbox, request production access (otherwise SES can only send to verified addresses).

---

## 3. Deploy the Python Lambda

1. Zip `handler.py` (no `pip install` needed — `boto3` is built into AWS Lambda):
   ```sh
   cd backend/festive-lambda
   zip function.zip handler.py
   ```
2. Create a **Python 3.12** (or 3.11/3.13) Lambda function with handler `handler.lambda_handler`.
3. Attach an IAM policy allowing:
   - `dynamodb:Scan`, `dynamodb:UpdateItem`, `dynamodb:PutItem` on `FestivePrizes`, `FestiveClaims`, and `FestiveRateLimits`
   - `ses:SendEmail` on your verified SES identity
4. Set **Environment Variables** on the Lambda:
   - `CAMPAIGN_START`: `2026-12-01T00:00:00Z`
   - `CAMPAIGN_END`: `2027-01-05T23:59:59Z`
   - `PRIZES_TABLE`: `FestivePrizes`
   - `CLAIMS_TABLE`: `FestiveClaims`
   - `RATE_LIMIT_TABLE`: `FestiveRateLimits`
   - `FRONTEND_ORIGIN`: `https://your-production-domain.com`
   - `SENDER_EMAIL`: `gifts@arthuriteintegrated.com`
   - `SES_REGION`: _(optional, e.g. `us-east-1` if SES is in a different region)_
   - `CAPTCHA_SECRET_KEY`: _(optional Cloudflare Turnstile secret; leave empty to skip)_

---

## 4. Expose the Endpoint

- **Option A (Simplest): Lambda Function URL** with `Auth type: NONE` and **Function URL CORS disabled** (so `handler.py` handles `OPTIONS` and `Access-Control-Allow-Origin` itself without duplicate headers).
- **Option B: API Gateway HTTP API** with route `POST /festive-claim` (and `OPTIONS /festive-claim`) pointing to the Lambda.
  - Note: The frontend calls `${VITE_API_BASE_URL}/festive-claim`, so set `VITE_API_BASE_URL` in your frontend build environment to the base URL (no trailing slash).
