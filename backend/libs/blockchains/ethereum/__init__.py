import json
import math
from asyncio import (
    sleep,
)
from typing import (
    TYPE_CHECKING,
)

from eth_abi.abi import (
    decode,
)
from eth_account.signers.local import (
    LocalAccount,
)
from requests import (
    HTTPError as RequestsHttpError,
)
from typing_extensions import (
    Self,
)
from web3 import (
    Web3,
)
from web3.exceptions import (
    BlockNotFound,
    InvalidTransaction,
    Web3RPCError,
)
from web3.middleware import (
    ExtraDataToPOAMiddleware,
)
from web3.types import (
    TxData,
    Wei,
)
from eth_account.datastructures import SignedTransaction


if TYPE_CHECKING:
    from eth_typing import ChecksumAddress, HexStr
    from hexbytes import HexBytes
    from web3.contract import Contract
    from web3.contract.contract import ContractFunction

from backend.types import (
    Block,
    BlockchainAdapterInterface,
    BlockTransaction,
    HashedTransaction,
    HeightTransaction,
    TimedTransaction,
    Wallet,
)
from backend.types.exceptions import (
    BlockChainError,
    BlockNotFoundError,
    InsufficientBalanceError,
    InvalidAddress,
    NetworkError,
    NowNodesError,
)

from backend.libs.networks.http import (
    HTTPError,
)
from backend.libs.networks.rest import (
    Rest,
)

CONTRACT_ADDRESSES: dict = {
    "ETH": {
        "USDTERC20": "0xdAC17F958D2ee523a2206206994597C13D831ec7",
        "USDCERC20": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
        "DAIERC20": "0x6B175474E89094C44Da98b954EedeAC495271d0F",
        "KTY": "0x9c5cecd3bC1a2bF50Ad853e7A64F87fa3E30E84e",
    },
    "BNB": {
        "BUSDBEP20": "0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56",
        "USDTBEP20": "0x55d398326f99059fF775485246999027B3197955",
        "USDCBEP20": "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d",
        "DAIBEP20": "0x1AF3F329e8BE154074D8769D1FFa4eE058B1DBc3",
        "KTY": "0x9c5cecd3bC1a2bF50Ad853e7A64F87fa3E30E84e",
    },
}


class EthereumAdapter(BlockchainAdapterInterface):
    network: str
    CONTRACT_ADDRESSES_REVERSED: dict
    binance_abi: str = json.dumps(
        [
            {
                "name": "execute",
                "type": "function",
                "inputs": [
                    {
                        "name": "to",
                        "type": "address",
                        "internalType": "address"
                    },
                    {
                        "name": "value",
                        "type": "uint256",
                        "internalType": "uint256"
                    },
                    {
                        "name": "data",
                        "type": "bytes",
                        "internalType": "bytes"
                    }
                ],
                "outputs": [
                    {
                        "name": "",
                        "type": "bytes",
                        "internalType": "bytes"
                    }
                ],
                "stateMutability": "payable"
            },
            {
                "name": "executeBatch",
                "type": "function",
                "inputs": [
                    {
                        "name": "data",
                        "type": "tuple[]",
                        "components": [
                            {
                                "name": "to",
                                "type": "address",
                                "internalType": "address"
                            },
                            {
                                "name": "value",
                                "type": "uint256",
                                "internalType": "uint256"
                            },
                            {
                                "name": "data",
                                "type": "bytes",
                                "internalType": "bytes"
                            }
                        ],
                        "internalType": "struct Core.Call[]"
                    }
                ],
                "outputs": [],
                "stateMutability": "payable"
            }
        ]
    )

    w3: Web3
    chain_id: int = 56
    abi: str = json.dumps(
        [
            {
                "constant": False,
                "inputs": [
                    {
                        "internalType": "address",
                        "name": "recipient",
                        "type": "address",
                    },
                    {
                        "internalType": "uint256",
                        "name": "amount",
                        "type": "uint256",
                    },
                ],
                "name": "transfer",
                "outputs": [
                    {"internalType": "bool", "name": "", "type": "bool"},
                ],
                "payable": False,
                "stateMutability": "nonpayable",
                "type": "function",
            },
            {
                "constant": False,
                "inputs": [
                    {
                        "internalType": "address",
                        "name": "recipient",
                        "type": "address",
                    },
                ],
                "name": "balanceOf",
                "outputs": [
                    {
                        "internalType": "uint256",
                        "name": "amount",
                        "type": "uint256",
                    },
                ],
                "payable": False,
                "stateMutability": "view",
                "type": "function",
            },
        ],
    )

    def __init__(
            self: Self,
            rpc_url: str,
            rest_url: str,
            api_key: str,
            chain_id: int,
            network: str,
            fee_wallet: str,
    ) -> None:
        self.w3 = Web3(Web3.HTTPProvider(rpc_url))
        self.w3.middleware_onion.inject(ExtraDataToPOAMiddleware, layer=0)
        self.chain_id = self.w3.eth.chain_id
        self.rest_url = rest_url
        self.network = network
        self.fee_wallet = fee_wallet

        self.CONTRACT_ADDRESSES_REVERSED: dict = {
            v: k for k, v in CONTRACT_ADDRESSES[network].items()
        }

        headers = {
            "api-key": api_key,
        }
        self._rest = Rest(base_url=rest_url, headers=headers)

    async def gen_wallet(self: Self) -> Wallet:
        account: LocalAccount = self.w3.eth.account.create()
        wallet = Wallet()
        wallet.address = account.address
        wallet.private_key = self.w3.to_hex(account.__bytes__())
        return wallet

    async def get_height(self: Self) -> int:
        return self.w3.eth.block_number

    async def get_block(self: Self, *, height: int = None) -> BlockTransaction:
        try:
            if not height:
                height = await self.get_height()

            raw_block = self.w3.eth.get_block(height, full_transactions=True)
            block_timestamp_ms = raw_block["timestamp"]
            block_timestamp = block_timestamp_ms
            transactions = []
            for transaction in raw_block["transactions"]:
                txs = self._parse_transaction(transaction)
                if not txs:
                    continue
                transactions = transactions + txs
        except BlockNotFound as e:
            raise BlockNotFoundError("block not found") from e
        else:
            block = BlockTransaction()
            block.height = raw_block["number"]
            block.time = block_timestamp
            block.transactions = transactions
            return block

    async def send_tx(
            self: Self,
            *,
            priv_key: str,
            sender: str,
            receiver: str,
            amount: int,
            currency: str = "",
            memo: int = None,
    ) -> str:
        receiver = self.w3.to_checksum_address(
            receiver,
        )

        sender_balance = await self.get_balance(sender, currency)
        if sender_balance == 0:
            await sleep(15)

            sender_balance = await self.get_balance(sender, currency)
            if sender_balance == 0:
                raise InsufficientBalanceError


        account: LocalAccount = self.w3.eth.account.from_key(priv_key)
        gas_price = self.w3.eth.gas_price
        tx_dict: dict = {
            "nonce": self.w3.eth.get_transaction_count(account.address, "pending"),
            "gasPrice": gas_price,
            "from": account.address,
            "chainId": self.chain_id,
        }
        if (not currency or currency == self.network) and self.network == "BNB":
            nonce = self.w3.eth.get_transaction_count(account.address, "pending")
            tx_dict |= {
                "to": receiver,
                "value": amount,
                "data": b"",
                "nonce": nonce,
            }
            gas = Wei(21000)
            tx_dict["gas"] = gas
            tx_dict["value"] = amount - (gas * gas_price)
        elif (not currency or currency == self.network) and self.network == "ETH":
            gas_limit = 21000

            base_fee_per_gas = self.get_base_fee_per_gas()
            max_priority_fee = self.w3.eth.max_priority_fee
            math.ceil(base_fee_per_gas * 1.251)
            max_fee_oer_gas = base_fee_per_gas + max_priority_fee

            total_gas_cost = gas_limit * max_fee_oer_gas

            amount_to_send = amount - total_gas_cost

            nonce = self.w3.eth.get_transaction_count(account.address, "pending")
            tx_dict = {
                'type': '0x2',  # Explicitly define as EIP-1559
                'chainId': self.w3.eth.chain_id,
                "from": account.address,
                "to": receiver,
                "value": amount_to_send,
                "gas": gas_limit,
                "maxFeePerGas": max_fee_oer_gas,
                "maxPriorityFeePerGas": max_priority_fee,
                "nonce": nonce,
            }
        else:
            contract_addresses = CONTRACT_ADDRESSES[self.network][currency]
            tx_dict = await self._generate_contract_tx_dict(
                account=account,
                to=receiver,
                value=amount,
                contract_address=contract_addresses,
            )

        tx_signed = account.sign_transaction(tx_dict)

        try:
            tx_hash = await self._send_raw_transaction(tx_signed)
        except Web3RPCError as e:
            if "INTERNAL_ERROR: insufficient funds" in e.message:
                await sleep(15)
                tx_hash = await self._send_raw_transaction(tx_signed)
            else:
                raise e
        return tx_hash

    async def _send_raw_transaction(self, tx_signed: SignedTransaction) -> str:
        tx: HexBytes = self.w3.eth.send_raw_transaction(
            tx_signed.raw_transaction,
        )
        tx_hash: HexStr = self.w3.to_hex(tx)
        receipt = self.w3.eth.wait_for_transaction_receipt(
            transaction_hash=tx_hash,
            timeout=600,
        )
        await sleep(25)

        if receipt.status != 1:
            raise InvalidTransaction("Invalid transaction")
        return str(tx_hash)

    def _parse_transaction(
            self: Self,
            transaction: TxData,
    ) -> list[HashedTransaction] | None:
        hash_ = str(self.w3.to_hex(transaction["hash"]))

        if not transaction["to"]:
            return None

        if transaction["input"].to_0x_hex() == "0x":
            return [
                {
                    "hash": hash_,
                    "sender": str(Web3.to_checksum_address(transaction["from"])),
                    "receiver": str(Web3.to_checksum_address(transaction["to"])),
                    "amount": int(transaction["value"]),
                    "currency": self.network,
                },
            ]

        data: HexBytes = transaction["input"]
        contract_address = transaction["to"]

        data_str: str = "0x" + data.hex()

        if data_str[0:10] == "0x6b13fcb1":
            tx_details = self.decode_batch_transfer(data_str)
            txs = []
            for transfer in tx_details["transfers"]:
                if (
                        Web3.to_checksum_address(transfer["token_address"])
                        not in CONTRACT_ADDRESSES[self.network].values()
                ):
                    continue
                tran = {
                    "hash": hash_,
                    "sender": Web3.to_checksum_address(transfer["sender_address"]),
                    "receiver": Web3.to_checksum_address(transfer["recipient_address"]),
                    "amount": transfer["amount_decimal"],
                    "currency": self.CONTRACT_ADDRESSES_REVERSED[
                        Web3.to_checksum_address(transfer["token_address"])
                    ],
                }
                txs.append(tran)

            return txs

        if data_str[0:10] in ["0xb61d27f6", "0x34fcd5be"]:
            tx_details = self.decode_batch_transfer_binance(data_str)
            txs = []
            for transfer in tx_details:
                if (
                        Web3.to_checksum_address(transfer["token_address"])
                        not in CONTRACT_ADDRESSES[self.network].values()
                ):
                    continue
                tran = {
                    "hash": hash_,
                    "sender": str(Web3.to_checksum_address(transaction["from"])),
                    "receiver": Web3.to_checksum_address(transfer["receiver"]),
                    "amount": transfer["amount"],
                    "currency": self.CONTRACT_ADDRESSES_REVERSED[
                        Web3.to_checksum_address(transfer["token_address"])
                    ],
                }
                txs.append(tran)

            return txs

        if contract_address not in CONTRACT_ADDRESSES[self.network].values():
            return None

        if data_str[0:10] != "0xa9059cbb":
            return None

        # first 10 characters are the method ID, but we only need arguments
        args = data_str[10:]

        # if address start with 41, we have to remove it to
        # prevent padding error
        if args[22:24] == "41":
            args = args.replace("41", "00", 1)

        args_bytes = bytes.fromhex(args)
        types = ["address", "uint256"]
        to, amount = decode(types, args_bytes)

        return [
            {
                "hash": hash_,
                "sender": Web3.to_checksum_address(transaction["from"]),
                "receiver": Web3.to_checksum_address(to),
                "amount": amount,
                "currency": self.CONTRACT_ADDRESSES_REVERSED[contract_address],
            },
        ]

    async def _generate_contract_tx_dict(
            self: Self,
            account: LocalAccount,
            to: str,
            value: int,
            contract_address: str,
    ) -> dict:
        contract_address: ChecksumAddress = self.w3.to_checksum_address(
            contract_address,
        )
        contract: Contract = self.w3.eth.contract(
            address=contract_address,
            abi=self.abi,
        )

        transfer_func: ContractFunction = contract.functions.transfer(
            to,
            value,
        )

        nonce = self.w3.eth.get_transaction_count(account.address, "pending")

        calculated_gas = (
                transfer_func.estimate_gas(
                    {
                        "nonce": nonce,
                        "from": account.address,
                        "chainId": self.chain_id,
                    },
                )
                * 2
        )
        gas = Wei(calculated_gas)
        try:
            if self.network == "BNB":
                result = transfer_func.build_transaction(
                    {
                        "nonce": nonce,
                        "gas": gas,
                        "gasPrice": self.w3.eth.gas_price,
                        "from": account.address,
                        "chainId": self.chain_id,
                    },
                )
            else:
                base_fee_per_gas = self.get_base_fee_per_gas()
                max_priority_fee = self.w3.eth.max_priority_fee
                math.ceil(base_fee_per_gas * 1.251)
                max_fee_oer_gas = base_fee_per_gas + max_priority_fee
                result = transfer_func.build_transaction(
                    {
                        "nonce": nonce,
                        "from": account.address,
                        "gas": gas,
                        "maxFeePerGas": Wei(max_fee_oer_gas),
                        "maxPriorityFeePerGas": max_priority_fee,
                        "chainId": self.chain_id,
                    },
                )

        except RequestsHttpError as e:
            raise BlockChainError(e.response.text) from e

        native_balance = await self.get_balance(account.address, self.network)
        if native_balance < calculated_gas * self.w3.eth.gas_price:
            raise InsufficientBalanceError

        return result

    async def get_fee(self: Self, token: str = None) -> int:
        gas_price = self.w3.eth.gas_price
        if not token or token == self.network:
            return 21000 * gas_price

        contract_addresses = CONTRACT_ADDRESSES[self.network][token]
        gas = self.get_estimate_gas(contract_addresses)
        return gas * gas_price

    def get_estimate_gas(self: Self, contract_address: str) -> int:
        contract_address: ChecksumAddress = self.w3.to_checksum_address(
            contract_address,
        )
        contract: Contract = self.w3.eth.contract(
            address=contract_address,
            abi=self.abi,
        )

        transfer_func: ContractFunction = contract.functions.transfer(
            "0xe61E5a84b8BD05740A635eB069597880E6533868",
            1_000_000,
        )
        return transfer_func.estimate_gas(
            {
                "nonce": 0,
                "from": self.fee_wallet,
                "chainId": self.chain_id,
            },
        )

    def get_base_fee_per_gas(self: Self) -> int:
        fee_history = self.w3.eth.fee_history(
            4,
            "latest",
        )
        return int(fee_history["baseFeePerGas"][0])

    async def get_balance(self: Self, address: str, currency: str) -> int:
        balance = 0
        try:
            address = Web3.to_checksum_address(address)
            if not currency or currency == self.network:
                for _ in range(12):
                    balance = self.w3.eth.get_balance(address)
                    if balance == 0:
                        await sleep(5)
                        continue
                    break

            else:
                contract_address = CONTRACT_ADDRESSES[self.network][currency]
                contract_address: ChecksumAddress = self.w3.to_checksum_address(
                    contract_address,
                )
                contract: Contract = self.w3.eth.contract(
                    address=contract_address,
                    abi=self.abi,
                )
                for _ in range(12):
                    balance = contract.functions.balanceOf(address).call()
                    if balance == 0:
                        await sleep(5)
                        continue
                    break

        except ValueError as e:
            raise InvalidAddress("invalid address") from e
        return balance

    async def get_transactions(
            self: Self,
            address: str,
    ) -> list[TimedTransaction]:
        result = self._rest_get(f"address/{address}?details=txs")
        transactions = []
        if "transactions" not in result:
            return transactions
        result = result["transactions"]
        for transaction in result:
            txs = self._parse_transaction_(transaction, address)
            if not txs:
                continue
            transactions = transactions + txs
        return transactions

    def _rest_get(self: Self, url: str) -> dict:
        try:
            resp = self._rest.get(url=url)
        except HTTPError as e:
            raise NetworkError(f"{e.errno}: {e.strerror}") from e

        if "message" in resp:
            raise NowNodesError(resp["message"])

        return resp

    def _parse_transaction_(
            self: Self,
            transaction: dict,
            wallet_address: str,
    ) -> list[HeightTransaction] | None:
        hash_ = transaction["txid"]
        height = transaction["blockHeight"]
        vin = transaction["vin"][0]
        vout = transaction["vout"][0]
        time = transaction["blockTime"]

        if "tokenTransfers" not in transaction:
            return [
                {
                    "hash": hash_,
                    "sender": Web3.to_checksum_address(vin["addresses"][0]),
                    "receiver": Web3.to_checksum_address(vout["addresses"][0]),
                    "amount": vout["value"],
                    "currency": self.network,
                    "time": time,
                    "height": height,
                    "fee": transaction["fees"],
                },
            ]

        data = transaction["ethereumSpecific"]["data"]
        contract_address = vout["addresses"][0]

        if data[0:10] == "0x6b13fcb1":
            tx_details = self.decode_batch_transfer(data)
            txs = []
            for transfer in tx_details["transfers"]:
                if (
                        Web3.to_checksum_address(transfer["token_address"])
                        not in CONTRACT_ADDRESSES[self.network].values()
                ):
                    continue
                tran = {
                    "hash": hash_,
                    "sender": Web3.to_checksum_address(transfer["sender_address"]),
                    "receiver": Web3.to_checksum_address(transfer["recipient_address"]),
                    "amount": transfer["amount_decimal"],
                    "time": time,
                    "height": height,
                    "fee": transaction["fees"],
                    "currency": self.CONTRACT_ADDRESSES_REVERSED[
                        Web3.to_checksum_address(transfer["token_address"])
                    ],
                }
                txs.append(tran)

            return txs

        if data[0:10] in ["0xb61d27f6", "0x34fcd5be"]:
            tx_details = self.decode_batch_transfer_binance(data)
            txs = []
            for transfer in tx_details:
                if Web3.to_checksum_address(transfer["receiver"]) != Web3.to_checksum_address(wallet_address):
                    continue
                if (
                        Web3.to_checksum_address(transfer["token_address"])
                        not in CONTRACT_ADDRESSES[self.network].values()
                ):
                    continue
                tran = {
                    "hash": hash_,
                    "sender": Web3.to_checksum_address(vin["addresses"][0]),
                    "receiver": Web3.to_checksum_address(transfer["receiver"]),
                    "amount": transfer["amount"],
                    "time": time,
                    "height": height,
                    "fee": transaction["fees"],
                    "currency": self.CONTRACT_ADDRESSES_REVERSED[
                        Web3.to_checksum_address(transfer["token_address"])
                    ],
                }
                txs.append(tran)

            return txs

        if contract_address not in CONTRACT_ADDRESSES[self.network].values():
            return None

        if data[0:10] != "0xa9059cbb":
            return None

        # first 10 characters are the method ID, but we only need arguments
        args = data[10:]

        # if address start with 41, we have to remove it to prevent
        # padding error
        if args[22:24] == "41":
            args = args.replace("41", "00", 1)

        args_bytes = bytes.fromhex(args)
        types = ["address", "uint256"]
        to, amount = decode(types, args_bytes)

        return [
            {
                "hash": hash_,
                "sender": Web3.to_checksum_address(vin["addresses"][0]),
                "receiver": Web3.to_checksum_address(to),
                "amount": amount,
                "currency": self.CONTRACT_ADDRESSES_REVERSED[contract_address],
                "time": time,
                "height": height,
                "fee": transaction["fees"],
            },
        ]

    async def get_transaction(
            self: Self,
            tx_hash: str,
    ) -> list[HeightTransaction]:
        txs = []
        for _ in range(6):
            try:
                tx_data = self.w3.eth.get_transaction(tx_hash)
                receipt = self.w3.eth.get_transaction_receipt(tx_hash)
                block = self.w3.eth.get_block(tx_data["blockNumber"])
                tx = self._parse_transaction(tx_data)[0]
                tx["height"] = tx_data["blockNumber"]
                tx["time"] = block["timestamp"]
                tx["fee"] = receipt["gasUsed"] * receipt["effectiveGasPrice"]
                txs = [tx]
                break
            except Exception as e:
                if "not found" in str(e):
                    await sleep(10)
                    continue
                raise e

        return txs

    async def get_simple_block(self: Self) -> Block:
        height = await self.get_height()

        raw_block = self.w3.eth.get_block(height, full_transactions=True)

        return Block(
            height=raw_block["number"],
            time=raw_block["timestamp"],
        )

    @staticmethod
    def decode_batch_transfer(hex_data):
        if not hex_data.startswith("0x"):
            hex_data = "0x" + hex_data

        decoded_info = {}

        try:
            # Method ID (first 4 bytes - 8 hex characters + '0x')
            decoded_info["method_id"] = hex_data[:10]

            num_transfers_hex = hex_data[74:138]
            decoded_info["number_of_transfers"] = int(num_transfers_hex, 16)

            transfers = []
            current_pos = 138  # Start of the actual transfer data

            for _i in range(decoded_info["number_of_transfers"]):
                transfer_details = {}

                # Token Address (20 bytes - 40 hex characters)
                start_index = current_pos
                end_index = (
                        start_index + 64
                )  # Full 32-byte slot, address is last 20 bytes
                # Extract the last 40 characters (20 bytes) for the address
                transfer_details["token_address"] = (
                        "0x" + hex_data[end_index - 40: end_index]
                )
                current_pos = end_index

                # Sender Address (20 bytes - 40 hex characters)
                start_index = current_pos
                end_index = start_index + 64
                transfer_details["sender_address"] = (
                        "0x" + hex_data[end_index - 40: end_index]
                )
                current_pos = end_index

                # Recipient Address (20 bytes - 40 hex characters)
                start_index = current_pos
                end_index = start_index + 64
                transfer_details["recipient_address"] = (
                        "0x" + hex_data[end_index - 40: end_index]
                )
                current_pos = end_index

                # Amount (32 bytes - 64 hex characters for the slot, actual amount value)
                start_index = current_pos
                end_index = start_index + 64
                amount_hex = hex_data[start_index:end_index]
                transfer_details["amount_hex"] = "0x" + amount_hex.lstrip(
                    "0",
                )  # Remove leading zeros for cleaner display
                transfer_details["amount_decimal"] = int(amount_hex, 16)
                current_pos = end_index

                transfers.append(transfer_details)

            decoded_info["transfers"] = transfers
            return decoded_info

        except Exception:
            return None

    def decode_batch_transfer_binance(self, hex_data):
        contract = self.w3.eth.contract(abi=self.binance_abi)

        func_obj, func_params = contract.decode_function_input(hex_data)

        transfers = []
        txs = []
        if func_obj.fn_name == "executeBatch":
            txs = func_params['data']
        elif func_obj.fn_name == "execute":
            txs.append(func_params)
        for tx in txs:
            erc20_hex_data = self.w3.to_hex(tx['data'])
            erc20_contract = self.w3.eth.contract(abi=self.abi)
            try:
                func_obj, func_params = erc20_contract.decode_function_input(erc20_hex_data)
                if func_obj.fn_name != "transfer":
                    continue

                transfer = {
                    "token_address": tx["to"],
                    "amount": func_params["amount"],
                    "receiver": func_params["recipient"],
                }
                transfers.append(transfer)
            except:
                pass

        return transfers
