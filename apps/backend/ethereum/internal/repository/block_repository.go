package repository

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/jinzhu/copier"
	"github.com/xeptan/zion/apps/backend/ethereum/internal/config"
	db2 "github.com/xeptan/zion/apps/backend/ethereum/internal/gen/db"
	oapi "github.com/xeptan/zion/apps/backend/ethereum/internal/gen/ethoapi"
)

type BlockRepository struct {
	pool       *pgxpool.Pool
	qr         *db2.Queries
	nativeCoin string
}

func NewBlockRepository(cfg *config.Config) (*BlockRepository, error) {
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

	postgres := BlockRepository{
		pool:       pool,
		qr:         db2.New(pool),
		nativeCoin: cfg.NativeCoin,
	}

	return &postgres, nil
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
