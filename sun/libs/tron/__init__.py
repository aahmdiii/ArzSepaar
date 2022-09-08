from decimal import Decimal
from typing import Tuple, Literal

from bip_utils import (  # type: ignore
    Bip39MnemonicGenerator,
    Bip39SeedGenerator,
    Bip39WordsNum,
    Bip44,
    Bip44Changes,
    Bip44Coins,
)
from tronpy import Tron as TronPy  # type: ignore
from tronpy.keys import PrivateKey, keccak256  # type: ignore
from tronpy.providers import HTTPProvider  # type: ignore
from tronpy.tron import Contract, TransactionBuilder  # type: ignore

CONTRACT_ADDRESSES: dict = {"tether": "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t"}

CONTRACT_ADDRESSES_REVERSED: dict = {
    v: k for k, v in CONTRACT_ADDRESSES.items()
}


class Tron:
    network: Literal["mainnet", "nile"] | None

    def __init__(
        self,
        api_key: str,
        network: Literal["mainnet", "nile"] = 'mainnet'
    ):
        """
        Constructor of Tron network pythonic API
        :param api_key: api key to [www.trongrid.io]
        """
        self.client = TronPy(HTTPProvider(api_key=api_key), network=network)

    def get_block(self, block_id_or_number: str | int) -> dict:
        """
        Get block by block id
        :param block_id_or_number: block hash id (str) or number (int)
        :return: block properties
        """
        return self.client.get_block(block_id_or_number)

    def get_latest_block(self) -> dict:
        """
        Get the latest block in network
        :return: block properties
        """
        return self.client.get_block()

    def send_transaction(
        self,
        private_key: str,
        from_address: str,
        to_address: str,
        value: int,
        contract: str | None = None,
    ) -> str:
        """
        Send transaction from a wallet to another one in Tron network
        :param private_key: source wallet private key
        :param from_address: source wallet public key/address
        :param to_address: destination wallet public key/address
        :param value: (transaction value + fee)
        :param contract: token title if it is supposed to be on tokens instead
        of trx
        :return: transaction tx
        """

        private_key_obj = PrivateKey.fromhex(private_key)

        if contract is None:
            partial_transaction = self._create_trx_transfer(
                from_address, to_address, value
            )
        else:
            partial_transaction = self._create_contract_transfer(
                from_address, to_address, value, contract
            )

        txn = partial_transaction.build().sign(private_key_obj).broadcast()

        return txn["txid"]

    def _create_trx_transfer(
        self, from_address: str, to_address: str, value: int
    ) -> TransactionBuilder:
        """
        Create partial TransactionBuilder for regular trx transfers
        :param from_address: source wallet public key/address
        :param to_address: destination wallet public key/address
        :param value: (transaction value + fee)
        :return: partial transaction builder
        """
        return self.client.trx.transfer(from_address, to_address, value)

    def _create_contract_transfer(
        self, from_address: str, to_address: str, value: int, contract: str
    ) -> TransactionBuilder:
        """
        Create partial TransactionBuilder for regular token transfers
        :param from_address: source wallet public key/address
        :param to_address: destination wallet public key/address
        :param value: (transaction value + fee)
        :param contract: token title if it is supposed to be on tokens instead
        of trx
        :return:
        """
        contract_address = CONTRACT_ADDRESSES.get(contract.lower())
        if contract_address is None:
            raise Exception("token is not supported!")

        contract_obj: Contract = self.client.get_contract(contract_address)
        return contract_obj.functions.transfer(to_address, value).with_owner(
            from_address
        )

    def create_new_wallet(self) -> dict:
        wallet = self._get_new_wallet_with_mnemonic()
        mnemonic, private_key, public_key = (
            wallet["mnemonic"],
            wallet["private_key"],
            wallet["public_key"],
        )

        return {
            "private_key": private_key,
            "address": public_key,
        }

    def get_balance(self, public_key: str) -> Decimal:
        """
        Get account balance
        :param public_key:
        :return: account balance
        """
        return self.client.get_account_balance(public_key)

    def parse_contract_transaction(
        self, txn_id: str
    ) -> Tuple[bool, (list[dict] | None)]:
        """
        Parse contract transaction from tx id
        :param txn_id: block tx id
        :return:
        """
        txn_info = self.client.get_transaction_info(txn_id)
        is_parsed_successfully: bool = False
        result: list | None = None

        # not supported token
        if txn_info["contract_address"] not in CONTRACT_ADDRESSES_REVERSED:
            return is_parsed_successfully, result

        target_event = "Transfer(address,address,uint256)"
        event_hash = keccak256(target_event.encode()).hex()

        result = []
        for log in txn_info.get("log", []):

            if log["topics"][0] == event_hash:
                from_addr = self.client.to_base58check_address(
                    "41" + log["topics"][1][-40:]
                )
                to_addr = self.client.to_base58check_address(
                    "41" + log["topics"][2][-40:]
                )

                amount = int(log["data"], 16)
                result.append(
                    {
                        "owner_address": from_addr,
                        "to_address": to_addr,
                        "amount": amount,
                        "coin": CONTRACT_ADDRESSES_REVERSED[
                            txn_info["contract_address"]
                        ],
                    }
                )

        is_parsed_successfully = True
        return is_parsed_successfully, result

    def get_latest_block_id(self) -> int:
        return self.client.get_latest_block_number()

    @staticmethod
    def _get_new_wallet_with_mnemonic() -> dict:
        """
        Generates random private key
        :return: dictionary containing mnemonic, private key and public key
        """
        mnemonic = Bip39MnemonicGenerator().FromWordsNumber(
            Bip39WordsNum.WORDS_NUM_12
        )

        # Generate seed from mnemonic
        seed_bytes = Bip39SeedGenerator(mnemonic).Generate()

        # Construct from seed
        bip44_mst_ctx = Bip44.FromSeed(seed_bytes, Bip44Coins.TRON)

        # Generate BIP44 account keys: m/44'/0'/0'
        bip44_acc_ctx = bip44_mst_ctx.Purpose().Coin().Account(0)
        # Generate BIP44 chain keys: m/44'/0'/0'/0
        bip44_chg_ctx = bip44_acc_ctx.Change(Bip44Changes.CHAIN_EXT)

        # get address details
        bip44_addr_ctx = bip44_chg_ctx.AddressIndex(0)
        # bip44_addr_ctx = bip44_mst_ctx.AddressIndex(0)

        return {
            "mnemonic": mnemonic.ToList(),
            "private_key": str(bip44_addr_ctx.PrivateKey().Raw()),
            "public_key": str(bip44_addr_ctx.PublicKey().ToAddress()),
        }
