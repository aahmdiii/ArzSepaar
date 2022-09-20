import requests


class WalletRepository:
    def __init__(
            self,
            crypto_api_url: str

    ):
        self.crypto_api_url = crypto_api_url

    def get_active_wallets(self) -> set | None:
        url = f'{self.crypto_api_url}/_api/orders/?network__name=Bitcoin'
        wallet_result = requests.get(url)
        if not wallet_result.ok:
            raise Exception(str(wallet_result.content))

        wallets = {w["address"] for w in wallet_result.json()["results"]}
        return wallets

    def dispose(self):
        pass
