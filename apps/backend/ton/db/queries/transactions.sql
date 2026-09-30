-- name: GetTransaction :one
SELECT id,
       tx_hash,
       sender,
       receiver,
       amount,
       height,
       fee,
       synced,
       currency,
       block_time,
       created_at,
       updated_at,
       query_id
FROM transactions
WHERE id = sqlc.arg('id') LIMIT 1;

-- name: ListTransactions :many
SELECT id,
       tx_hash,
       sender,
       receiver,
       amount,
       height,
       fee,
       synced,
       currency,
       block_time,
       created_at,
       updated_at,
       query_id
FROM transactions
WHERE (sqlc.narg('tx_hash')::text IS NULL OR tx_hash = sqlc.narg('tx_hash')::text)
  AND ((sqlc.narg('address')::text IS NULL OR sender ilike sqlc.narg('address')::text)
    OR (sqlc.narg('address')::text IS NULL OR receiver ilike sqlc.narg('address')::text))
  AND (sqlc.narg('synced')::BOOLEAN IS NULL OR synced = sqlc.narg('synced')::BOOLEAN)
  AND (sqlc.narg('query_id')::text IS NULL OR query_id = sqlc.narg('query_id')::text)
ORDER BY created_at LIMIT sqlc.arg('limit')
OFFSET sqlc.arg('offset');

-- name: CreateTransaction :one
INSERT INTO transactions (tx_hash,
                          sender,
                          receiver,
                          amount,
                          currency,
                          block_time,
                          height,
                          fee,
                          query_id)
VALUES (sqlc.arg('tx_hash'),
        sqlc.arg('sender'),
        sqlc.arg('receiver'),
        sqlc.arg('amount'),
        sqlc.arg('currency'),
        sqlc.arg('block_time'),
        sqlc.arg('height'),
        sqlc.arg('fee'),
        sqlc.narg('query_id')) RETURNING *;

-- name: UpdateTransaction :one
UPDATE transactions
SET tx_hash    = COALESCE(sqlc.narg('tx_hash'), tx_hash),
    sender     = COALESCE(sqlc.narg('sender'), sender),
    receiver   = COALESCE(sqlc.narg('receiver'), receiver),
    amount     = COALESCE(sqlc.narg('amount'), amount),
    currency   = COALESCE(sqlc.narg('currency'), currency),
    block_time = COALESCE(sqlc.narg('block_time'), block_time),
    height     = COALESCE(sqlc.narg('height'), height),
    fee        = COALESCE(sqlc.narg('fee'), fee),
    synced     = COALESCE(sqlc.narg('synced'), synced),
    updated_at = NOW()
WHERE tx_hash = sqlc.arg('tx_hash') RETURNING *;

-- name: DeleteTransaction :execrows
DELETE
FROM transactions
WHERE id = sqlc.arg('id');
