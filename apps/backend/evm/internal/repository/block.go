package repository

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/jinzhu/copier"
	db2 "github.com/ilyagroup/arzsepaar/apps/backend/evm/internal/gen/db"
	oapi "github.com/ilyagroup/arzsepaar/apps/backend/evm/internal/gen/evmoapi"
)

type BlockRepository struct {
	pool       *pgxpool.Pool
	qr         *db2.Queries
	nativeCoin string
}

func (d *BlockRepository) CreateOrUpdate(ctx context.Context, latestBlock *oapi.LatestBlock) (*oapi.LatestBlock, error) {
	var params db2.CreateOrUpdateBlockParams

	params.NativeCoin = d.nativeCoin
	params.Hash = latestBlock.Hash
	params.Height = int64(latestBlock.Height)

	row, err := d.qr.CreateOrUpdateBlock(ctx, params)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	var res oapi.LatestBlock

	err = copier.Copy(&res, row)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	return &res, nil
}
func (d *BlockRepository) GetOne(ctx context.Context) (*oapi.LatestBlock, error) {
	row, err := d.qr.GetLatestBlock(ctx, d.nativeCoin)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	var res oapi.LatestBlock

	err = copier.Copy(&res, row)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	return &res, nil
}
