class Block:
    time: int
    height: int
    transactions: list


class Wallet:
    private_key: str
    address: str


class BlockchainRepository:
    def gen_wallet(self) -> Wallet:
        ...

    def get_height(self) -> int:
        ...

    def get_block(self, *, height: int = None) -> Block:
        ...

    def send_tx(self, *, priv_key: str, from_: str, to: str, amount: int, token: str = None) -> str:
        ...
