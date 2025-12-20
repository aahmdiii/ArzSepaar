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

type BlockRepository struct {
	qr *db2.Queries
}

func NewBlockRepository(cfg *config.Config) (*BlockRepository, error) {
	conn, err := pgx.Connect(context.Background(), cfg.DatabaseURL)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

	postgres := BlockRepository{
		qr: db2.New(conn),
	}

	return &postgres, nil
}
func (d *BlockRepository) CreateOrUpdate(ctx context.Context, latestBlock *oapi.LatestBlock) (*oapi.LatestBlock, error) {
	var params db2.CreateOrUpdateBlockParams

	err := copier.Copy(&params, latestBlock)
	if err != nil {
		return nil, fmt.Errorf("database: %w", err)
	}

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
	row, err := d.qr.GetLatestBlock(ctx)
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
