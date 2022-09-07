from starlette.routing import Route

from sun.srvs.bitcoin_api.api.endpoints import get_block_transactions, get_account_balance, get_new_wallet, send_transaction, \
    get_block, get_latest_block_transactions, get_latest_block, ping

routes = [
    Route('/ping/', ping, methods=['GET']),
    Route('/blocks/latest/', get_latest_block, methods=['GET']),
    Route(
        '/transactions/latest/',
        get_latest_block_transactions,
        methods=['GET']
    ),
    Route('/blocks/', get_block, methods=['GET']),
    Route('/transactions/', get_block_transactions, methods=['GET']),
    Route('/wallets/balance/', get_account_balance, methods=['GET']),
    Route('/wallets/new/', get_new_wallet, methods=['GET']),
    Route('/transactions/', send_transaction, methods=['POST']),
]
