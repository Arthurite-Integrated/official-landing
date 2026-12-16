import json
import os
import sys
import unittest
from pathlib import Path
from types import ModuleType
from unittest.mock import MagicMock, patch

if "botocore" not in sys.modules:
    class ClientError(Exception):
        def __init__(self, error_response: dict[str, object], operation_name: str) -> None:
            super().__init__(operation_name)
            self.response = error_response

    botocore_mod = ModuleType("botocore")
    botocore_exc = ModuleType("botocore.exceptions")
    botocore_exc.ClientError = ClientError  # type: ignore[attr-defined]
    sys.modules["botocore"] = botocore_mod
    sys.modules["botocore.exceptions"] = botocore_exc
else:
    from botocore.exceptions import ClientError

sys.path.insert(0, str(Path(__file__).parent))

if "boto3" not in sys.modules:
    boto3_stub = ModuleType("boto3")
    boto3_stub.client = MagicMock()  # type: ignore[attr-defined]
    sys.modules["boto3"] = boto3_stub

import handler  # noqa: E402


class FestiveLambdaTests(unittest.TestCase):
    def setUp(self) -> None:
        os.environ.update(
            {
                "CAMPAIGN_START": "2020-01-01T00:00:00Z",
                "CAMPAIGN_END": "2099-12-31T23:59:59Z",
                "PRIZES_TABLE": "FestivePrizes",
                "CLAIMS_TABLE": "FestiveClaims",
                "RATE_LIMIT_TABLE": "",
                "CAPTCHA_SECRET_KEY": "",
                "SENDER_EMAIL": "gifts@arthurite.com",
            }
        )

    def _event(self, body: dict[str, str]) -> dict[str, object]:
        return {
            "requestContext": {"http": {"method": "POST", "sourceIp": "1.2.3.4"}},
            "body": json.dumps(body),
        }

    def test_rejects_invalid_email(self) -> None:
        resp = handler.lambda_handler(self._event({"email": "not-an-email"}), None)
        self.assertEqual(resp["statusCode"], 400)

    @patch.object(handler.boto3, "client")
    def test_returns_409_on_duplicate_email(self, mock_client: MagicMock) -> None:
        ddb = MagicMock()
        ddb.scan.return_value = {
            "Items": [{"id": {"S": "p1"}, "name": {"S": "Hoodie"}, "type": {"S": "merch"}, "weight": {"N": "10"}}]
        }
        ddb.transact_write_items.side_effect = ClientError(
            {
                "Error": {"Code": "TransactionCanceledException", "Message": "Canceled"},
                "CancellationReasons": [{"Code": "ConditionalCheckFailed"}, {"Code": "None"}],
            },
            "TransactWriteItems",
        )
        mock_client.return_value = ddb

        resp = handler.lambda_handler(self._event({"email": "ada@example.com"}), None)
        self.assertEqual(resp["statusCode"], 409)

    @patch.object(handler.boto3, "client")
    def test_claims_prize_and_sends_email(self, mock_client: MagicMock) -> None:
        ddb = MagicMock()
        ddb.scan.return_value = {
            "Items": [{"id": {"S": "p1"}, "name": {"S": "Company Hoodie"}, "type": {"S": "merch"}, "weight": {"N": "10"}}]
        }
        ses = MagicMock()
        mock_client.side_effect = lambda service, **_kwargs: ddb if service == "dynamodb" else ses

        resp = handler.lambda_handler(self._event({"email": "Ada@Example.com", "name": "Ada"}), None)
        body = json.loads(resp["body"])

        self.assertEqual(resp["statusCode"], 200)
        self.assertTrue(body["success"])
        self.assertEqual(body["data"]["prizeType"], "merch")
        ddb.transact_write_items.assert_called_once()
        ses.send_email.assert_called_once()

    @patch.object(handler.boto3, "client")
    def test_returns_410_when_no_prizes_remain(self, mock_client: MagicMock) -> None:
        ddb = MagicMock()
        ddb.scan.return_value = {"Items": []}
        mock_client.return_value = ddb

        resp = handler.lambda_handler(self._event({"email": "ada@example.com"}), None)
        self.assertEqual(resp["statusCode"], 410)


if __name__ == "__main__":
    unittest.main()
