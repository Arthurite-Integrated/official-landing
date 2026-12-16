"""Local simulation server for testing POST /festive-claim without AWS."""

import json
import random
import re
import secrets
import string
from http.server import BaseHTTPRequestHandler, HTTPServer

EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
ALPHABET = string.ascii_uppercase + string.digits

PRIZES = [
    {"id": "cash-10k", "name": "₦10,000 Cash Prize", "type": "cash", "remaining": 5, "weight": 30},
    {"id": "hoodie", "name": "Arthurite Company Hoodie", "type": "merch", "remaining": 10, "weight": 50},
    {"id": "cap", "name": "Arthurite Cap & Stickers", "type": "merch", "remaining": 15, "weight": 20},
]
CLAIMED_EMAILS: set[str] = set()


class FestiveLocalHandler(BaseHTTPRequestHandler):
    def _send(self, status: int, payload: dict[str, object]) -> None:
        self.send_response(status)
        self.send_header("content-type", "application/json")
        self.send_header("access-control-allow-origin", "*")
        self.send_header("access-control-allow-methods", "POST,OPTIONS")
        self.send_header("access-control-allow-headers", "content-type")
        self.end_headers()
        self.wfile.write(json.dumps(payload).encode())

    def do_OPTIONS(self) -> None:
        self._send(204, {})

    def do_POST(self) -> None:
        if self.path not in ("/festive-claim", "/api/festive-claim"):
            self._send(404, {"success": False, "error": {"message": "Not found", "type": "not_found"}})
            return

        length = int(self.headers.get("content-length", "0"))
        body = json.loads(self.rfile.read(length) or b"{}")
        email = str(body.get("email", "")).strip().lower()
        name = str(body.get("name") or "").strip() or "Winner"

        if not EMAIL_PATTERN.match(email):
            self._send(400, {"success": False, "error": {"message": "Please provide a valid email address.", "type": "invalid_email"}})
            return

        if email in CLAIMED_EMAILS:
            self._send(409, {"success": False, "error": {"message": "This email has already claimed a festive gift.", "type": "duplicate_claim"}})
            return

        available = [p for p in PRIZES if int(p["remaining"]) > 0]
        if not available:
            self._send(410, {"success": False, "error": {"message": "All festive prizes have been claimed!", "type": "out_of_stock"}})
            return

        chosen = random.choices(available, weights=[int(p["weight"]) for p in available], k=1)[0]
        chosen["remaining"] = int(chosen["remaining"]) - 1
        CLAIMED_EMAILS.add(email)
        code = "FEST-" + "".join(secrets.choice(ALPHABET) for _ in range(5))

        print(f"\n[SIMULATED EMAIL -> {email}] Hi {name}, you won: {chosen['name']}! Claim code: {code}\n")
        self._send(200, {"success": True, "data": {"message": "Your festive gift has been sent to your email!", "prizeType": chosen["type"]}})


if __name__ == "__main__":
    server = HTTPServer(("127.0.0.1", 8000), FestiveLocalHandler)
    print("Festive local API running at http://127.0.0.1:8000 (POST /festive-claim)")
    server.serve_forever()
