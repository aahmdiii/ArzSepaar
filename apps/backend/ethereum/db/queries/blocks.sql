-- name: GetLatestBlock :one
SELECT height,
       hash,
       created_at,
       updated_at
FROM blocks
where native_coin = sqlc.arg('native_coin')
order by height desc LIMIT 1;

-- name: CreateOrUpdateBlock :one
INSERT INTO blocks (height,
                    hash,
                    native_coin)
VALUES (sqlc.arg('height'),
        sqlc.arg('hash'),
        sqlc.arg('native_coin')) ON CONFLICT (native_coin)
    DO
UPDATE SET
    height = sqlc.arg('height'),
    hash = sqlc.arg('hash'),
    updated_at = NOW() RETURNING *;


