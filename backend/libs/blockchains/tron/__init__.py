from asyncio import (
    sleep,
)

from backend.types import (
    Block,
    BlockchainAdapterInterface,
    BlockTransaction,
    HeightTransaction,
    TimedTransaction,
    Wallet,
)
from backend.types.exceptions import (
    BlockNotFoundError,
    InvalidAddress,
    NetworkError,
    PriceNotFoundError,
    UnsupportedTokenError,
)
from tronpy import (
    Tron as TronPy,
)
from tronpy.abi import (
    trx_abi,
)
from tronpy.exceptions import (
    BadAddress,
    BlockNotFound,
    TransactionError,
    TransactionNotFound,
)
from tronpy.keys import (
    PrivateKey,
    is_base58check_address,
    to_base58check_address,
    to_hex_address,
)
from tronpy.providers import (
    HTTPProvider,
)
from tronpy.tron import (
    Contract,
    TransactionBuilder,
)
from typing_extensions import (
    Self,
)

from backend.libs.networks.http import (
    HTTPError,
)
from backend.libs.networks.rest import (
    Rest,
)

CONTRACT_ADDRESSES: dict = {
    "USDTTRC20": "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t",
    "KTYTRC20": "TCFFW1Uw2N1p84eEN3Ck5Kw4Ty6mVe3iT8",
}
CONTRACT_ADDRESSES_REVERSED: dict = {v: k for k, v in CONTRACT_ADDRESSES.items()}


class TronAdapter(BlockchainAdapterInterface):
    energy_fee = None

    def __init__(
            self: Self,
            api_key: str,
            network_type: str = "mainnet",
    ) -> None:
        rest_sub_domain = "api"
        if network_type != "mainnet":
            rest_sub_domain = network_type

        base_url = f'https://{rest_sub_domain}.trongrid.io/'

        self.client = TronPy(HTTPProvider(endpoint_uri=base_url,api_key=api_key), network=network_type)



        headers = {
            "Tron-Pro-Api-Key": api_key,
        }
        if network_type != "mainnet":
            rest_sub_domain = network_type

        self._rest = Rest(
            base_url=f'{base_url}/v1/',
            headers=headers,
        )
        parameters = self.client.get_chain_parameters()
        for item in parameters:
            if item["key"] == "getEnergyFee":
                self.energy_fee = item["value"]

    async def gen_wallet(self: Self) -> Wallet:
        private_key = PrivateKey.random()

        account = private_key.public_key.to_base58check_address()

        wallet = Wallet()
        wallet.private_key = str(private_key)
        wallet.address = account

        return wallet

    async def get_height(self: Self) -> int:
        return self.client.get_latest_block_number()

    async def get_block(self: Self, *, height: int = None) -> BlockTransaction:
        try:
            block = BlockTransaction()
            raw_block = self.client.get_block(id_or_num=height)
            block_timestamp_ms = raw_block["block_header"]["raw_data"]["timestamp"]
            block_timestamp = block_timestamp_ms / 1000
            block.height = raw_block["block_header"]["raw_data"]["number"]
            block.time = block_timestamp
            block.transactions = []

            if "transactions" not in raw_block:
                return block

            for transaction in raw_block["transactions"]:
                tx = self._parse_transaction(transaction)
                if not tx:
                    continue
                block.transactions.append(tx)
        except BlockNotFound as e:
            raise BlockNotFoundError("block not found") from e

        return block

    async def send_tx(
            self: Self,
            *,
            priv_key: str,
            sender: str,
            receiver: str,
            amount: int,
            currency: str = None,
            memo: int = None,
    ) -> str:
        private_key_obj = PrivateKey.fromhex(hex_str=priv_key)

        if not is_base58check_address(receiver):
            raise TransactionError("invalid receiver address")

        if not currency or currency == "TRX":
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
                token=currency,
            )

        txn = (
            partial_transaction.build()
            .sign(private_key_obj)
            .broadcast()
            .wait(timeout=600, solid=True)
        )

        if currency and currency != "TRX" and txn["receipt"]["result"] != "SUCCESS":
            raise TransactionError(txn["receipt"]["result"])

        return txn["id"]

    def _create_trx_transfer(
            self: Self,
            sender: str,
            receiver: str,
            amount: int,
    ) -> TransactionBuilder:
        account_resource = self.client.get_account_resource(sender)
        free_net_limit = account_resource.get("freeNetLimit") or 0
        net_limit = account_resource.get("NetLimit") or 0
        free_net_used = account_resource.get("freeNetUsed") or 0
        net_used = account_resource.get("NetUsed") or 0
        # TODO: we can calculate needed_net in future
        needed_net = 268

        available_net = (free_net_limit + net_limit) - (free_net_used + net_used)
        # TODO: make  amount != 1 dynamic in future
        if available_net < needed_net and amount != 1:
            amount = amount - (needed_net * 1000)

        return self.client.trx.transfer(
            from_=sender,
            to=receiver,
            amount=amount,
        )

    def _create_contract_transfer(
            self: Self,
            sender: str,
            receiver: str,
            amount: int,
            token: str,
    ) -> TransactionBuilder:
        contract_address = CONTRACT_ADDRESSES.get(token)
        if contract_address is None:
            raise UnsupportedTokenError("token is not supported")

        contract_obj: Contract = self.client.get_contract(addr=contract_address)
        return (
            contract_obj.functions.transfer(receiver, amount)
            .with_owner(sender)
            .fee_limit(50_000_000)
        )

    def _parse_transaction(self: Self, transaction: dict) -> HeightTransaction | None:
        ret = transaction["ret"][0]["contractRet"]
        if ret != "SUCCESS":
            return None

        contract = transaction["raw_data"]["contract"][0]
        if contract["type"] not in (
                "TransferContract",
                "TriggerSmartContract",
                "DelegateResourceContract",
                "UnDelegateResourceContract",
        ):
            return None

        hash_ = transaction["txID"]
        fee = transaction["ret"][0].get("fee", 0)
        height = transaction.get("blockNumber")
        time: int = transaction.get("block_timestamp")
        if time:
            time = int(time / 1000)

        value = contract["parameter"]["value"]
        if "to_address" in value:  # If it's TRX
            return {
                "hash": hash_,
                "sender": to_base58check_address(value["owner_address"]),
                "receiver": to_base58check_address(value["to_address"]),
                "amount": value["amount"],
                "currency": "TRX",
                "fee": fee,
                "height": height,
                "time": time,
            }
        if "receiver_address" in value:  # If it's delegate
            time: int = transaction["raw_data"].get("timestamp")
            sender = to_base58check_address(value["owner_address"])
            receiver = to_base58check_address(value["receiver_address"])
            if time:
                time = int(time / 1000)
            if contract["type"] == "UnDelegateResourceContract":
                sender = to_base58check_address(value["receiver_address"])
                receiver = to_base58check_address(value["owner_address"])

            return {
                "hash": hash_,
                "sender": sender,
                "receiver": receiver,
                "amount": 0,
                "currency": "TRX",
                "fee": fee,
                "height": height,
                "time": time,
            }

        data = value["data"]
        contract_address = to_base58check_address(value["contract_address"])
        if contract_address not in CONTRACT_ADDRESSES.values():
            return None

        # first 8 characters are the method ID, but we only need arguments
        args = data[8:]

        # if address start with 41, we have to remove it to prevent
        # padding error
        if args[22:24] == "41":
            args = args.replace("41", "00", 1)

        args_bytes = bytes.fromhex(args)
        types = ["address", "uint256"]
        to, amount = trx_abi.decode_abi(types, args_bytes)

        return {
            "hash": hash_,
            "sender": to_base58check_address(value["owner_address"]),
            "receiver": to_base58check_address(to),
            "amount": amount,
            "currency": CONTRACT_ADDRESSES_REVERSED[contract_address],
            "fee": fee,
            "height": height,
            "time": time,
        }

    async def get_fee(self: Self, token: str = None) -> int:
        # TODO: Read fe from blkChain
        if not token or token == "TRX":
            return 684000
        return self.get_contract_estimate_gas(
            contract_address=CONTRACT_ADDRESSES.get(token),
        )

    async def get_balance(self: Self, address: str, currency: str) -> int:
        try:
            if currency == "TRX":
                balance = self.client.get_account_balance(address)
                return int(balance * 1000000)
            else:
                contract_address = CONTRACT_ADDRESSES.get(currency)
                contract_obj: Contract = self.client.get_contract(addr=contract_address)
                return contract_obj.functions.balanceOf(address)
        except BadAddress as e:
            raise InvalidAddress("invalid address") from e

    def get_contract_estimate_gas(self: Self, contract_address: str) -> int:
        price = self.energy_fee
        if not price:
            raise PriceNotFoundError("price not found")

        payload = self._rest_get(
            f"accounts/{contract_address}/transactions?"
            "only_confirmed=true&"
            "only_to=true&"
            "limit=200&"
            "search_internal=false",
        )
        transactions = payload["data"]

        fees = []
        for tx in transactions:
            contract_address = tx["raw_data"]["contract"][0]["parameter"]["value"][
                "contract_address"
            ]
            status = tx["ret"][0]["contractRet"]
            energy_usage = tx.get("energy_usage_total", 0)
            condition = (
                    energy_usage > 0
                    and contract_address == to_hex_address(contract_address)
                    and status == "SUCCESS"
            )
            if condition:
                fees.append(energy_usage)

        return min(fees) * price

    async def get_transactions(
            self: Self,
            address: str,
            only_native: bool = False,
    ) -> list[TimedTransaction]:
        result = self._rest_get(f"accounts/{address}/transactions?limit=200")
        transactions = []
        for transaction in result["data"]:
            tx = self._parse_transaction(transaction)
            if not tx or tx["amount"] < 1000:
                continue
            transactions.append(tx)

        if not only_native:
            token_result = self._rest_get(
                f"accounts/{address}/transactions/trc20?limit=200",
            )
            for transaction in token_result["data"]:
                if (
                        transaction["from"].lower()
                        == address.replace(
                    "/",
                    "",
                ).lower()
                ):
                    continue
                tx = self._parse_transaction_trc20(transaction)
                if not tx or tx["currency"] == "None" or tx["amount"] < 1000:
                    continue
                transactions.append(tx)
        return transactions

    def _rest_get(self: Self, url: str) -> dict:
        try:
            resp = self._rest.get(url=url)
        except HTTPError as e:
            raise NetworkError(f"{e.errno}: {e.strerror}") from e

        return resp

    def _parse_transaction_trc20(
            self: Self,
            transaction: dict,
    ) -> HeightTransaction | None:
        if transaction["type"] != "Transfer":
            return None
        amount = int(transaction["value"])
        sender = transaction["from"]
        receiver = transaction["to"]
        currency = str(
            CONTRACT_ADDRESSES_REVERSED.get(
                transaction["token_info"]["address"],
            ),
        )
        if not currency:
            return None
        hash_ = transaction["transaction_id"]
        time = int(transaction["block_timestamp"] / 1000)
        tx_info = self.client.get_transaction_info(hash_)
        fee = tx_info.get("fee") or 0
        height = tx_info["blockNumber"]
        return {
            "hash": hash_,
            "sender": sender,
            "receiver": receiver,
            "amount": amount,
            "currency": currency,
            "time": time,
            "fee": fee,
            "height": height,
        }

    async def get_transaction(
            self: Self,
            tx_hash: str,
    ) -> list[HeightTransaction]:
        tx = None
        for _ in range(6):
            try:
                result = self.client.get_transaction(tx_hash)
                tx_info = self.client.get_transaction_info(tx_hash)
                tx = self._parse_transaction(result)
                tx["fee"] = tx_info.get("fee", 0)
                if tx["fee"] == 0:
                    type = result["raw_data"]["contract"][0]["type"]
                    if type == "TriggerSmartContract":
                        tx["fee"] = (
                                tx_info["receipt"].get("energy_usage_total", 0)
                                * self.energy_fee
                        )

                tx["height"] = tx_info["blockNumber"]
                tx["time"] = int(tx_info["blockTimeStamp"] / 1000)
                break
            except TransactionNotFound:
                await sleep(10)
                continue

        return [tx]

    async def get_simple_block(self: Self) -> Block:
        raw_block = self.client.get_block(id_or_num=None)
        block_timestamp_ms = raw_block["block_header"]["raw_data"]["timestamp"]
        block_timestamp = block_timestamp_ms / 1000

        block: Block = Block(
            height=raw_block["block_header"]["raw_data"]["number"],
            time=block_timestamp,
            network="TRX",
        )

        return block

    async def delegate(
            self: Self,
            sender: str,
            receiver: str,
            amount: int,
            priv_key: str,
    ) -> str:
        wallet_transactions = await self.get_transactions(receiver, True)
        if len(wallet_transactions) == 0:
            await self.send_tx(
                priv_key=priv_key,
                sender=sender,
                receiver=receiver,
                amount=1,
                currency="TRX",
            )

        private_key_obj = PrivateKey.fromhex(hex_str=priv_key)

        tx = self.client.trx.delegate_resource(
            owner=sender,
            receiver=receiver,
            balance=amount,
            resource="ENERGY",
        )
        txn = tx.build().sign(private_key_obj).broadcast().wait()
        return txn["id"]

    async def undelegate(
            self: Self,
            sender: str,
            receiver: str,
            amount: int,
            priv_key: str,
    ) -> str:
        private_key_obj = PrivateKey.fromhex(hex_str=priv_key)
        tx = self.client.trx.undelegate_resource(
            owner=sender,
            receiver=receiver,
            balance=amount,
            resource="ENERGY",
        )
        txn = tx.build().sign(private_key_obj).broadcast().wait()

        return txn["id"]

    async def get_energy(self, address: str) -> dict:
        account_resource = self.client.get_account_resource(address)
        energy_limit = account_resource.get("EnergyLimit") or 0
        energy_used = account_resource.get("EnergyUsed") or 0
        total_enery_weight = account_resource.get("TotalEnergyWeight") or 0
        total_energy_limit = account_resource.get("TotalEnergyLimit") or 0

        available_energy = energy_limit - energy_used

        convert_rate = total_enery_weight / total_energy_limit * 1000000
        return {
            "available_energy": int(available_energy * convert_rate),
            "energy_used": int(energy_used * convert_rate),
            "energy_limit": int(energy_limit * convert_rate),
        }
