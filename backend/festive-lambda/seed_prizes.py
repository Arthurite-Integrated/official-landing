"""Seed initial prizes into the FestivePrizes DynamoDB table."""

import os
import boto3

INITIAL_PRIZES = [
    {"id": "cash-10k", "name": "₦10,000 Cash Prize", "type": "cash", "total_quantity": 5, "remaining_quantity": 5, "weight": 30},
    {"id": "hoodie", "name": "Arthurite Company Hoodie", "type": "merch", "total_quantity": 10, "remaining_quantity": 10, "weight": 50},
    {"id": "tshirt", "name": "Arthurite Festive T-Shirt", "type": "merch", "total_quantity": 15, "remaining_quantity": 15, "weight": 20},
]


def seed() -> None:
    table_name = os.environ.get("PRIZES_TABLE", "FestivePrizes")
    ddb = boto3.client("dynamodb")
    for prize in INITIAL_PRIZES:
        ddb.put_item(
            TableName=table_name,
            Item={
                "id": {"S": str(prize["id"])},
                "name": {"S": str(prize["name"])},
                "type": {"S": str(prize["type"])},
                "total_quantity": {"N": str(prize["total_quantity"])},
                "remaining_quantity": {"N": str(prize["remaining_quantity"])},
                "weight": {"N": str(prize["weight"])},
            },
        )
        print(f"Seeded {prize['id']} ({prize['name']})")


if __name__ == "__main__":
    seed()
