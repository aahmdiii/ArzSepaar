ALTER TABLE blocks
DROP
COLUMN IF EXISTS native_coin;

ALTER TABLE transactions
DROP
COLUMN IF EXISTS native_coin;

ALTER TABLE wallets
DROP
COLUMN IF EXISTS native_coin;