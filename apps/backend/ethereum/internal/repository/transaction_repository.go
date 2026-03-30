package repository

import (
	"context"
	"fmt"
	"math/big"
	"strings"
	"time"

	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/jinzhu/copier"
	"github.com/xeptan/zion/apps/backend/ethereum/internal/config"
	db2 "github.com/xeptan/zion/apps/backend/ethereum/internal/gen/db"
	oapi "github.com/xeptan/zion/apps/backend/ethereum/internal/gen/ethoapi"
	"github.com/xeptan/zion/libs/openapi"
)

type TransactionRepository struct {
	pool       *pgxpool.Pool
	qr         *db2.Queries
	nativeCoin string
}

func NewTransactionRepository(cfg *config.Config) (*TransactionRepository, error) {
	poolConfig, err := pgxpool.ParseConfig(cfg.DatabaseURL)
	if err != nil {
		return nil, fmt.Errorf("postgres: %w", err)
	}

	poolConfig.MaxConnLifetime = time.Hour
	poolConfig.MaxConns = cfg.PoolSize
	poolConfig.MinConns = cfg.PoolSize / 2
	poolConfig.MaxConnIdleTime = time.Minute * 30
	poolConfig.HealthCheckPeriod = time.Minute
	poolConfig.ConnConfig.ConnectTimeout = time.Second * 10

	pool, err := pgxpool.NewWithConfig(context.Background(), poolConfig)
	if err != nil {
		return nil, fmt.Errorf("postgres: %w", err)
	}

	postgres := TransactionRepository{
		pool:       pool,
		qr:         db2.New(pool),
		nativeCoin: cfg.NativeCoin,
	}

	return &postgres, nil
}
func (d *TransactionRepository) Create(ctx context.Context, transaction *oapi.Transaction) (*oapi.Transaction, error) {
	var params db2.CreateTransactionParams

	err := copier.Copy(&params, transaction)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	params.NativeCoin = d.nativeCoin

	params.Amount = pgtype.Numeric{
		Int:   &transaction.Amount.Int,
		Exp:   0,
		Valid: true,
	}

	row, err := d.qr.CreateTransaction(ctx, params)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	var res oapi.Transaction

	err = copier.Copy(&res, row)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	value, err := row.Amount.Value()
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	res.Amount.SetString(value.(string), 10)

	return &res, nil
}

func (d *TransactionRepository) Update(ctx context.Context, transaction *oapi.UpdateTransactionRequest) (*oapi.Transaction, error) {
	var params db2.UpdateTransactionParams

	err := copier.Copy(&params, transaction)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}
	if transaction.Amount != nil {
		params.Amount = pgtype.Numeric{
			Int:   &transaction.Amount.Int,
			Exp:   0,
			Valid: true,
		}
	}

	row, err := d.qr.UpdateTransaction(ctx, params)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	var res oapi.Transaction

	err = copier.Copy(&res, row)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	value, err := row.Amount.Value()
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	res.Amount.SetString(value.(string), 10)

	return &res, nil
}

func (d *TransactionRepository) List(ctx context.Context, filter *oapi.ListTransactionsParams) ([]oapi.Transaction, error) {
	var params db2.ListTransactionsParams

	err := copier.Copy(&params, filter)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	params.NativeCoin = d.nativeCoin

	rows, err := d.qr.ListTransactions(ctx, params)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	var res []oapi.Transaction

	for _, row := range rows {
		var tx oapi.Transaction
		err = copier.Copy(&tx, row)

		amount := NumericToBigInt(row.Amount)
		if amount != nil {
			tx.Amount = openapi.BigInt{
				Int: *amount,
			}
		}
		if filter.Raw == nil || *filter.Raw == false {
			for symbol, contractAddress := range config.ValidTokens {
				if strings.ToLower(contractAddress) == strings.ToLower(tx.Currency) {
					tx.Currency = symbol
				}
			}
		}

		tx.Time = &tx.BlockTime
		tx.Hash = &tx.TxHash

		res = append(res, tx)

	}

	return res, nil
}

func NumericToBigInt(n pgtype.Numeric) *big.Int {
	if !n.Valid {
		return nil // Handle NULLs as needed
	}

	// Create a copy to avoid modifying the original
	res := new(big.Int).Set(n.Int)

	if n.Exp == 0 {
		return res
	}

	// Calculate scaling factor: 10^|Exp|
	ten := big.NewInt(10)

	if n.Exp > 0 {
		scale := new(big.Int).Exp(ten, big.NewInt(int64(n.Exp)), nil)
		res.Mul(res, scale)
	} else {
		scale := new(big.Int).Exp(ten, big.NewInt(int64(-n.Exp)), nil)
		res.Quo(res, scale)
	}

	return res
}
