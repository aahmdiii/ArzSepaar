import requests
import decimal
from .transaction_repository import TransactionRepository
from .crypto_api_handlers import CryptoAPIHandler


class BlockchainAPIHandler:
    tx_repository: TransactionRepository
    crypto_api_handler: CryptoAPIHandler
    is_native: bool
    bank_address: str
    bank_pk: str
    fee_amount: decimal
    binanace_wallet_address: decimal

    def __init__(self,
                 api_url: str,
                 transactions_redis_uri: str,
                 crypto_api_url: str,
                 is_native: bool,
                 bank_address: str,
                 bank_pk: str,
                 fee_amount: decimal,
                 binanace_wallet_address: decimal,
                 contract_address: str,
                 network_name: str,
                 ):
        self.api_url = api_url
        self.tx_repository: TransactionRepository = TransactionRepository(
            transactions_redis_uri=transactions_redis_uri
        )
        self.crypto_api_handler: CryptoAPIHandler = CryptoAPIHandler(
            api_url=crypto_api_url,
            network_name=network_name
        )
        self.is_native = is_native
        self.bank_address = bank_address
        self.bank_pk = bank_pk
        self.fee_amount = fee_amount
        self.binanace_wallet_address = binanace_wallet_address
        self.contract_address = contract_address

    def transfer_request(self, value: decimal, from_address: str, to_address: str, private_key: str,
                         contract: str = None):
        body = {
            "private_key": private_key,
            "from_address": from_address,
            "to_address": to_address,
            "value": value
        }
        if contract is not None:
            body['contract'] = contract

        result = requests.post(self.api_url + "/transactions/", body)

        if result.status_code == 200:
            return result.json()
        print(result)
        # raise Exception("fail")

    def transaction_sender(self):
        try:
            print('check')
            while True:
                # sleep(1)
                try:
                    tx = self.tx_repository.get_active_transactions()
                    if not tx:
                        continue
                    if self.is_native or 'charged' in tx:
                        # print(tx)
                        wallet = self.crypto_api_handler.get_wallet(tx["to_address"])
                        if not wallet:
                            continue
                        result = self.transfer_request(
                            value=tx['value'],
                            from_address=tx['to_address'],
                            to_address=self.binanace_wallet_address,
                            private_key=wallet[0]['private_key'],
                            contract=self.contract_address
                        )
                        self.tx_repository.remove_transactions(tx['txId'])
                    else:  # it's token and charge wallet from tx fee
                        charge_result = self.transfer_request(
                            value=self.fee_amount,
                            from_address=self.bank_address,
                            to_address=tx['to_address'],
                            private_key=self.bank_pk,
                        )
                        # if 'txId' in charge_result:
                        tx['charged'] = True
                        self.tx_repository.set_active_transactions(tx)
                except Exception as e:
                    print(e)
        except BaseException as e:
            print(e)
