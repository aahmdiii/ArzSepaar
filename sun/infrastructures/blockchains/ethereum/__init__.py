import json

from eth_abi import decode_abi
from eth_account.datastructures import SignedTransaction
from eth_account.signers.local import LocalAccount
from eth_typing import ChecksumAddress, HexStr
from hexbytes import HexBytes
from web3 import Web3
from web3.contract import Contract, ContractFunction
from web3.middleware import geth_poa_middleware
from web3.types import Wei, TxData

from sun.entities import BlockchainAdapterInterface, Wallet, Block, HashedTransaction

CONTRACT_ADDRESSES: dict = {
    "USDT": "0xdAC17F958D2ee523a2206206994597C13D831ec7",
}
CONTRACT_ADDRESSES_REVERSED: dict = {
    v: k for k, v in CONTRACT_ADDRESSES.items()
}


class EthereumAdapter(BlockchainAdapterInterface):
    w3: Web3
    chain_id: int = 56
    abi: str = json.dumps([
        {
            "constant": False,
            "inputs": [
                {
                    "internalType": "address",
                    "name": "recipient",
                    "type": "address"
                },
                {
                    "internalType": "uint256",
                    "name": "amount",
                    "type": "uint256"
                }
            ],
            "name": "transfer",
            "outputs": [
                {
                    "internalType": "bool",
                    "name": "",
                    "type": "bool"
                }
            ],
            "payable": False,
            "stateMutability": "nonpayable",
            "type": "function"
        }
    ])

    def __init__(self, url: str, chain_id: int = 56):
        self.w3 = Web3(Web3.HTTPProvider(url))
        self.w3.middleware_onion.inject(geth_poa_middleware, layer=0)
        self.chain_id = chain_id

    def gen_wallet(self) -> Wallet:
        account: LocalAccount = self.w3.eth.account.create()
        wallet = Wallet()
        wallet.address = account.address
        wallet.private_key = self.w3.toHex(account.privateKey)
        return wallet

    def get_height(self) -> int:
        block_number = self.w3.eth.block_number
        return block_number

    def get_block(self, *, height: int = None) -> Block:
        if not height:
            height = self.get_height()

        raw_block = self.w3.eth.get_block(height, full_transactions=True)
        block_timestamp_ms = raw_block["timestamp"]
        block_timestamp = block_timestamp_ms
        transactions = []
        for transaction in raw_block["transactions"]:
            tx = self._parse_transaction(transaction)
            if not tx:
                continue
            transactions.append(tx)

        block = Block()
        block.height = raw_block["number"]
        block.time = block_timestamp
        block.transactions = transactions

        return block

    def send_tx(self, *, priv_key: str, sender: str, receiver: str, amount: int, coin: str = "",
                memo: int = None) -> str:
        account: LocalAccount = self.w3.eth.account.privateKeyToAccount(priv_key)
        gas_price = self.w3.eth.gas_price
        tx_dict: dict = {
            "nonce": self.w3.eth.get_transaction_count(account.address),
            "gasPrice": gas_price,
            "from": account.address,
            "chainId": self.chain_id

            ,
        }

        if not coin or coin == "BNB":
            tx_dict |= {
                "to": receiver,
                "value": amount,
                "data": b"",
            }
            gas = 21000
            tx_dict["gas"] = gas
            tx_dict["value"] = amount - (gas * gas_price)
        else:
            contract_addresses = CONTRACT_ADDRESSES[coin]
            tx_dict = self._generate_contract_tx_dict(
                account=account,
                to=receiver,
                value=amount,
                contract_address=contract_addresses,
            )
            gas: Wei = self.w3.eth.estimate_gas(tx_dict)
            tx_dict["gas"] = gas

        tx_signed: SignedTransaction = self.w3.eth.account.sign_transaction(tx_dict, account.privateKey)

        tx: HexBytes = self.w3.eth.send_raw_transaction(tx_signed.rawTransaction)
        tx_hash: HexStr = self.w3.toHex(tx)

        return str(tx_hash)

    def _parse_transaction(self, transaction: TxData) -> HashedTransaction | None:
        hash_ = self.w3.toHex(transaction["hash"])
        if transaction["input"] == "0x":
            return {
                "hash": hash_,
                "sender": Web3.toChecksumAddress(transaction["from"]),
                "receiver": Web3.toChecksumAddress(transaction['to']),
                "amount": transaction['value'],
                "coin": "ETH",
            }

        data = transaction["input"]
        contract_address = transaction['to']
        if contract_address not in CONTRACT_ADDRESSES.values():
            return

        if data[0:10] != '0xa9059cbb':
            return

        # first 10 characters are the method ID, but we only need arguments
        args = data[10:]

        # if address start with 41, we have to remove it to prevent padding error
        if "41" == args[22:24]:
            args = args.replace('41', '00', 1)

        args_bytes = bytes.fromhex(args)
        types = ['address', 'uint256']
        to, amount = decode_abi(types, args_bytes)

        return {
            "hash": hash_,
            'sender': Web3.toChecksumAddress(transaction["from"]),
            'receiver': Web3.toChecksumAddress(to),
            'amount': amount,
            "coin": CONTRACT_ADDRESSES_REVERSED[contract_address],
        }

    def _generate_contract_tx_dict(self, account: LocalAccount, to: str, value: int, contract_address: str) -> dict:
        contract_address: ChecksumAddress = self.w3.toChecksumAddress(contract_address)
        contract: Contract = self.w3.eth.contract(address=contract_address, abi=self.abi)

        transfer_func: ContractFunction = contract.functions.transfer(
            to,
            value,
        )

        return transfer_func.buildTransaction({
            "nonce": self.w3.eth.get_transaction_count(account.address),
            "gasPrice": self.w3.eth.gas_price,
            "from": account.address,
            "chainId": 5,
        })

    def get_fee(self, token: str = None) -> int:
        gas_price = self.w3.eth.gas_price
        if not token or token == "ETH":
            return 21000 * gas_price
        return 154000 * gas_price

    def get_balance(self, address: str) -> int:
        balance = self.w3.eth.getBalance(address)
        return balance
