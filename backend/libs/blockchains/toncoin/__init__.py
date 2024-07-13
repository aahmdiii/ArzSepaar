import datetime
from time import (
    sleep,
)

from pytoniq_core import (
    Address,
    Cell,
)
from tonsdk.contract.token.ft import (
    JettonWallet,
)
from tonsdk.contract.wallet import (
    Wallets,
    WalletVersionEnum,
)
from tonsdk.crypto import (
    mnemonic_new,
)
from tonsdk.utils import (
    Address as Addr,
    b64str_to_bytes,
    bytes_to_b64str,
    to_nano,
)
from typing_extensions import (
    Self,
)

from backend.libs.networks.rest import (
    Rest,
)
from backend.types import (
    Block,
    BlockchainAdapterInterface,
    BlockTransaction,
    HeightTransaction,
    TimedTransaction,
    Wallet,
)

CONTRACT_ADDRESSES: dict = {
    "USDTTEP74": "EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs",
}
CONTRACT_ADDRESSES_REVERSED: dict = {v: k for k, v in CONTRACT_ADDRESSES.items()}


class TonCoinAdapter(BlockchainAdapterInterface):
    def __init__(
        self,
        api_url: str,
        api_key: str,
        tolerance: int,
    ) -> None:
        headers = {
            "X-API-Key": api_key,
        }
        self._rest = Rest(base_url=api_url, headers=headers)
        self.tolerance = tolerance

    async def gen_wallet(self: Self) -> Wallet:
        wallet_mnemonics = mnemonic_new()
        _, _, _, wallet = Wallets.from_mnemonics(
            wallet_mnemonics,
            WalletVersionEnum.v3r2,
            0,
        )

        address = wallet.address.to_string(True, True, False)
        seed = " ".join(wallet_mnemonics)

        wallet = Wallet()
        wallet.address = address
        wallet.private_key = seed
        return wallet

    async def get_height(self: Self) -> int:
        params = {
            "workchain": 0,
            "limit": 1,
            "offset": 0,
            "sort": "desc",
        }
        info = self._rest.get(url="blocks", params=params)
        shard = int(info["blocks"][0]["shard"], 16)
        seqno = int(info["blocks"][0]["seqno"])
        height = (shard * 10**16) + seqno

        return height

    async def get_block(self: Self, height: int = None) -> BlockTransaction:
        shard = int(height / 10**16)
        seqno = int(height % 10**16)

        params = {
            "workchain": 0,
            "shard": f"{shard:x}",
            "seqno": seqno,
            "sort": "desc",
            "limit": 256,
            "offset": 0,
        }
        block_data = self._rest.get(
            url="transactions",
            params=params,
        )
        transactions_ = block_data["transactions"]
        while len(block_data["transactions"]) == 256:
            params["offset"] += 256
            block_data = self._rest.get(
                url="transactions",
                params=params,
            )
            transactions_ += block_data["transactions"]

        block = BlockTransaction()
        transactions = []
        for tx in transactions_:
            if "in_msg" not in tx or "out_msgs" not in tx:
                continue
            parse_tx = self._parse_tx(tx, from_block=True)
            if len(parse_tx) != 0:
                transactions += parse_tx
        block.transactions = transactions
        block.height = height
        if len(transactions) > 0:
            block.time = transactions_[0]["now"]
        else:
            block.time = int(datetime.datetime.now().timestamp())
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
        tolerance = self.tolerance
        balance = await self.get_balance(address=sender, currency="TON")

        if balance == 0:
            raise Exception("Balance is 0")

        _, _, _, contract_wallet = Wallets.from_mnemonics(
            priv_key.split(" "),
            WalletVersionEnum.v3r2,
            0,
        )
        params = {
            "address": sender,
        }
        wallet_info = self._rest.get(url="wallet", params=params)
        seq = wallet_info.get("seqno") or 0

        if currency == "TON":
            if balance < amount - tolerance:
                raise Exception("Not enough fund")

            if amount - tolerance < balance < amount + tolerance:
                query = contract_wallet.create_transfer_message(
                    to_addr=receiver,
                    amount=0,
                    seqno=seq,
                    send_mode=128,
                )
                boc = query["message"].to_boc(False)
            else:
                query = contract_wallet.create_transfer_message(
                    receiver,
                    amount,
                    seq,
                )
                boc = query["message"].to_boc(False)
        else:
            params = {
                "owner_address": sender,
            }
            jetton_addresses = self._rest.get(
                url="jetton/wallets",
                params=params,
            )
            jetton_wallet_address = None
            for jw in jetton_addresses["jetton_wallets"]:
                raw_master = Address(jw["jetton"])
                master = raw_master.to_str(
                    is_user_friendly=True,
                    is_bounceable=True,
                    is_url_safe=True,
                )
                if master == CONTRACT_ADDRESSES[currency]:
                    raw_address = Address(jw["address"])
                    jetton_wallet_address = raw_address.to_str(
                        is_user_friendly=True,
                        is_bounceable=True,
                        is_url_safe=True,
                    )

            body = JettonWallet().create_transfer_body(
                to_address=Addr(receiver),
                jetton_amount=amount,
                forward_amount=1,
                response_address=Addr(sender),
            )
            query = contract_wallet.create_transfer_message(
                jetton_wallet_address,
                to_nano(0.05, "ton"),
                seq,  # owner wallet seqno
                payload=body,
            )
            boc = query["message"].to_boc(False)
        response = self._rest.post(
            url="message",
            data={
                "boc": bytes_to_b64str(boc),
            },
        )
        msg_hash = response["message_hash"]

        tx_hash = None
        for _ in range(6):
            sleep(30)
            params = {
                "msg_hash": msg_hash,
                "direction": "in",
            }
            try:
                tx_info = self._rest.get(
                    url="transactionsByMessage",
                    params=params,
                )
                if not tx_info["transactions"]:
                    continue

                tx_hash = tx_info["transactions"][0]["hash"]
                break
            except Exception as e:
                print(e)

        if not tx_hash:
            raise Exception("Failed to fetch transaction hash")

        return tx_hash

    async def get_fee(self: Self, token: str = None) -> int:
        return 50000000

    async def get_transactions(self: Self, address: str) -> list[TimedTransaction]:
        params = {
            "workchain": 0,
            "account": address,
            "sort": "desc",
            "limit": 256,
        }
        account_txs = self._rest.get(
            url="transactions",
            params=params,
        )
        transactions = []
        for tx in account_txs["transactions"]:
            if "in_msg" not in tx or "out_msgs" not in tx:
                continue

            parse_tx = self._parse_tx(tx)
            if len(parse_tx) != 0:
                transactions += parse_tx
        return transactions

    async def get_transaction(self: Self, tx_hash: str) -> list[TimedTransaction]:
        params = {
            "workchain": 0,
            "hash": tx_hash,
            "sort": "desc",
        }

        tx = None
        for _ in range(4):
            tx_data = self._rest.get(url="transactions", params=params)
            if tx_data["transactions"]:
                tx = tx_data["transactions"][0]
                break
            sleep(5)

        transactions = []
        if not tx or "in_msg" not in tx or "out_msgs" not in tx:
            return []
        parse_tx = self._parse_tx(tx)
        if len(parse_tx) != 0:
            transactions += parse_tx
        return transactions

    async def get_simple_block(self: Self) -> Block:
        params = {
            "workchain": 0,
            "limit": 1,
            "offset": 0,
            "sort": "desc",
        }
        info = self._rest.get(url="blocks", params=params)
        shard = int(info["blocks"][0]["shard"], 16)
        seqno = int(info["blocks"][0]["seqno"])
        height = (shard * 10**16) + seqno
        time = int(datetime.datetime.now().timestamp())
        return Block(
            height=height,
            time=time,
        )

    async def get_simple_blocks(self: Self) -> list[Block]:
        params = {
            "workchain": 0,
            "limit": 100,
            "offset": 0,
            "sort": "desc",
        }
        info = self._rest.get(url="blocks", params=params)
        blocks = []
        for block in info["blocks"]:
            shard = int(block["shard"], 16)
            seqno = int(block["seqno"])
            height = (shard * 10**16) + seqno
            time = int(datetime.datetime.now().timestamp())
            blocks.append(
                Block(
                    height=height,
                    time=time,
                ),
            )
        return blocks

    async def get_balance(self: Self, address, currency: str) -> int:
        if currency == "TON":
            params = {
                "address": address,
            }
            account_info = self._rest.get(url="account", params=params)
            balance = int(account_info["balance"])
            return balance
        else:
            params = {
                "owner_address": address,
            }
            jetton_addresses = self._rest.get(
                url="jetton/wallets",
                params=params,
            )
            for jw in jetton_addresses["jetton_wallets"]:
                raw_master = Address(jw["jetton"])
                master = raw_master.to_str(
                    is_user_friendly=True,
                    is_bounceable=True,
                    is_url_safe=True,
                )
                if master == CONTRACT_ADDRESSES[currency]:
                    return int(jw["balance"])

    async def get_energy(self, address: str) -> dict:
        return await super().get_energy(address)

    def _parse_tx(self, tx, from_block=False) -> list[HeightTransaction]:
        transactions = []
        shard = int(tx["block_ref"]["shard"], 16)
        seqno = int(tx["block_ref"]["seqno"])
        height = (shard * 10**16) + seqno
        jetton_wallet = None
        if not from_block:
            for out in tx["out_msgs"]:
                raw_source = Address(out["source"])
                sender = raw_source.to_str(
                    is_user_friendly=True,
                    is_bounceable=False,
                    is_url_safe=True,
                )
                ihr_fee = int(out["ihr_fee"])
                currency = "TON"
                if "destination" not in out or not out["destination"]:
                    continue
                boc = b64str_to_bytes(out["message_content"]["body"])
                body: Cell = Cell.from_boc(boc)[0]

                op_code = None
                body_slice = None
                fee = int(out["fwd_fee"])
                if len(body.bits) >= 32:
                    body_slice = body.begin_parse()
                    op_code = body_slice.load_uint(32)

                if op_code and body_slice:
                    jetton_wallet = Address(out["destination"]).to_str(1, 1, 0)
                    amount, receiver, currency, master, owner = self._parse_body(
                        body_slice,
                        jetton_wallet,
                        from_block,
                    )
                    if not from_block:
                        if not master:
                            continue
                        if master not in CONTRACT_ADDRESSES.values():
                            continue
                        if sender != owner:  # FAKE Jetton Transfer
                            continue
                        fee = 9544014 + int(out["fwd_fee"]) + int(tx["total_fees"])
                else:  # It's native coin
                    raw_destination = Address(out["destination"])
                    receiver = raw_destination.to_str(
                        is_user_friendly=True,
                        is_bounceable=False,
                        is_url_safe=True,
                    )
                    amount = int(out["value"]) + ihr_fee
                    fee = int(out["fwd_fee"]) + (int(tx["total_fees"]))

                transaction: HeightTransaction = {
                    "hash": tx["hash"],
                    "time": int(tx["now"]),
                    "fee": fee,
                    "amount": amount,
                    "sender": sender,
                    "receiver": receiver,
                    "currency": currency,
                    "height": height,
                    "payment": None,
                    "jetton_wallet_address": jetton_wallet,
                }
                transactions.append(transaction)

        if (
            len(tx["out_msgs"]) == 0
            and "destination" in tx["in_msg"]
            and tx["in_msg"]["destination"]
        ):
            in_msg = tx["in_msg"]
            if not in_msg["source"]:
                return transactions

            boc = b64str_to_bytes(tx["in_msg"]["message_content"]["body"])
            body: Cell = Cell.from_boc(boc)[0]

            sender = ""
            receiver = Address(in_msg["destination"]).to_str(1, 1, 0)

            amount = 0
            currency = "TON"

            ihr_fee = int(in_msg["ihr_fee"])
            total_fees = int(tx["total_fees"])

            op_code = None
            body_slice = None
            if len(body.bits) >= 32:
                body_slice = body.begin_parse()
                op_code = body_slice.load_uint(32)

            if op_code and body_slice:
                body_slice = body.begin_parse()
                op_code = body_slice.load_uint(32)
                if op_code != 0x7362D09C:
                    return transactions
                jetton_wallet = Address(in_msg["source"]).to_str(1, 1, 0)
                amount, sender, currency, master, owner = self._parse_body(
                    body_slice,
                    jetton_wallet,
                    from_block,
                )
                if not from_block:
                    if master not in CONTRACT_ADDRESSES.values():
                        return transactions
                    if receiver != owner:  # FAKE Jetton Transfer
                        return transactions
            else:  # It's native coin
                raw_source = Address(in_msg["source"])
                sender = raw_source.to_str(
                    is_user_friendly=True,
                    is_bounceable=False,
                    is_url_safe=True,
                )
                amount = int(in_msg["value"]) + ihr_fee - total_fees

            transaction: HeightTransaction = {
                "hash": tx["hash"],
                "time": int(tx["now"]),
                "fee": int(in_msg["fwd_fee"]),
                "amount": amount,
                "sender": sender,
                "receiver": receiver,
                "currency": currency,
                "height": height,
                "payment": None,
                "jetton_wallet_address": jetton_wallet,
            }
            transactions.append(transaction)
        return transactions

    def _parse_body(self, body_slice, jetton_wallet: str, from_block=False):
        master = None
        owner = None
        currency = None
        if not from_block:
            params = {
                "address": jetton_wallet,
            }
            jetton_addresses = self._rest.get(
                url="jetton/wallets",
                params=params,
            )
            if len(jetton_addresses["jetton_wallets"]) == 0:
                return None, None, None, None, None

            master = Address(jetton_addresses["jetton_wallets"][0]["jetton"]).to_str(
                1,
                1,
                1,
            )
            owner = Address(jetton_addresses["jetton_wallets"][0]["owner"]).to_str(
                1,
                1,
                0,
            )
            currency = CONTRACT_ADDRESSES_REVERSED.get(master)

        _ = body_slice.load_bits(64)  # ignore query_id
        amount = body_slice.load_coins()
        raw_wallet = body_slice.load_address()
        if not raw_wallet:
            return None, None, None, master, owner
        wallet = raw_wallet.to_str(1, 1, 0)

        return amount, wallet, currency, master, owner

    async def get_jeeton_wallet(self, jetton_wallet_address: str) -> dict | None:
        params = {
            "address": jetton_wallet_address,
        }
        jetton_addresses = self._rest.get(
            url="jetton/wallets",
            params=params,
        )
        if len(jetton_addresses["jetton_wallets"]) < 0:
            return None

        master = Address(jetton_addresses["jetton_wallets"][0]["jetton"]).to_str(
            1,
            1,
            1,
        )
        owner = Address(jetton_addresses["jetton_wallets"][0]["owner"]).to_str(1, 1, 0)

        return {
            "master": master,
            "owner": owner,
        }

    async def get_adjacent_tx(self, tx_hash: str) -> dict:
        params = {
            "hash": tx_hash,
        }
        for _ in range(6):
            sleep(30)
            try:
                adjacent_tx = self._rest.get(
                    url="adjacentTransactions",
                    params=params,
                )
                return {
                    "tx_hash": adjacent_tx["transactions"][0]["hash"],
                }
            except Exception as e:
                print(e)
        raise Exception("Failed to get adjacent tx")
