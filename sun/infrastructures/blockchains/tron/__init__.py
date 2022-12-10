from typing import Literal

from bip_utils import (  # type: ignore
    Bip39MnemonicGenerator,
    Bip39SeedGenerator,
    Bip39WordsNum,
    Bip44,
    Bip44Changes,
    Bip44Coins,
)
from tronpy import Tron as TronPy  # type: ignore
from tronpy.abi import trx_abi
from tronpy.keys import PrivateKey, keccak256, to_base58check_address  # type: ignore
from tronpy.providers import HTTPProvider  # type: ignore
from tronpy.tron import Contract, TransactionBuilder  # type: ignore

from sun.entities import BlockchainAdapterInterface, Block, Wallet, HashedTransaction

CONTRACT_ADDRESSES: dict = {"USDT": "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t"}
CONTRACT_ADDRESSES_REVERSED: dict = {
    v: k for k, v in CONTRACT_ADDRESSES.items()
}


class TronAdapter(BlockchainAdapterInterface):
    def __init__(
            self,
            api_key: str,
            network: Literal["mainnet", "nile"] = 'mainnet'
    ):
        self.client = TronPy(HTTPProvider(api_key=api_key), network=network)

    def gen_wallet(self):
        mnemonic = Bip39MnemonicGenerator().FromWordsNumber(
            words_num=Bip39WordsNum.WORDS_NUM_12,
        )

        # Generate seed from mnemonic
        seed_bytes = Bip39SeedGenerator(mnemonic=mnemonic).Generate()

        # Construct from seed
        bip44_mst_ctx = Bip44.FromSeed(
            seed_bytes=seed_bytes,
            coin_type=Bip44Coins.TRON,
        )

        # Generate BIP44 account keys: m/44'/0'/0'
        bip44_acc_ctx = bip44_mst_ctx.Purpose().Coin().Account(0)
        # Generate BIP44 chain keys: m/44'/0'/0'/0
        bip44_chg_ctx = bip44_acc_ctx.Change(change_type=Bip44Changes.CHAIN_EXT)

        # get address details
        bip44_addr_ctx = bip44_chg_ctx.AddressIndex(0)
        # bip44_addr_ctx = bip44_mst_ctx.AddressIndex(0)

        wallet = Wallet()
        wallet.private_key = str(bip44_addr_ctx.PrivateKey().Raw())
        wallet.address = str(bip44_addr_ctx.PublicKey().ToAddress())

        return wallet

    def get_height(self) -> int:
        return self.client.get_latest_block_number()

    def get_block(self, *, height=None):
        raw_block = self.client.get_block(id_or_num=height)
        block_timestamp_ms = raw_block["block_header"]["raw_data"]["timestamp"]
        block_timestamp = block_timestamp_ms / 1000
        transactions = []
        for transaction in raw_block["transactions"]:
            tx = self._parse_transaction(transaction)
            if not tx:
                continue
            transactions.append(tx)

        block = Block()
        block.height = raw_block["block_header"]["raw_data"]["number"]
        block.time = block_timestamp
        block.transactions = transactions

        return block

    def send_tx(self, *, priv_key, sender, receiver, amount, coin=None, memo: int = None):
        private_key_obj = PrivateKey.fromhex(hex_str=priv_key)

        if not coin or coin == "TRX":
            partial_transaction = self._create_trx_transfer(
                sender=sender,
                receiver=receiver,
                amount=amount,
            )
        else:
            partial_transaction = self._create_contract_transfer(
                sender=sender,
                receiver=receiver,
                amount=amount,
                token=coin,
            )

        txn = partial_transaction.build().sign(private_key_obj).broadcast()

        tx_hash = txn["txid"]

        return tx_hash

    def _create_trx_transfer(
            self,
            sender: str,
            receiver: str,
            amount: int,
    ) -> TransactionBuilder:
        tx = self.client.trx.transfer(
            from_=sender,
            to=receiver,
            amount=amount,
        )

        return tx

    def _create_contract_transfer(
            self,
            sender: str,
            receiver: str,
            amount: int,
            token: str,
    ) -> TransactionBuilder:
        contract_address = CONTRACT_ADDRESSES.get(token)
        if contract_address is None:
            raise Exception("token is not supported!")

        contract_obj: Contract = self.client.get_contract(addr=contract_address)
        tx = contract_obj \
            .functions \
            .transfer(receiver, amount) \
            .with_owner(sender)

        return tx

    @staticmethod
    def _parse_transaction(transaction: dict) -> HashedTransaction | None:
        ret = transaction["ret"][0]["contractRet"]
        if ret != "SUCCESS":
            return

        contract = transaction['raw_data']['contract'][0]
        if contract["type"] not in ("TransferContract", 'TriggerSmartContract'):
            return

        hash_ = transaction["txID"]
        value = contract["parameter"]["value"]
        if "to_address" in value:  # If it's TRX
            return {
                "hash": hash_,
                "sender": value["owner_address"],
                "receiver": value['to_address'],
                "amount": value['amount'],
                "coin": "TRX",
            }

        data = value["data"]
        contract_address = value['contract_address']
        if contract_address not in CONTRACT_ADDRESSES.values():
            return

        # first 8 characters are the method ID, but we only need arguments
        args = data[8:]

        # if address start with 41, we have to remove it to prevent padding error
        if "41" == args[22:24]:
            args = args.replace('41', '00', 1)

        args_bytes = bytes.fromhex(args)
        types = ['address', 'uint256']
        to, amount = trx_abi.decode_abi(types, args_bytes)

        return {
            "hash": hash_,
            'sender': value["owner_address"],
            'receiver': to,
            'amount': amount,
            "coin": CONTRACT_ADDRESSES_REVERSED[contract_address],
        }

    def get_fee(self, token: str = None) -> int:
        if not token or token == "TRX":
            return 100000
        return 4000000

    def get_balance(self, address: str) -> int:
        try:
            balance = self.client.get_account_balance(address)
            return int(balance*1000000)
        except:
            raise Exception('Adress not found..!')
