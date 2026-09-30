package server

import (
	"context"
	"errors"
	"fmt"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/idempotency"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/gofiber/fiber/v2/middleware/recover"
	"github.com/gofiber/storage/redis/v3"
	"github.com/jinzhu/copier"
	"github.com/ilyagroup/arzsepaar/apps/backend/evm/internal/blockchain"
	"github.com/ilyagroup/arzsepaar/apps/backend/evm/internal/config"
	oapi "github.com/ilyagroup/arzsepaar/apps/backend/evm/internal/gen/evmoapi"
	repository2 "github.com/ilyagroup/arzsepaar/apps/backend/evm/internal/repository"
	"github.com/ilyagroup/arzsepaar/apps/backend/evm/internal/temporal"
	"github.com/ilyagroup/arzsepaar/libs/encrtption"
	"github.com/ilyagroup/arzsepaar/libs/openapi"
)

type Server struct {
	blockchain     blockchain.Backend
	encryption     *encryption.Encryption
	repository     *repository2.Repository
	temporalClient *temporal.Temporal
	app            *fiber.App
	cfg            *config.Config
}

// Ensure that Server implements the StrictServerInterface interface at compile time.
var _ oapi.StrictServerInterface = (*Server)(nil)

func New(
	cfg config.Config,
	blockchain blockchain.Backend,
	repository *repository2.Repository,
	encryption *encryption.Encryption,
	temporalClient *temporal.Temporal,
) (*Server, error) {
	app := fiber.New(fiber.Config{
		ReadTimeout:  cfg.ReadTimeout,
		WriteTimeout: cfg.WriteTimeout,
		IdleTimeout:  cfg.IdleTimeout,
	})

	store := redis.New(redis.Config{
		URL: cfg.RedisURL,
	})

	idemConfig := idempotency.Config{
		Lifetime:  time.Hour * 7,
		KeyHeader: "x-idempotency-key",
		Storage:   store,
	}
	app.Use(idempotency.New(idemConfig))

	app.Use(logger.New())
	app.Use(recover.New())

	srv := &Server{
		app:            app,
		cfg:            &cfg,
		blockchain:     blockchain,
		encryption:     encryption,
		repository:     repository,
		temporalClient: temporalClient,
	}

	strict := oapi.NewStrictHandler(srv, nil)

	oapi.RegisterHandlers(app, strict)

	return srv, nil
}

func (s *Server) Start() {
	// Channel to listen for errors coming from the listener
	serverErrors := make(chan error, 1)

	// Start the server
	go func() {
		log.Printf("Starting server on %s", s.cfg.ListenAddress)

		serverErrors <- s.app.Listen(s.cfg.ListenAddress)
	}()

	// Channel to listen for an interrupt or terminate signal from the OS
	shutdown := make(chan os.Signal, 1)
	signal.Notify(shutdown, os.Interrupt, syscall.SIGTERM)

	// Blocking main and waiting for shutdown or server errors
	select {
	case err := <-serverErrors:
		log.Fatalf("Error starting server: %v", err)

	case <-shutdown:
		err := s.app.ShutdownWithTimeout(s.cfg.ShutdownTimeout)
		if err != nil {
			log.Printf("Error during server shutdown: %v", err)
		}

		log.Println("Server gracefully stopped")
	}

}

func (s *Server) CreateWallet(
	ctx context.Context,
	_ oapi.CreateWalletRequestObject,
) (oapi.CreateWalletResponseObject, error) {
	wallet, err := s.blockchain.CreateWallet(ctx)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	privateKey, err := s.encryption.Encrypt(wallet.PrivateKey)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	wallet.PrivateKey = privateKey

	_, err = s.repository.Wallet.Create(ctx, *wallet)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	var res oapi.CreateWallet200JSONResponse
	res.PrivateKey = wallet.PrivateKey
	res.Address = wallet.Address

	return res, nil
}
func (s *Server) GetWallet(
	ctx context.Context,
	req oapi.GetWalletRequestObject,
) (oapi.GetWalletResponseObject, error) {
	wallet, err := s.repository.Wallet.GetOne(ctx, req.Address)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	var res oapi.GetWallet200JSONResponse
	res.PrivateKey = wallet.PrivateKey
	res.Address = wallet.Address

	return res, nil
}

func (s *Server) SendNative(
	ctx context.Context, req oapi.SendNativeRequestObject,
) (oapi.SendNativeResponseObject, error) {
	privateKey, err := s.encryption.Decrypt(req.Body.PrivateKey)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	txHash, err := s.blockchain.SendTransaction(ctx, req.Body.Sender, privateKey, req.Body.Receiver, req.Body.Amount.Int)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	res := oapi.SendNative201JSONResponse{
		TxHash: txHash,
	}

	return res, nil
}

func (s *Server) SendToken(
	ctx context.Context, req oapi.SendTokenRequestObject,
) (oapi.SendTokenResponseObject, error) {
	privateKey, err := s.encryption.Decrypt(req.Body.PrivateKey)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	txHash, err := s.blockchain.SendTokenTransaction(ctx, req.Body.Sender, privateKey, req.Body.Receiver, req.Body.Amount.Int, req.Body.ContractAddress)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	res := oapi.SendToken201JSONResponse{
		TxHash: txHash,
	}

	return res, nil
}
func (s *Server) GetBlock(
	ctx context.Context,
	request oapi.GetBlockRequestObject,
) (oapi.GetBlockResponseObject, error) {
	block, err := s.blockchain.GetBlock(ctx, request.Height)
	if err != nil {
		unwraped := errors.Unwrap(err).Error()
		fmt.Println(unwraped)
		if unwraped == "not found" {
			err404 := oapi.GetBlock404JSONResponse{
				oapi.NotFoundJSONResponse{
					Code:    404,
					Message: "Block not found",
				},
			}
			return err404, nil
		}

		internalServerError := oapi.GetBlock500JSONResponse{}
		internalServerError.Code = 500
		internalServerError.Message = err.Error()

		return internalServerError, nil
	}

	res := oapi.GetBlock200JSONResponse{
		Height:       block.Height,
		Time:         block.Time,
		Transactions: block.Transactions,
	}
	return res, nil
}
func (s *Server) GetHeight(ctx context.Context, _ oapi.GetHeightRequestObject) (oapi.GetHeightResponseObject, error) {
	height, err := s.blockchain.GetHeight(ctx)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	res := oapi.GetHeight200JSONResponse{
		Height: height,
	}
	return res, nil
}

func (s *Server) CreateTransaction(
	ctx context.Context,
	req oapi.CreateTransactionRequestObject,
) (oapi.CreateTransactionResponseObject, error) {
	tx, err := s.repository.Transaction.Create(ctx, req.Body)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	var res oapi.CreateTransaction201JSONResponse

	err = copier.Copy(&res, tx)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	return res, nil
}

func (s *Server) GetBalance(
	ctx context.Context,
	req oapi.GetBalanceRequestObject,
) (oapi.GetBalanceResponseObject, error) {
	var contractAddress *string

	if s.blockchain.IsValidTronFormat(req.Params.Currency) {
		contractAddress = &req.Params.Currency
	} else {
		ca, ok := config.ValidTokens[req.Params.Currency]
		if ok {
			contractAddress = &ca
		}
	}

	balance, err := s.blockchain.GetBalance(ctx, req.Params.Address, contractAddress)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	res := oapi.GetBalance200JSONResponse{
		Balance: openapi.BigInt{
			Int: *balance,
		},
	}

	return res, nil
}
func (s *Server) StartWorkflow(
	ctx context.Context,
	req oapi.StartWorkflowRequestObject,
) (oapi.StartWorkflowResponseObject, error) {
	err := s.temporalClient.HandlePayment(ctx, *req.Body)
	if err != nil {
		res := oapi.StartWorkflow400JSONResponse{}
		return res, fmt.Errorf("evm blockchain: %w", err)
	}

	res := oapi.StartWorkflow204Response{}

	return res, nil
}
func (s *Server) GetSymbol(
	ctx context.Context,
	request oapi.GetSymbolRequestObject,
) (oapi.GetSymbolResponseObject, error) {
	symbol, err := s.blockchain.GetSymbol(ctx, *request.Body)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	res := oapi.GetSymbol200JSONResponse(*symbol)

	return &res, nil
}
func (s *Server) GetLatestBlock(
	ctx context.Context,
	_ oapi.GetLatestBlockRequestObject,
) (oapi.GetLatestBlockResponseObject, error) {
	latestBlock, err := s.repository.Block.GetOne(ctx)
	if err != nil {
		unWraped := errors.Unwrap(err)
		if unWraped != nil && unWraped.Error() == "no rows in result set" {
			res404 := oapi.GetLatestBlock404JSONResponse{
				oapi.NotFoundJSONResponse{
					Code:    404,
					Message: "Latest block not found",
				},
			}
			return res404, nil
		}
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	res := oapi.GetLatestBlock200JSONResponse{
		Height: latestBlock.Height,
		Hash:   latestBlock.Hash,
	}
	return res, nil
}

func (s *Server) CreateOrUpdateLatestBlock(
	ctx context.Context,
	request oapi.CreateOrUpdateLatestBlockRequestObject,
) (oapi.CreateOrUpdateLatestBlockResponseObject, error) {
	latestBlock, err := s.repository.Block.CreateOrUpdate(ctx, request.Body)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	res := oapi.CreateOrUpdateLatestBlock200JSONResponse{
		Height: latestBlock.Height,
		Hash:   latestBlock.Hash,
	}
	return res, nil
}

func (s *Server) ListWallet(
	ctx context.Context,
	req oapi.ListWalletRequestObject,
) (oapi.ListWalletResponseObject, error) {
	wallets, more, err := s.repository.Wallet.List(ctx, req.Params.Limit, req.Params.Offest)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	res := oapi.ListWallet200JSONResponse{
		Items: wallets,
		More:  *more,
	}

	return res, nil
}

func (s *Server) ListTransactions(
	ctx context.Context,
	request oapi.ListTransactionsRequestObject,
) (oapi.ListTransactionsResponseObject, error) {
	if request.Params.Limit == nil {
		defaultLimit := 100
		request.Params.Limit = &defaultLimit
	}

	if request.Params.Offest == nil {
		defaultOffset := 0
		request.Params.Offest = &defaultOffset
	}

	txs, err := s.repository.Transaction.List(ctx, &request.Params)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	var res oapi.ListTransactions200JSONResponse

	res = append(res, txs...)

	return res, nil
}

func (s *Server) UpdateTransaction(
	ctx context.Context,
	request oapi.UpdateTransactionRequestObject,
) (oapi.UpdateTransactionResponseObject, error) {
	tx, err := s.repository.Transaction.Update(ctx, request.Body)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	var res oapi.UpdateTransaction200JSONResponse

	err = copier.Copy(&res, tx)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	return res, nil
}
func (s *Server) StartWithdrawWorkflow(
	ctx context.Context,
	request oapi.StartWithdrawWorkflowRequestObject,
) (oapi.StartWithdrawWorkflowResponseObject, error) {
	err := s.temporalClient.HandleWithdrawWorkflow(ctx, *request.Body)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}
	res := oapi.StartWithdrawWorkflow204Response{}

	return res, nil
}
func (s *Server) TroubleshootPayment(
	ctx context.Context,
	request oapi.TroubleshootPaymentRequestObject,
) (oapi.TroubleshootPaymentResponseObject, error) {
	err := s.temporalClient.TroubleshootPayment(ctx, request.Body)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	res := oapi.TroubleshootPayment201Response{}

	return res, nil
}
func (s *Server) UpdateWallet(
	ctx context.Context,
	request oapi.UpdateWalletRequestObject,
) (oapi.UpdateWalletResponseObject, error) {
	wallet, err := s.repository.Wallet.Update(ctx, request.Address, request.Body.NativeCoin)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	var res oapi.UpdateWallet200JSONResponse
	res.PrivateKey = ""
	res.Address = wallet.Address

	return res, nil
}
func (s *Server) GetFee(
	ctx context.Context,
	request oapi.GetFeeRequestObject,
) (oapi.GetFeeResponseObject, error) {
	var contractAddress *string

	if s.blockchain.IsValidTronFormat(*request.Params.Token) {
		contractAddress = request.Params.Token
	} else {
		ca, ok := config.ValidTokens[*request.Params.Token]
		if ok {
			contractAddress = &ca
		}
	}

	fee, err := s.blockchain.GetFee(ctx, contractAddress)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	response := oapi.GetFee200JSONResponse{
		Fee: openapi.BigInt{
			Int: *fee,
		},
	}
	return response, nil
}

func (s *Server) IndexBlock(ctx context.Context, request oapi.IndexBlockRequestObject) (oapi.IndexBlockResponseObject, error) {
	err := s.temporalClient.IndexBlock(ctx, request.Body)
	if err != nil {
		return nil, fmt.Errorf("evm blockchain: %w", err)
	}

	var res oapi.IndexBlock201Response

	return res, nil
}
