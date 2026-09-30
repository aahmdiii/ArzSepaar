package blockchain

import (
	"context"
	"math/big"

	oapi "github.com/ilyagroup/arzsepaar/apps/backend/evm/internal/gen/evmoapi"
)

type Backend interface {
	CreateWallet(_ context.Context) (*oapi.Wallet, error)
	GetHeight(ctx context.Context) (*uint64, error)
	SendTransaction(ctx context.Context, sender string, ok string, receiver string, amount big.Int) (*string, error)
	SendTokenTransaction(
		ctx context.Context,
		sender string,
		pk string,
		receiver string,
		amount big.Int,
		contractAddress string,
	) (*string, error)
	GetBlock(
		ctx context.Context,
		blockNumber int64,
	) (*oapi.Block, error)
	GetBalance(ctx context.Context, address string, contractAddress *string) (*big.Int, error)
	GetTransaction(ctx context.Context, txHash string) (*oapi.Transaction, error)
	GetSymbol(_ context.Context, contractAddress string) (*string, error)
	IsValidTronFormat(address string) bool
	GetFee(ctx context.Context, currency *string) (*big.Int, error)
}
