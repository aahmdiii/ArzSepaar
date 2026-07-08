-- name: GetWallet :one
SELECT
    id,
    private_key,
    address,
    used_at,
    created_at,
    updated_at
FROM wallets
WHERE address = sqlc.arg('address')
LIMIT 1;

-- name: ListWallets :many
SELECT
    id,
    address,
    used_at,
    created_at,
    updated_at
FROM wallets
ORDER BY created_at
LIMIT sqlc.arg('limit') OFFSET sqlc.arg('offset');

-- name: CreateWallet :one
INSERT INTO wallets (
    private_key,
    address
)
VALUES (
        sqlc.arg('private_key'),
        sqlc.arg('address')
       )
RETURNING *;

-- name: UpdateWallet :one
UPDATE wallets
SET
    used_at = COALESCE(sqlc.narg('used_at'), used_at),
    updated_at = NOW()
WHERE id = sqlc.arg('id')
RETURNING *;

-- name: DeleteWallet :execrows
DELETE
FROM wallets
WHERE id = sqlc.arg('id');


-- name: CountWallet :one
SELECT count(*) FROM wallets;
