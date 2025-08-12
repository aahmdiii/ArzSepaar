import base64
import datetime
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
from pytoniq import (
    LiteBalancer,
    LiteServerError,
    WalletV3R2,
)
from pytoniq_core import (
    Address,
    BlockIdExt,
    Cell,
    Slice,
    Transaction,
    begin_cell,
)
from pytoniq_core.tlb.utils import (
    uint64_to_int64,
)
from tonsdk.contract.wallet import (
    Wallets,
    WalletVersionEnum,
)
from tonsdk.crypto import (
    mnemonic_new,
)
from tonsdk.utils import (
    b64str_to_bytes,
)
from typing_extensions import (
    Self,
)

from backend.libs.log import (
    log,
)
from backend.libs.networks.rest import (
    Rest,
)
import base64
import binascii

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
            "X-Api-Key": api_key,
        }
        self._rest = Rest(base_url=api_url, headers=headers)
        self.tolerance = tolerance

        self.client = LiteBalancer.from_mainnet_config(trust_level=2, timeout=30)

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
        if not self.client.inited:
            await self.client.start_up()
        info = await self.client.get_masterchain_info()
        return info["last"]["seqno"]

    async def get_block(self: Self, height: int = None) -> BlockTransaction:
        if not self.client.inited:
            await self.client.start_up()

        response = BlockTransaction()
        error = None
        for _ in range(6):
            try:
                master_blk, _ = await self.client.lookup_block(
                    wc=-1,
                    shard=-9223372036854775808,
                    seqno=height,
                )

                blocks = await self.get_master_chain_shards(master_blk.seqno)

                response.transactions = []
                for block in blocks:
                    if block["workchain"] == -1:
                        continue

                    root_hash = base64.b64decode(block["root_hash"])
                    file_hash = base64.b64decode(block["file_hash"])

                    shard = uint64_to_int64(int(block["shard"], 16))

                    block_id_ext = BlockIdExt(
                        workchain=0,
                        shard=shard,
                        seqno=block["seqno"],
                        root_hash=root_hash,
                        file_hash=file_hash,
                    )

                    transactions = await self.client.raw_get_block_transactions_ext(
                        block_id_ext,
                    )
                    for transaction in transactions:
                        txs = await self._parse_tx(transaction, block_id_ext, True)
                        response.transactions = response.transactions + txs
                return response
            except LiteServerError as e:
                error = e
                await sleep(3)
        raise error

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
        if not self.client.inited:
            await self.client.start_up()

        tolerance = self.tolerance
        balance = await self.get_balance(address=sender, currency="TON")

        if balance == 0:
            raise Exception("Balance is 0")

        try:
            wallet = await WalletV3R2.from_mnemonic(self.client, priv_key)
        except LiteServerError:
            await self.client.start_up()
            wallet = await WalletV3R2.from_mnemonic(self.client, priv_key)

        state = await wallet.get_account_state()
        if state.state.type_ != "active":
            try:
                await wallet.send_init_external()
                for _ in range(6):
                    await sleep(30)
                    try:
                        await wallet.get_seqno()
                        break
                    except:
                        continue

                wallet = await WalletV3R2.from_mnemonic(self.client, priv_key)
            except Exception:
                raise Exception("Initial wallet failed")

        if currency == "TON":
            if balance < amount - tolerance:
                raise Exception("Not enough fund")

            if amount - tolerance < balance < amount + tolerance:
                transfer = wallet.create_wallet_internal_message(
                    destination=Address(receiver),
                    send_mode=128,
                    value=0,
                )
            else:
                transfer = wallet.create_wallet_internal_message(
                    destination=Address(receiver),
                    value=amount,
                )
        else:
            owner_address = Address(sender)
            request_stack = [owner_address.to_cell().begin_parse()]
            jetton_address_data = await self.client.run_get_method(
                address=CONTRACT_ADDRESSES[currency],
                method="get_wallet_address",
                stack=request_stack,
            )
            jetton_slice: Slice = jetton_address_data[0]
            jetton_wallet_address = jetton_slice.load_address().to_str(
                1,
                1,
                0,
            )
            forward_payload = (
                begin_cell()
                .store_uint(0, 32)  # TextComment op-code
                .store_snake_string("Comment")
                .end_cell()
            )
            transfer_cell = (
                begin_cell()
                .store_uint(0xF8A7EA5, 32)  # Jetton Transfer op-code
                .store_uint(0, 64)  # query_id
                .store_coins(amount)  # Jetton amount to transfer in nanojetton
                .store_address(Address(receiver))  # Destination address
                .store_address(Address(sender))  # Response address
                .store_bit(0)  # Custom payload is None
                .store_coins(10)  # Ton forward amount in nanoton
                .store_bit(1)  # Store forward_payload as a reference
                .store_ref(forward_payload)  # Forward payload
                .end_cell()
            )

            transfer = wallet.create_wallet_internal_message(
                destination=Address(jetton_wallet_address),
                value=int(0.05 * 10e9),
                body=transfer_cell,
            )

        transfer_msg = wallet.raw_create_transfer_msg(
            private_key=wallet.private_key,
            seqno=wallet.seqno,
            wallet_id=wallet.wallet_id,
            messages=[transfer],
        )

        await self.client.start_up()

        await wallet.send_external(body=transfer_msg)

        await sleep(15)

        body_hash = transfer_msg.hash.hex()

        tx_hash = await self.get_transaction_by_message(body_hash)

        if not tx_hash:
            raise Exception("Failed to fetch transaction hash")

        return tx_hash

    async def get_fee(self: Self, token: str = None) -> int:
        return 50000000

    async def get_transactions(self: Self, address: str) -> list[TimedTransaction]:
        if not self.client.inited:
            await self.client.start_up()

        params = {
            "account": address,
            "sort": "desc",
        }

        tx_data = self._rest.get(url="actions", params=params)
        transactions = []
        for action in tx_data["actions"]:
            details = action["details"]
            height = action["trace_mc_seqno_end"]
            time = action["trace_end_utime"]

            base64_hash = action['trace_id']
            decoded_bytes = base64.b64decode(base64_hash)
            hex_hash = binascii.hexlify(decoded_bytes).decode('utf-8')
            if action["type"] == "ton_transfer":
                sender = Address(details["source"]).to_str(1,1,0)
                receiver = Address(details["destination"]).to_str(1, 1, 0)
                amount = details["value"]
                currency = "TON"

                adjacent = await self.get_adjacent_tx(hex_hash)
                base64_hash = adjacent["tx_hash"]
                decoded_bytes = base64.b64decode(base64_hash)
                hex_hash = binascii.hexlify(decoded_bytes).decode('utf-8')
            elif action["type"] == "jetton_transfer":
                sender = Address(details["sender"]).to_str(1,1,0)
                receiver = Address(details["receiver"]).to_str(1, 1, 0)
                amount = details["amount"]
                asset = details["asset"]
                master = Address(asset).to_str(1, 1, 1)
                currency = CONTRACT_ADDRESSES_REVERSED[master]

            transaction = {
                "hash": hex_hash,
                "time": time,
                "fee": 50000000,
                "amount": amount,
                "sender": sender,
                "receiver": receiver,
                "currency": currency,
                "height": height,
                "payment": None,
            }
            transactions.append(transaction)

        new_transactions = []
        for t in transactions:
            if t['sender'] != t['receiver']:
                new_transactions.append(t)

        return new_transactions

    async def get_transaction(self: Self, tx_hash: str) -> list[TimedTransaction]:
        params = {
            "workchain": 0,
            "hash": tx_hash,
            "sort": "desc",
        }

        tx = None
        for _ in range(10):
            tx_data = self._rest.get(url="transactions", params=params)
            if tx_data["transactions"] and len(tx_data["transactions"]) > 0:
                tx = tx_data["transactions"][0]
                break
            await sleep(5)

        transactions = []
        if not tx or "in_msg" not in tx or "out_msgs" not in tx:
            return []
        parse_tx = self._parse_tx_json(tx)
        if len(parse_tx) != 0:
            transactions += parse_tx
        return transactions

    async def get_simple_block(self: Self) -> Block:
        if not self.client.inited:
            await self.client.start_up()

        info = await self.client.get_masterchain_info()
        height = info["last"]["seqno"]
        time = int(datetime.datetime.now().timestamp())
        return Block(
            height=height,
            time=time,
        )

    async def get_balance(self: Self, address, currency: str) -> int:
        if not self.client.inited:
            await self.client.start_up()

        for _ in range(30):
            try:
                if currency == "TON":
                    account = await self.client.get_account_state(address)
                    return account.balance

                owner_address = Address(address)
                request_stack = [owner_address.to_cell().begin_parse()]
                jetton_address_data = await self.client.run_get_method(
                    address=CONTRACT_ADDRESSES[currency],
                    method="get_wallet_address",
                    stack=request_stack,
                )
                jetton_slice: Slice = jetton_address_data[0]
                jetton_address = jetton_slice.load_address().to_str(
                    1,
                    1,
                    0,
                )
                jetton_data = await self.client.run_get_method(
                    address=jetton_address,
                    method="get_wallet_data",
                    stack=[],
                )
                return jetton_data[0]
            except Exception as e:
                self.client.start_up()
                log.error(e)
        return 0

    async def get_energy(self, address: str) -> dict:
        return await super().get_energy(address)

    async def _parse_tx(
            self,
            tx: Transaction,
            block: BlockIdExt = None,
            from_block=False,
    ) -> list[HeightTransaction]:
        transactions = []
        height = 0
        if block:
            height = block.seqno
        tx_hash = tx.cell.hash.hex()
        jetton_wallet = None
        if not from_block:
            for out in tx.out_msgs:
                raw_source = out.info.src
                sender = raw_source.to_str(
                    is_user_friendly=True,
                    is_bounceable=False,
                    is_url_safe=True,
                )
                ihr_fee = out.info.ihr_fee
                currency = "TON"
                if not out.info.dest:
                    continue
                body: Cell = out.body

                op_code = None
                body_slice = None
                fee = out.info.fwd_fee
                if len(body.bits) >= 32:
                    body_slice = body.begin_parse()
                    op_code = body_slice.load_uint(32)

                if op_code and body_slice:
                    jetton_wallet = out.info.dest.to_str(1, 1, 0)
                    amount, receiver, currency, master, owner = await self._parse_body(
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
                        fee = 9544014 + out.info.fwd_fee + tx.total_fees.grams
                else:  # It's native coin
                    raw_destination = out.info.dest
                    receiver = raw_destination.to_str(
                        is_user_friendly=True,
                        is_bounceable=False,
                        is_url_safe=True,
                    )
                    amount = out.info.value.grams + ihr_fee
                    fee = out.info.fwd_fee + tx.total_fees.grams

                transaction: HeightTransaction = {
                    "hash": tx_hash,
                    "time": tx.now,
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


        if len(tx.out_msgs) == 0 and tx.in_msg.info.dest:
            in_msg = tx.in_msg
            if not in_msg.info.src:
                return transactions

            body: Cell = in_msg.body

            sender = ""
            receiver = in_msg.info.dest.to_str(1, 1, 0)

            amount = 0
            currency = "TON"

            ihr_fee = in_msg.info.ihr_fee
            total_fees = tx.total_fees.grams

            op_code = None
            body_slice = None
            if len(body.bits) >= 32:
                body_slice = body.begin_parse()
                op_code = body_slice.load_uint(32)
            query_id= None
            if op_code and body_slice:
                body_slice = body.begin_parse()
                op_code = body_slice.load_uint(32)
                if op_code != 0x7362D09C:
                    return transactions
                query_id = body_slice.preload_uint(64)
                jetton_wallet = in_msg.info.src.to_str(1, 1, 0)
                amount, sender, currency, master, owner = await self._parse_body(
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
                raw_source = in_msg.info.src
                sender = raw_source.to_str(
                    is_user_friendly=True,
                    is_bounceable=False,
                    is_url_safe=True,
                )
                amount = in_msg.info.value.grams + ihr_fee - total_fees

            transaction: HeightTransaction = {
                "hash": tx_hash,
                "time": tx.now,
                "fee": in_msg.info.fwd_fee,
                "amount": amount,
                "sender": sender,
                "receiver": receiver,
                "currency": currency,
                "height": height,
                "payment": None,
                "jetton_wallet_address": jetton_wallet,
                "query_id":query_id,
            }
            transactions.append(transaction)
        elif tx.in_msg.info.src is None and tx.out_msgs[0].info.src is not None and from_block:
            currency = None
            jetton_wallet = tx.out_msgs[0].info.dest.to_str(1, 1, 0)
            fee = tx.out_msgs[0].info.fwd_fee

            if len(tx.in_msg.body.bits) <= 32:
                return transactions

            body_slice = tx.out_msgs[0].body.begin_parse()
            raw_source = tx.out_msgs[0].info.src
            sender = raw_source.to_str(
                is_user_friendly=True,
                is_bounceable=False,
                is_url_safe=True,
            )
            if sender == "UQCUO5-lg8Cli21x3cirehc-5TGwbycZSpzipJxcbq6Bjwpq":
                print("xx")
            if len(tx.out_msgs[0].body.bits) <= 32:
                return transactions
            op_code = body_slice.load_uint(32)
            if op_code != 260734629:
                return transactions
            query_id = body_slice.load_uint(64)
            amount = body_slice.load_coins()
            raw_desc = body_slice.load_address()
            receiver = raw_desc.to_str(
                is_user_friendly=True,
                is_bounceable=False,
                is_url_safe=True,
            )
            print(sender)
            print(receiver)
            transaction: HeightTransaction = {
                "hash": tx_hash,
                "time": tx.now,
                "fee": fee,
                "amount": amount,
                "sender": sender,
                "receiver": receiver,
                "currency": currency,
                "height": height,
                "payment": None,
                "jetton_wallet_address": jetton_wallet,
                "query_id": query_id,
            }
            transactions.append(transaction)

        return transactions

    async def _parse_body(self, body_slice, jetton_wallet: str, from_block=False):
        if not self.client.inited:
            await self.client.start_up()

        master = None
        owner = None
        currency = None
        if not from_block:
            success = False
            for _ in range(6):
                try:
                    jetton_info = await self.client.run_get_method(
                        address=Address(jetton_wallet),
                        method="get_wallet_data",
                        stack=[],
                    )
                    master_slice: Slice = jetton_info[2]
                    master = master_slice.load_address().to_str(
                        1,
                        1,
                        1,
                    )
                    owner_slice: Slice = jetton_info[1]
                    owner = owner_slice.load_address().to_str(
                        1,
                        1,
                        0,
                    )
                    currency = CONTRACT_ADDRESSES_REVERSED.get(master)
                    success = True
                    break
                except:
                    continue
            if not success:
                return None, None, None, None, None

        _ = body_slice.load_bits(64)  # ignore query_id
        amount = body_slice.load_coins()
        raw_wallet = body_slice.load_address()
        if not raw_wallet:
            return None, None, None, master, owner
        wallet = raw_wallet.to_str(1, 1, 0)

        return amount, wallet, currency, master, owner

    async def get_jeeton_wallet(self, jetton_wallet_address: str) -> dict | None:
        if not self.client.inited:
            await self.client.start_up()

        errno = None
        for _ in range(10):
            try:
                jetton_address = Address(jetton_wallet_address).to_str(
                    1,
                    1,
                    0,
                )
                jetton_data = await self.client.run_get_method(
                    address=jetton_address,
                    method="get_wallet_data",
                    stack=[],
                )
                master_slice: Slice = jetton_data[2]
                master = master_slice.load_address().to_str(
                    1,
                    1,
                    1,
                )
                owner_slice: Slice = jetton_data[1]
                owner = owner_slice.load_address().to_str(
                    1,
                    1,
                    0,
                )
                return {
                    "master": master,
                    "owner": owner,
                }
            except Exception as e:
                errno = e
        raise errno

    async def get_adjacent_tx(self, tx_hash: str) -> dict:
        params = {
            "hash": tx_hash,
        }
        tx = {}
        for _ in range(9):
            try:
                tx_data = self._rest.get(url="adjacentTransactions", params=params)
                if tx_data["transactions"]:
                    tx = tx_data["transactions"][0]
                    if "hash" in tx:
                        break
                await sleep(5)
            except Exception as e:
                log.error(e)

        return {
            "tx_hash": tx["hash"],
        }

    def _parse_tx_json(self, tx, from_block=False) -> list[HeightTransaction]:
        transactions = []
        height = int(tx["block_ref"]["seqno"])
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
                    amount, receiver, currency, master, owner = self._parse_body_json(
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
                amount, sender, currency, master, owner = self._parse_body_json(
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

    def _parse_body_json(self, body_slice, jetton_wallet: str, from_block=False):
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

    async def get_transaction_by_message(self: Self, body_hash: str) -> str:
        params = {
            "body_hash": body_hash,
            "direction": "in",
        }

        tx = {}
        for _ in range(6):
            try:
                tx_data = self._rest.get(url="transactionsByMessage", params=params)
                if tx_data["transactions"]:
                    tx = tx_data["transactions"][0]
                    break
                await sleep(5)
            except Exception as e:
                log.error(e)
        return tx["hash"]

    async def get_master_chain_shards(self: Self, seqno: int) -> dict:
        params = {
            "seqno": seqno,
            "offset": "0",
            "limit": "10",
        }

        blocks = []
        for _ in range(6):
            try:
                shards = self._rest.get(url="masterchainBlockShards", params=params)
                if shards["blocks"]:
                    blocks = shards["blocks"]
                    break
                await sleep(5)
            except Exception as e:
                log.error(e)
        return blocks
