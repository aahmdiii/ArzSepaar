package repository

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/jinzhu/copier"
	"github.com/ilyagroup/arzsepaar/apps/backend/ton/internal/config"
	db2 "github.com/ilyagroup/arzsepaar/apps/backend/ton/internal/gen/db"
	oapi "github.com/ilyagroup/arzsepaar/apps/backend/ton/internal/gen/tonoapi"
)

type WalletRepository struct {
	pool *pgxpool.Pool
	qr   *db2.Queries
}

func NewWalletRepository(cfg *config.Config) (*WalletRepository, error) {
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

	postgres := WalletRepository{
		pool: pool,
		qr:   db2.New(pool),
	}

	return &postgres, nil
}
func (d *WalletRepository) Create(ctx context.Context, wallet oapi.Wallet) (*oapi.Wallet, error) {
	var params db2.CreateWalletParams

	err := copier.Copy(&params, wallet)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	row, err := d.qr.CreateWallet(ctx, params)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	var res oapi.Wallet

	err = copier.Copy(&res, row)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	return &res, nil
}
func (d *WalletRepository) GetOne(ctx context.Context, address string) (*oapi.Wallet, error) {
	row, err := d.qr.GetWallet(ctx, address)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	var res oapi.Wallet

	err = copier.Copy(&res, row)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	return &res, nil
}
func (d *WalletRepository) List(
	ctx context.Context,
	limit int,
	offset int,
) ([]oapi.Wallet, *bool, error) {
	total, err := d.qr.CountWallet(ctx)
	if err != nil {
		return nil, nil, fmt.Errorf("database: %w", err)
	}

	var params db2.ListWalletsParams

	params.Limit = int32(limit)
	params.Offset = int32(offset)

	rows, err := d.qr.ListWallets(ctx, params)
	if err != nil {
		return nil, nil, fmt.Errorf("database: %w", err)
	}

	var wallets []oapi.Wallet

	err = copier.Copy(&wallets, rows)
	if err != nil {
		return nil, nil, fmt.Errorf("database: %w", err)
	}

	more := (limit + offset) < int(total)

	return wallets, &more, nil
}
