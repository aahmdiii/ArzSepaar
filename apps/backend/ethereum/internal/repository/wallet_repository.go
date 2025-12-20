package repository

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jinzhu/copier"
	"github.com/xeptan/zion/apps/backend/ethereum/internal/config"
	db2 "github.com/xeptan/zion/apps/backend/ethereum/internal/gen/db"
	oapi "github.com/xeptan/zion/apps/backend/ethereum/internal/gen/ethoapi"
)

type WalletRepository struct {
	qr *db2.Queries
}

func NewWalletRepository(cfg *config.Config) (*WalletRepository, error) {
	conn, err := pgx.Connect(context.Background(), cfg.DatabaseURL)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	postgres := WalletRepository{
		qr: db2.New(conn),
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
func (d *WalletRepository) List(ctx context.Context) ([]oapi.Wallet, error) {
	var params db2.ListWalletsParams

	params.Limit = 1000
	params.Offset = 0

	rows, err := d.qr.ListWallets(ctx, params)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	var wallets []oapi.Wallet

	err = copier.Copy(&wallets, rows)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	return wallets, nil
}
