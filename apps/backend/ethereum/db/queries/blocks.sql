-- name: GetLatestBlock :one
SELECT height,
       hash,
       created_at,
       updated_at
FROM blocks
order by height desc LIMIT 1;

-- name: CreateOrUpdateBlock :one
INSERT INTO blocks (height,
                    hash)
VALUES (sqlc.arg('height'),
        sqlc.arg('hash')) ON CONFLICT (id)
    DO
UPDATE SET
    height = sqlc.arg('height'),
    hash = sqlc.arg('hash'),
    updated_at = NOW() RETURNING *;


