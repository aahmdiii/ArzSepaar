from sun.entities import Block, Transaction, TimedTransaction
from sun.infrastructures.networks.http import HTTPError
from sun.infrastructures.networks.rest import Rest


class BlockNotFound(Exception):
    pass


class AddressNotFound(Exception):
    pass


class BlockchainAdapter:
    def __init__(self, api_url: str):
        self.rest = Rest(base_url=api_url)

    def get_height(self) -> int:
        result = self.rest.get(url="/height/")
        return result["height"]

    def get_block(self, height: int) -> Block:
        try:
            result = self.rest.get(url=f"/block/?height={height}")
        except HTTPError as e:
            if e.errno == 444:
                raise BlockNotFound() from e
            if e.errno == 445:
                raise BlockNotValidated() from e
            raise e
        block = Block(dict_=result)

        return block

    def send_transaction(self, priv_key: str, transaction: dict) -> dict:
        data = dict(transaction) | {"private_key": priv_key}
        result = self.rest.post(url="/transaction/", data=data)

        return result

    def get_balance(self, address: str) -> int:
        result = self.rest.get(url=f"/balance/?address={address}")
        return result['balance']

    def get_transaction(self, address: str) -> list[TimedTransaction]:
        result = self.rest.get(url=f"/transaction/?address={address}")
        return list(result)


class BlockNotValidated(Exception):
    pass
