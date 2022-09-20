from datetime import datetime
from enum import Enum

from tronpy.abi import (
    trx_abi,
    to_base58check_address
)

from sun.libs.tron import CONTRACT_ADDRESSES_REVERSED
from sun.libs.tron import Tron
from sun.srvs.tron_api.api.exceptions import TransactionInvalidException
from sun.srvs.tron_api.api.settings import DATE_TIME_FORMAT

CONTRACT_ADDRESSES: dict = {"tether": "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t"}

CONTRACT_ADDRESSES_REVERSED: dict = {
    v: k for k, v in CONTRACT_ADDRESSES.items()
}


class TransactionType(str, Enum):
    TRX: str = "trx"
    TOKEN: str = "token"


class TransactionManipulator:
    def __init__(self, shared_tron: Tron):
        self.tron = shared_tron

    def parse_transactions(self, transactions: list[dict]) -> list[dict]:
        """
        Parse and filter block transactions
        :param transactions: raw block transactions
        :return: parsed and filtered block transactions
        """
        transactions_parsed = []
        for transaction in transactions:

            # try to validate and process transaction
            try:

                # validate generally
                self._validate_transaction_generally(transaction)

                # check transaction type
                transaction_type = self._get_transaction_type(transaction)

                # validate transaction
                # this will raise an exception if it got validation error
                # otherwise it will not change anything in transaction
                if transaction_type == TransactionType.TRX:
                    self._validate_trx_transaction(transaction)
                    transaction_details = self._get_trx_transaction_details(
                        transaction
                    )

                else:
                    partial_details = (
                        self._get_token_transaction_partial_details(
                            transaction
                        )
                    )
                    self._validate_token_transaction(
                        transaction, partial_details
                    )
                    transaction_details = self._get_token_transaction_details(
                        transaction, partial_details
                    )

                transaction_details = {
                    **transaction_details,
                    "tx_id": transaction["txID"],
                }

                transactions_parsed.append(transaction_details)
            except TransactionInvalidException:
                pass

        return transactions_parsed

    def _get_trx_transaction_details(self, transaction: dict) -> dict:
        """
        Get final TRX transaction
        :param transaction: transaction as dict
        :return: finalized transaction
        """
        transaction_details = transaction["raw_data"]["contract"][0][
            "parameter"
        ]["value"]

        # sometimes it contains "41" string in it
        if "41" in transaction_details["to_address"]:
            to_address = self._normalize_address(
                transaction_details["to_address"]
            )
        else:
            to_address = transaction_details["to_address"]

        if "41" in transaction_details["owner_address"]:
            owner_address = self._normalize_address(
                transaction_details["owner_address"]
            )
        else:
            owner_address = transaction_details["owner_address"]

        transaction_details = {
            "amount": transaction_details["amount"],
            "to_address": to_address,
            "owner_address": owner_address,
            "coin": "trx",
        }

        return transaction_details

    @staticmethod
    def _get_token_transaction_details(
        transaction: dict, details: list[dict]
    ) -> dict:
        """
        Create final token transaction
        :param transaction: transaction as dict
        :param details: partial details of transaction
        :return: finalized transaction
        """
        transaction_details = {
            **details[0],
            "tx_id": transaction["txID"],
        }
        return transaction_details

    def _normalize_address(self, address: str) -> str:
        """
        Normalize addresses starting with 41 character
        :param address: address starting with 41 character
        :return: Normalized address
        """
        return self.tron.client.to_base58check_address(address)

    def _validate_trx_transaction(self, transaction: dict) -> None:
        """
        Validate TRX transaction
        :param transaction: transaction as dict
        :return:
        """
        # general transaction validation
        # self._validate_transaction_generally(transaction)
        pass

    def _validate_token_transaction(
        self, transaction: dict, details: list[dict]
    ) -> None:
        """
        Validate token transaction
        :param transaction: transaction as dict
        :param details:
        :return:
        """

        # general transaction validation
        # self._validate_transaction_generally(transaction)

        # validate transaction details retrieving from tron package
        (
            is_valid,
            self.latest_processed_transaction,
        ) = self.tron.parse_contract_transaction(transaction["txID"])
        if not is_valid:
            raise TransactionInvalidException(
                "retrieve token transaction details"
            )

        # validate transaction details extraction from result
        if len(details) == 0:
            raise TransactionInvalidException("get token transaction details")

    @staticmethod
    def _validate_transaction_generally(transaction: dict) -> None:
        """
        Validate transaction generally
        :param transaction: transaction as dict
        :return:
        """
        # discard unsuccessful transactions
        if transaction["ret"][0]["contractRet"] != "SUCCESS":
            raise TransactionInvalidException("check successfulness")

        # valid transactions are only in this list
        # ['TransferContract', 'TransferAssetContract', 'TriggerSmartContract']
        transaction_type = transaction["raw_data"]["contract"][0]["type"]
        if transaction_type not in {
            "TransferContract",
            "TransferAssetContract",
            "TriggerSmartContract",
        }:
            raise TransactionInvalidException("check transaction type")

    def _get_token_transaction_partial_details(
        self, transaction: dict
    ) -> list[dict]:
        """
        Get Partial transaction details for token transactions
        :param transaction: transaction as dict
        :return:
        """
        is_valid: bool = False
        transaction_details2: list = []

        try:
            for contract in transaction['raw_data']['contract']:

                # check for transaction type
                if (
                    contract['parameter']['value']["contract_address"]
                    not in CONTRACT_ADDRESSES_REVERSED
                ):
                    print(
                        "get token transaction details"
                    )
                    continue

                raw_data = str(contract['parameter']['value']['data'])
                # print(raw_data)
                raw_data = raw_data.replace('41', '00')
                sub = raw_data[8:]
                # sub = raw_data
                b = bytes.fromhex(sub)

                types = ['address', 'uint256']
                # data = trx_abi.decode_abi(types, str.encode(sub))
                try:
                    data = trx_abi.decode_abi(types, b)
                except Exception as ex:
                    print("*" * 100)
                    print(str(ex))

                raw_owner_address = str(
                    contract['parameter']['value']['owner_address'])
                owner_address = to_base58check_address(raw_owner_address)
                raw_contract_address = str(
                    contract['parameter']['value']['contract_address'])
                contract_address = to_base58check_address(raw_contract_address)

                # print(data)
                address = data[0]
                value = data[1]
                transaction_details2.append(
                    {
                        'to_address': address,
                        'amount': value,
                        'owner_address': owner_address,
                        "coin": CONTRACT_ADDRESSES_REVERSED[
                            contract_address
                        ],
                    })
                is_valid = True
        except Exception as e:
            print(e)

        # (is_valid, transaction_details) = self.tron.parse_contract_transaction(
        #     transaction["txID"]
        # )

        # validate transaction details retrieving from tron package
        if not is_valid:
            raise TransactionInvalidException("get token transaction details")
        return transaction_details2

    @staticmethod
    def _get_transaction_type(transaction: dict) -> str:
        """
        Get transaction with examining some constraints
        :param transaction: transaction as dict
        :return: transaction type
        """
        if (
            "to_address"
            in transaction["raw_data"]["contract"][0]["parameter"]["value"]
        ):
            return TransactionType.TRX

        else:
            return TransactionType.TOKEN


class BlockManipulator:
    @classmethod
    def append_block_datetime(
        cls, block: dict, transactions: list[dict]
    ) -> list[dict]:
        transactions = [
            {
                **transaction,
                "tx_datetime": datetime.fromtimestamp(
                    block["block_header"]["raw_data"]["timestamp"] / 1000
                ).strftime(DATE_TIME_FORMAT),
            }
            for transaction in transactions
        ]
        return transactions
