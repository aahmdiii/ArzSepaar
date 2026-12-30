package repository

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/ilyagroup/arzsepaar/apps/backend/evm/internal/config"
	db2 "github.com/ilyagroup/arzsepaar/apps/backend/evm/internal/gen/db"
)

type Repository struct {
	Wallet      WalletRepository
	Block       BlockRepository
	Transaction TransactionRepository
}

func NewRepository(cfg *config.Config) (*Repository, error) {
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

	wallet := WalletRepository{
		pool:       pool,
		qr:         db2.New(pool),
		nativeCoin: cfg.NativeCoin,
	}

	block := BlockRepository{
		pool:       pool,
		qr:         db2.New(pool),
		nativeCoin: cfg.NativeCoin,
	}

	transaction := TransactionRepository{
		pool:       pool,
		qr:         db2.New(pool),
		nativeCoin: cfg.NativeCoin,
	}

	repo := Repository{
		Wallet:      wallet,
		Block:       block,
		Transaction: transaction,
	}
	return &repo, nil
}
