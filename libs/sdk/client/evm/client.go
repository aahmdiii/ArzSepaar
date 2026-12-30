package evm

import (
	"context"
	"errors"

	"github.com/google/uuid"
	"github.com/ilyagroup/arzsepaar/backend/libs/pkg/gen/evm-api"
	"github.com/ilyagroup/arzsepaar/libs/openapi"
	"go.temporal.io/sdk/activity"
)

type Client struct {
	ethClient client.ClientWithResponses
}

func New(url string) (*Client, error) {
	ethClient, err := client.NewClientWithResponses(url)
	if err != nil {
		return nil, err
	}

	return &Client{
		ethClient: *ethClient,
	}, nil
}

func (c *Client) GetLatestHeight(ctx context.Context) (*uint64, error) {
	res, err := c.ethClient.GetHeightWithResponse(ctx)
	if err != nil {
		return nil, err
	}

	return res.JSON200.Height, nil
}

type BlockResponse struct {
	Block          *client.Block
	NotFound       *client.NotFound
	CurrentAttempt *int32
}

func (c *Client) GetBlock(ctx context.Context, height int64) (*BlockResponse, error) {
	activityInfo := activity.GetInfo(ctx)
	currentAttempt := activityInfo.Attempt

	res, err := c.ethClient.GetBlockWithResponse(ctx, height)
	if err != nil {
		logger := activity.GetLogger(ctx)

		blockResponse := BlockResponse{
			Block:          nil,
			NotFound:       nil,
			CurrentAttempt: &currentAttempt,
		}

		logger.Error("GetBlock failed", "height", height, "err", err)
		return &blockResponse, nil
	}

	if res.HTTPResponse.StatusCode >= 300 {
		return nil, errors.New(res.HTTPResponse.Status)
	}

	blockResponse := BlockResponse{
		Block:          res.JSON200,
		NotFound:       res.JSON404,
		CurrentAttempt: &currentAttempt,
	}

	return &blockResponse, nil
}

func (c *Client) CreateTransaction(ctx context.Context, tx *client.Transaction) (*client.Transaction, error) {
	res, err := c.ethClient.CreateTransactionWithResponse(ctx, *tx)
	if err != nil {
		return nil, err
	}

	return res.JSON201, nil
}

func (c *Client) SendNativeCoin(ctx context.Context, body client.SendTransaction) (*client.SendTransactionResponse, error) {
	res, err := c.ethClient.SendNativeWithResponse(ctx, body)
	if err != nil {
		return nil, err
	}

	return res.JSON201, nil
}

func (c *Client) SendToken(
	ctx context.Context,
	body client.SendTokenTransaction,
	idempotencyKey *string,
) (*client.SendTransactionResponse, error) {
	params := client.SendTokenParams{}
	if idempotencyKey != nil {
		idempotencyUuid := uuid.MustParse(*idempotencyKey)
		params.XIdempotencyKey = &idempotencyUuid
	}

	res, err := c.ethClient.SendTokenWithResponse(ctx, &params, body)
	if err != nil {
		return nil, err
	}

	return res.JSON201, nil
}

func (c *Client) GetWallet(ctx context.Context, address string) (*client.Wallet, error) {
	res, err := c.ethClient.GetWalletWithResponse(ctx, address)
	if err != nil {
		return nil, err
	}

	return res.JSON200, nil
}
func (c *Client) GetBalance(ctx context.Context, address string, currency string) (*openapi.BigInt, error) {
	params := client.GetBalanceParams{
		Address:  address,
		Currency: currency,
	}
	res, err := c.ethClient.GetBalanceWithResponse(ctx, &params)
	if err != nil {
		return nil, err
	}

	return &res.JSON200.Balance, nil
}
func (c *Client) GetSymbol(ctx context.Context, contractAddress string) (*string, error) {
	res, err := c.ethClient.GetSymbolWithResponse(ctx, contractAddress)
	if err != nil {
		return nil, err
	}

	return res.JSON200, nil
}

func (c *Client) GetLatestBlock(ctx context.Context) (*client.LatestBlock, error) {
	res, err := c.ethClient.GetLatestBlockWithResponse(ctx)
	if err != nil {
		return nil, err
	}

	return res.JSON200, nil
}

func (c *Client) CreateOrUpdateLatestBlock(ctx context.Context, latestBlock *client.LatestBlock) (*client.LatestBlock, error) {
	res, err := c.ethClient.CreateOrUpdateLatestBlockWithResponse(ctx, *latestBlock)
	if err != nil {
		return nil, err
	}

	return res.JSON200, nil
}

func (c *Client) GetAllWallets(ctx context.Context, offset int) (*client.ListWallet, error) {
	params := client.ListWalletParams{
		Limit:  1000,
		Offest: offset,
	}

	res, err := c.ethClient.ListWalletWithResponse(ctx, &params)
	if err != nil {
		return nil, err
	}

	return res.JSON200, nil
}

func (c *Client) ListTransactions(ctx context.Context, address string, txHash *string) (*[]client.Transaction, error) {
	synced := false
	raw := true

	params := client.ListTransactionsParams{
		Address: &address,
		TxHash:  txHash,
		Synced:  &synced,
		Raw:     &raw,
	}

	res, err := c.ethClient.ListTransactionsWithResponse(ctx, &params)
	if err != nil {
		return nil, err
	}

	return res.JSON200, nil
}

func (c *Client) SyncTransaction(ctx context.Context, txHash string) (*client.Transaction, error) {
	synced := true

	params := client.UpdateTransactionJSONRequestBody{
		Synced: &synced,
		TxHash: &txHash,
	}

	res, err := c.ethClient.UpdateTransactionWithResponse(ctx, params)
	if err != nil {
		return nil, err
	}

	return res.JSON200, nil
}
