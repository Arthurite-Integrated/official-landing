import json
import os
import random
import re
import secrets
import string
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from typing import Any

import boto3
from botocore.exceptions import ClientError

EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
CLAIM_CODE_ALPHABET = string.ascii_uppercase + string.digits
MAX_DRAW_ATTEMPTS = 3
MAX_REQUESTS_PER_HOUR = 5
RATE_LIMIT_WINDOW_SECONDS = 3600
TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"


def _response(status_code: int, payload: dict[str, Any]) -> dict[str, Any]:
    origin = os.environ.get("FRONTEND_ORIGIN", "*")
    return {
        "statusCode": status_code,
        "headers": {
            "content-type": "application/json",
            "access-control-allow-origin": origin,
            "access-control-allow-methods": "POST,OPTIONS",
            "access-control-allow-headers": "content-type",
        },
        "body": json.dumps(payload),
    }


def _error(status_code: int, message: str, error_type: str) -> dict[str, Any]:
    return _response(status_code, {"success": False, "error": {"message": message, "type": error_type}})


def _is_campaign_active(now: datetime) -> bool:
    start_raw = os.environ.get("CAMPAIGN_START", "")
    end_raw = os.environ.get("CAMPAIGN_END", "")
    if not start_raw or not end_raw:
        return False
    start = datetime.fromisoformat(start_raw.replace("Z", "+00:00"))
    end = datetime.fromisoformat(end_raw.replace("Z", "+00:00"))
    return start <= now <= end


def _verify_captcha(token: str, remote_ip: str) -> bool:
    secret = os.environ.get("CAPTCHA_SECRET_KEY", "")
    if not secret:
        return True
    if not token:
        return False
    data = urllib.parse.urlencode({"secret": secret, "response": token, "remoteip": remote_ip}).encode()
    req = urllib.request.Request(TURNSTILE_VERIFY_URL, data=data, method="POST")
    with urllib.request.urlopen(req, timeout=5) as resp:
        result = json.loads(resp.read().decode())
    return bool(result.get("success"))


def _check_rate_limit(ddb: Any, ip_address: str, now_ts: int) -> bool:
    table_name = os.environ.get("RATE_LIMIT_TABLE", "")
    if not table_name:
        return True
    bucket = f"{ip_address}#{now_ts // RATE_LIMIT_WINDOW_SECONDS}"
    try:
        ddb.update_item(
            TableName=table_name,
            Key={"pk": {"S": bucket}},
            UpdateExpression="ADD request_count :one SET expires_at = if_not_exists(expires_at, :ttl)",
            ConditionExpression="attribute_not_exists(request_count) OR request_count < :limit",
            ExpressionAttributeValues={
                ":one": {"N": "1"},
                ":limit": {"N": str(MAX_REQUESTS_PER_HOUR)},
                ":ttl": {"N": str(now_ts + RATE_LIMIT_WINDOW_SECONDS)},
            },
        )
        return True
    except ClientError as exc:
        if exc.response["Error"]["Code"] == "ConditionalCheckFailedException":
            return False
        raise


def _generate_claim_code() -> str:
    suffix = "".join(secrets.choice(CLAIM_CODE_ALPHABET) for _ in range(5))
    return f"FEST-{suffix}"


def _fetch_available_prizes(ddb: Any, prizes_table: str) -> list[dict[str, Any]]:
    resp = ddb.scan(
        TableName=prizes_table,
        FilterExpression="remaining_quantity > :zero",
        ExpressionAttributeValues={":zero": {"N": "0"}},
    )
    return resp.get("Items", [])


def _send_winner_email(email: str, name: str, prize_name: str, prize_type: str, claim_code: str) -> bool:
    sender = os.environ.get("SENDER_EMAIL", "")
    if not sender:
        return False
    instructions = (
        "Reply to this email with your bank account details to receive your cash prize."
        if prize_type == "cash"
        else "Reply to this email with your preferred size and delivery address for your merch."
    )
    greeting = f"Hi {name}," if name else "Hi there,"
    body_text = (
        f"{greeting}\n\nCongratulations! You won: {prize_name}\n"
        f"Your unique claim code: {claim_code}\n\n"
        f"How to redeem:\n{instructions}\n"
    )
    try:
        ses = boto3.client("ses", region_name=os.environ.get("SES_REGION") or None)
        ses.send_email(
            Source=sender,
            Destination={"ToAddresses": [email]},
            Message={
                "Subject": {"Data": f"Your Arthurite Festive Gift ({claim_code})"},
                "Body": {"Text": {"Data": body_text}},
            },
        )
        return True
    except Exception as exc:  # noqa: BLE001
        print(f"SES email delivery failed for {email}: {exc}")
        return False


def _execute_draw(
    ddb: Any,
    email: str,
    name: str,
    ip_address: str,
    now_iso: str,
) -> tuple[dict[str, Any] | None, dict[str, Any] | None]:
    prizes_table = os.environ["PRIZES_TABLE"]
    claims_table = os.environ["CLAIMS_TABLE"]

    for _ in range(MAX_DRAW_ATTEMPTS):
        prizes = _fetch_available_prizes(ddb, prizes_table)
        if not prizes:
            return None, _error(410, "All festive prizes have been claimed!", "out_of_stock")

        weights = [max(1, int(p["weight"]["N"])) for p in prizes]
        chosen = random.choices(prizes, weights=weights, k=1)[0]
        prize_id = chosen["id"]["S"]
        claim_code = _generate_claim_code()

        try:
            ddb.transact_write_items(
                TransactItems=[
                    {
                        "Put": {
                            "TableName": claims_table,
                            "Item": {
                                "email": {"S": email},
                                "name": {"S": name},
                                "prize_id": {"S": prize_id},
                                "claim_code": {"S": claim_code},
                                "ip_address": {"S": ip_address},
                                "email_sent": {"BOOL": False},
                                "status": {"S": "pending_redemption"},
                                "created_at": {"S": now_iso},
                            },
                            "ConditionExpression": "attribute_not_exists(email)",
                        }
                    },
                    {
                        "Update": {
                            "TableName": prizes_table,
                            "Key": {"id": {"S": prize_id}},
                            "UpdateExpression": "SET remaining_quantity = remaining_quantity - :one",
                            "ConditionExpression": "remaining_quantity > :zero",
                            "ExpressionAttributeValues": {":one": {"N": "1"}, ":zero": {"N": "0"}},
                        }
                    },
                ]
            )
            return {
                "prize_name": chosen["name"]["S"],
                "prize_type": chosen["type"]["S"],
                "claim_code": claim_code,
            }, None
        except ClientError as exc:
            if exc.response["Error"]["Code"] != "TransactionCanceledException":
                raise
            reasons = exc.response.get("CancellationReasons", [])
            if reasons and reasons[0].get("Code") == "ConditionalCheckFailed":
                return None, _error(409, "This email has already claimed a festive gift.", "duplicate_claim")

    return None, _error(503, "High demand right now. Please try again in a moment.", "draw_conflict")


def lambda_handler(event: dict[str, Any], _context: Any) -> dict[str, Any]:
    method = event.get("requestContext", {}).get("http", {}).get("method") or event.get("httpMethod", "POST")
    if method == "OPTIONS":
        return _response(204, {})

    now = datetime.now(timezone.utc)
    if not _is_campaign_active(now):
        return _error(403, "The festive gift campaign is not currently active.", "campaign_inactive")

    try:
        body = json.loads(event.get("body") or "{}")
    except json.JSONDecodeError:
        return _error(400, "Invalid JSON request body.", "invalid_json")

    email = str(body.get("email", "")).strip().lower()
    name = str(body.get("name") or "").strip()
    captcha_token = str(body.get("captchaToken") or body.get("captcha_token") or "")
    ip_address = event.get("requestContext", {}).get("http", {}).get("sourceIp") or "unknown"

    if not EMAIL_PATTERN.match(email):
        return _error(400, "Please provide a valid email address.", "invalid_email")

    ddb = boto3.client("dynamodb")
    if not _check_rate_limit(ddb, ip_address, int(now.timestamp())):
        return _error(429, "Too many requests. Please try again later.", "rate_limited")

    if not _verify_captcha(captcha_token, ip_address):
        return _error(400, "Bot verification failed. Please try again.", "captcha_failed")

    win, err_response = _execute_draw(ddb, email, name, ip_address, now.isoformat())
    if err_response is not None or win is None:
        return err_response or _error(500, "Unable to process claim.", "internal_error")

    email_sent = _send_winner_email(email, name, win["prize_name"], win["prize_type"], win["claim_code"])
    if email_sent:
        ddb.update_item(
            TableName=os.environ["CLAIMS_TABLE"],
            Key={"email": {"S": email}},
            UpdateExpression="SET email_sent = :sent",
            ExpressionAttributeValues={":sent": {"BOOL": True}},
        )

    return _response(
        200,
        {
            "success": True,
            "data": {
                "message": "Your festive gift has been sent to your email!",
                "prizeType": win["prize_type"],
            },
        },
    )
