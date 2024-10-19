from decimal import (
    Decimal,
    ROUND_DOWN,
)


def htx_quantize(coin, amount):
    precision = 2
    match coin:
        case "usdt":
            precision = 8
        case "btc":
            precision = 6
        case "eth":
            precision = 4

    amount = Decimal(amount)

    amount = amount.quantize(
        Decimal(str(10 ** (-precision))),
        rounding=ROUND_DOWN,
    )

    return float(amount)
