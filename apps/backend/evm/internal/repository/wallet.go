package repository

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/jinzhu/copier"
	db2 "github.com/ilyagroup/arzsepaar/apps/backend/evm/internal/gen/db"
	oapi "github.com/ilyagroup/arzsepaar/apps/backend/evm/internal/gen/evmoapi"
)

type WalletRepository struct {
	pool       *pgxpool.Pool
	qr         *db2.Queries
	nativeCoin string
}

// NewWalletRepository Use connection pool
func (d *WalletRepository) Create(ctx context.Context, wallet oapi.Wallet) (*oapi.Wallet, error) {
	var params db2.CreateWalletParams

	err := copier.Copy(&params, wallet)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	params.NativeCoin = d.nativeCoin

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
	params := db2.GetWalletParams{
		Address:    address,
		NativeCoin: d.nativeCoin,
	}

	row, err := d.qr.GetWallet(ctx, params)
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
func (d *WalletRepository) List(ctx context.Context, limit int, offset int) ([]oapi.Wallet, *bool, error) {
	total, err := d.qr.CountWallet(ctx)
	if err != nil {
		return nil, nil, fmt.Errorf("database: %w", err)
	}

	var params db2.ListWalletsParams

	params.Limit = int32(limit)
	params.Offset = int32(offset)
	//params.NativeCoin = d.nativeCoin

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
func (d *WalletRepository) Update(ctx context.Context, address string, nativeCoin string) (*oapi.Wallet, error) {
	params := db2.UpdateWalletNativeCoinParams{
		NativeCoin: nativeCoin,
		Address:    address,
	}

	row, err := d.qr.UpdateWalletNativeCoin(ctx, params)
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
