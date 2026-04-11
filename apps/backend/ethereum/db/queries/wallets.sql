-- name: GetWallet :one
SELECT id,
       private_key,
       address,
       used_at,
       created_at,
       updated_at
FROM wallets
WHERE address = sqlc.arg('address')
AND native_coin = sqlc.arg('native_coin')
LIMIT 1;

-- name: ListWallets :many
SELECT id,
       address,
       used_at,
       created_at,
       updated_at
FROM wallets
-- WHERE native_coin = sqlc.arg('native_coin')
ORDER BY created_at LIMIT sqlc.arg('limit')
OFFSET sqlc.arg('offset');

-- name: CountWallet :one
SELECT count(*) FROM wallets;

-- name: CreateWallet :one
INSERT INTO wallets (private_key,
                     address,
                     native_coin)
VALUES (sqlc.arg('private_key'),
        sqlc.arg('address'),
        sqlc.arg('native_coin')) RETURNING *;

-- name: UpdateWallet :one
UPDATE wallets
SET used_at    = COALESCE(sqlc.narg('used_at'), used_at),
    updated_at = NOW()
WHERE id = sqlc.arg('id') RETURNING *;

-- name: UpdateWalletNativeCoin :one
UPDATE wallets
SET native_coin    = sqlc.arg('native_coin'),
    updated_at = NOW()
WHERE address = sqlc.arg('address') RETURNING *;

-- name: DeleteWallet :execrows
DELETE
FROM wallets
WHERE id = sqlc.arg('id');
