import datetime

import requests
import decimal


class CryptoAPIHandler:

    def __init__(self, api_url: str,
                 network_name: str, ):
        self.api_url = api_url
        self.network_name = network_name

    def add_transaction(self, amount: decimal, sender: str, receiver: str, transaction_hash: str):
        network_get_url = f'{self.api_url}/_api/networks/?name={self.network_name}'
        network_result = requests.get(network_get_url)

        body = {
            "sender": sender,
            "receiver": receiver,
            "amount": amount,
            "transaction_hash": transaction_hash,
            "type": 1,
            "block_date": "2022-08-29T16:18:20.761000Z",
            "network": network_result.json()["results"][0]["id"],
        }
        result = requests.post(self.api_url + "/_api/transactions/", body)

        if result.status_code == 201:
            return result.json()
        raise Exception("fail")

    def get_wallet(self, address: str) -> dict | None:
        url = f'{self.api_url}/_api/orders/?address={address}'
        result = requests.get(url)

        if result.status_code == 200:
            return result.json()["results"]
        return None
