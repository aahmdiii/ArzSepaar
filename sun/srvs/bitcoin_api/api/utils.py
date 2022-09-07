from sun.libs.bitcoin.bitcoin import Bitcoin


class TransactionManipulator:
    def __init__(self, shared_bitcoin: Bitcoin):
        self.bitcoin = shared_bitcoin

    def parse_transactions(self, transactions: list[dict]) -> list[dict]:
        transactions_parsed = []
        for transaction in transactions:
            # discard miming transactions
            if transaction["valueIn"] == "0":
                continue

            is_valid, transaction_details = self._get_transaction_details(
                transaction)
            if is_valid:
                transactions_parsed.append(transaction_details)
        return transactions_parsed

    @staticmethod
    def _get_transaction_details(transaction: dict) -> (bool, dict):
        is_valid: bool = True
        transaction_details: dict | None = None
        transaction_details = transaction

        return is_valid, transaction_details
