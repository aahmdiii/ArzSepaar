//nolint:goconst
package workflows

import (
	"context"
	"fmt"
	"math/big"
	"strings"
	"time"

	"github.com/ethereum/go-ethereum/common"
	"github.com/fbsobreira/gotron-sdk/pkg/address"
	"github.com/jinzhu/copier"
	"github.com/ilyagroup/arzsepaar/backend/libs/httpclient"
	client "github.com/ilyagroup/arzsepaar/backend/libs/pkg/gen/evm-api"
	"github.com/ilyagroup/arzsepaar/libs/openapi"
	blockchainclient "github.com/ilyagroup/arzsepaar/libs/sdk/client/evm"
	gatewayclient "github.com/ilyagroup/arzsepaar/libs/sdk/client/gateway"
	"go.temporal.io/sdk/activity"
	"go.temporal.io/sdk/temporal"
	"go.temporal.io/sdk/worker"
	"go.temporal.io/sdk/workflow"
)

var validTokens map[string]TokenInfo
var nativeCoinDecimals int

func New(opts *Options) (*Workflow, error) {
	blockchain, err := blockchainclient.New(opts.BlockchainURL)
	if err != nil {
		return nil, fmt.Errorf("eth workflow: %w", err)
	}

	gateway, err := gatewayclient.New(opts.GatewayURL, opts.NativeCoin, &opts.RedisURL)
	if err != nil {
		return nil, fmt.Errorf("eth workflow: %w", err)
	}

	bankAddress := common.HexToAddress(opts.BankWalletAddress).Hex()
	hotWalletAddress := common.HexToAddress(opts.HotWalletAddress).Hex()

	if opts.NativeCoin == "ETH" {
		validTokens = map[string]TokenInfo{
			"KTY":  {Address: "0x9c5cecd3bC1a2bF50Ad853e7A64F87fa3E30E84e", Decimals: 18},
			"USDT": {Address: "0xdAC17F958D2ee523a2206206994597C13D831ec7", Decimals: 6},
			"USDC": {Address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", Decimals: 6},
			"DAI":  {Address: "0x6B175474E89094C44Da98b954EedeAC495271d0F", Decimals: 18},
		}
		nativeCoinDecimals = 18
	} else if opts.NativeCoin == "BNB" {
		validTokens = map[string]TokenInfo{
			"BUSD":     {Address: "0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56", Decimals: 18},
			"BSC-USD":  {Address: "0x55d398326f99059fF775485246999027B3197955", Decimals: 18},
			"BSC-USDC": {Address: "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d", Decimals: 18},
			"DAI":      {Address: "0x1AF3F329e8BE154074D8769D1FFa4eE058B1DBc3", Decimals: 18},
			"KTY":      {Address: "0x9c5cecd3bC1a2bF50Ad853e7A64F87fa3E30E84e", Decimals: 18},
		}
		nativeCoinDecimals = 18
	} else if opts.NativeCoin == "TRX" {
		validTokens = map[string]TokenInfo{
			"KTY":  {Address: "TCFFW1Uw2N1p84eEN3Ck5Kw4Ty6mVe3iT8", Decimals: 18},
			"USDT": {Address: "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t", Decimals: 6},
		}
		nativeCoinDecimals = 6
		tronBankAddress, err := address.Base58ToAddress(opts.BankWalletAddress)
		if err != nil {
			return nil, fmt.Errorf("eth workflow: %w", err)
		}

		tronHotAddress, err := address.Base58ToAddress(opts.HotWalletAddress)
		if err != nil {
			return nil, fmt.Errorf("eth workflow: %w", err)
		}

		bankAddress = tronBankAddress.String()
		hotWalletAddress = tronHotAddress.String()
	}

	svc := &Workflow{
		blockchainClient:     blockchain,
		delegateAmount:       opts.DelegateAmount,
		hotWalletAddress:     hotWalletAddress,
		hotWalletPrivateKey:  opts.HotWalletPrivateKey,
		bankWalletAddress:    bankAddress,
		bankWalletPrivateKey: opts.BankWalletPrivateKey,
		gatewayURL:           opts.GatewayURL,
		nativeCoin:           opts.NativeCoin,
		gateway:              gateway,
	}

	return svc, nil
}

func (w *Workflow) Register(worker worker.Worker) {
	worker.RegisterWorkflowWithOptions(
		w.IndexWalletTransactionsWorkflow,
		workflow.RegisterOptions{
			Name: "ETHIndexWalletTransactionsWorkflow",
		},
	)
	worker.RegisterWorkflowWithOptions(
		w.PaymentTroubleshootWorkflow,
		workflow.RegisterOptions{
			Name: "ETHPaymentTroubleshootWorkflow",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.GetSymbol,
		activity.RegisterOptions{
			Name: "ETHBlockchainGetSymbol",
		},
	)
	worker.RegisterActivityWithOptions(
		w.UpdateWithdrawalTxHash,
		activity.RegisterOptions{
			Name: "ETHUpdateWithdrawalTxHash",
		},
	)
	worker.RegisterActivityWithOptions(
		w.gateway.SaveWithdrawalTransaction,
		activity.RegisterOptions{
			Name: "ETHSaveWithdrawalTransactionToGateway",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.GetBalance,
		activity.RegisterOptions{
			Name: "ETHBlockchainGetBalance",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.CreateTransaction,
		activity.RegisterOptions{
			Name: "ETHBlockchainCreateTransaction",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.ListTransactions,
		activity.RegisterOptions{
			Name: "ETHBlockchainListTransactions",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.SyncTransaction,
		activity.RegisterOptions{
			Name: "ETHBlockchainSyncTransaction",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.SendNativeCoin,
		activity.RegisterOptions{
			Name: "ETHBlockchainSendETH",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.SendToken,
		activity.RegisterOptions{
			Name: "ETHBlockchainSendToken",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.GetLatestHeight,
		activity.RegisterOptions{
			Name: "ETHBlockchainGetLatestHeight",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.GetLatestBlock,
		activity.RegisterOptions{
			Name: "ETHBlockchainGetLatestBlock",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.CreateOrUpdateLatestBlock,
		activity.RegisterOptions{
			Name: "ETHBlockchainCreateOrUpdateLatestBlock",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.GetAllWallets,
		activity.RegisterOptions{
			Name: "ETHBlockchainGetAllWallets",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.GetBlock,
		activity.RegisterOptions{
			Name: "ETHBlockchainGetBlock",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.GetWallet,
		activity.RegisterOptions{
			Name: "ETHBlockchainGetWallet",
		},
	)
	worker.RegisterWorkflowWithOptions(
		w.IndexBlockWorkflow,
		workflow.RegisterOptions{
			Name: "ETHIndexBlockWorkflow",
		},
	)
	worker.RegisterWorkflowWithOptions(
		w.ProcessPayment,
		workflow.RegisterOptions{
			Name: "ETHProcessPayment",
		},
	)
	worker.RegisterWorkflowWithOptions(
		w.HandleBatchPayment,
		workflow.RegisterOptions{
			Name: "ETHHandleBatchPayment",
		},
	)
	worker.RegisterWorkflowWithOptions(
		w.HandleWithdrawal,
		workflow.RegisterOptions{
			Name: "ETHHandleWithdrawal",
		},
	)
	worker.RegisterActivityWithOptions(
		w.gateway.SavePaymentTransaction,
		activity.RegisterOptions{
			Name: "ETHSaveTransactionToGateway",
		},
	)
	worker.RegisterActivityWithOptions(
		w.gateway.GetPendingPayments,
		activity.RegisterOptions{
			Name: "ETHGetPendingPayments",
		},
	)
}

func (w *Workflow) dust(
	payment *client.Payment,
	amount *big.Int,
) bool {
	bigFloatAmount := new(big.Float).SetInt(amount)
	bigFloatCommissionRate := new(big.Float).SetFloat64(float64(payment.CommissionRate))
	bigFloatCommission := new(big.Float).Mul(bigFloatAmount, bigFloatCommissionRate)

	bigFloatFee := new(big.Float).SetInt(&payment.Fee.Int)

	dustAmount := new(big.Float).Add(bigFloatCommission, bigFloatFee)

	if bigFloatAmount.Cmp(dustAmount) < 0 {
		return true
	}

	return false
}

func (w *Workflow) addressToName(currency string) string {
	symbol := w.nativeCoin

	if currency != w.nativeCoin {
		for tokenSymbol, contractAddress := range validTokens {
			if strings.ToLower(contractAddress.Address) == strings.ToLower(currency) {
				symbol = tokenSymbol
				break
			}
		}
	}
	return symbol
}

func (w *Workflow) IndexBlockWorkflow(ctx workflow.Context, start uint64, end uint64) error {
	maximumAttempts := int32(6)

	const maxBlocksPerRun = 10
	blocksProcessed := 0

	activityOptions := workflow.ActivityOptions{
		StartToCloseTimeout: 5 * time.Minute,
		RetryPolicy: &temporal.RetryPolicy{
			MaximumAttempts: maximumAttempts,
		},
	}
	ctx = workflow.WithActivityOptions(ctx, activityOptions)

	walletSet := make(map[string]struct{})
	more := true
	offset := int(0)
	for more {
		var wallets client.ListWallet

		err := workflow.ExecuteActivity(ctx, w.blockchainClient.GetAllWallets, offset).Get(ctx, &wallets)
		if err != nil {
			return fmt.Errorf("eth workflow: %w", err)
		}

		for _, wallet := range wallets.Items {
			walletSet[wallet.Address] = struct{}{}
		}

		more = wallets.More
		offset += len(wallets.Items)
	}
	walletSet[w.hotWalletAddress] = struct{}{}

	blockActivityOptions := workflow.ActivityOptions{
		StartToCloseTimeout: 5 * time.Minute,
		RetryPolicy: &temporal.RetryPolicy{
			MaximumAttempts: 1,
		},
	}
	blockCtx := workflow.WithActivityOptions(ctx, blockActivityOptions)

	for start <= end {
		if blocksProcessed >= maxBlocksPerRun {
			return workflow.NewContinueAsNewError(ctx, w.IndexBlockWorkflow, start, end)
		}

		var block *client.Block
		attempt := int32(0)

		for attempt < maximumAttempts {
			var blockResponse blockchainclient.BlockResponse

			height := int64(start)

			err := workflow.ExecuteActivity(blockCtx, w.blockchainClient.GetBlock, &height).Get(ctx, &blockResponse)
			if err == nil {
				if blockResponse.NotFound != nil {
					err := workflow.Sleep(ctx, 30*time.Second)
					if err != nil {
						return err
					}

					continue
				}

				if blockResponse.Block != nil {
					block = blockResponse.Block

					break
				}
			}

			attempt++
		}

		if block == nil {
			start++
			blocksProcessed++

			continue
		}

		for _, tx := range block.Transactions {
			if _, ok := walletSet[tx.Receiver]; !ok {
				if _, ok := walletSet[tx.Sender]; !ok {
					continue
				}
			}

			var createTransaction client.Transaction

			err := copier.Copy(&createTransaction, &tx)
			if err != nil {
				return fmt.Errorf("eth workflow: %w", err)
			}

			err = workflow.ExecuteActivity(ctx, w.blockchainClient.CreateTransaction, &createTransaction).Get(ctx, nil)
			if err != nil {
				return fmt.Errorf("eth workflow: %w", err)
			}
		}

		start++
		blocksProcessed++
	}

	return nil
}

func (w *Workflow) ProcessPayment(
	ctx workflow.Context,
	payment *client.Payment,
	tx *client.Transaction,
) error {
	activityOptions := workflow.ActivityOptions{
		StartToCloseTimeout: 25 * time.Minute,
		RetryPolicy: &temporal.RetryPolicy{
			MaximumAttempts: 2,
		},
	}
	ctx = workflow.WithActivityOptions(ctx, activityOptions)

	var wallet client.Wallet

	err := workflow.ExecuteActivity(ctx, w.blockchainClient.GetWallet, payment.ReceiverAddress).Get(ctx, &wallet)
	if err != nil {
		return fmt.Errorf("eth workflow: %w", err)
	}

	if payment.Currency == w.nativeCoin {
		req := client.SendTransaction{
			Amount:     tx.Amount,
			Sender:     wallet.Address,
			PrivateKey: wallet.PrivateKey,
			Receiver:   w.hotWalletAddress,
		}

		var response client.SendTransactionResponse

		err = workflow.ExecuteActivity(ctx, w.blockchainClient.SendNativeCoin, req).Get(ctx, &response)
		if err != nil {
			return fmt.Errorf("eth workflow: %w", err)
		}

		fmt.Println(response.TxHash)
	} else {
		delegateAmount := big.NewInt(int64(w.delegateAmount))

		if w.dust(payment, &tx.Amount.Int) {
			return nil
		}

		delegate := client.SendTransaction{
			Amount: openapi.BigInt{
				Int: *delegateAmount,
			},
			Sender:     w.bankWalletAddress,
			PrivateKey: w.bankWalletPrivateKey,
			Receiver:   wallet.Address,
		}

		var response client.SendTransactionResponse

		err = workflow.ExecuteActivity(ctx, w.blockchainClient.SendNativeCoin, delegate).Get(ctx, &response)
		if err != nil {
			return fmt.Errorf("eth workflow: %w", err)
		}

		err := workflow.Sleep(ctx, 30*time.Second)
		if err != nil {
			return fmt.Errorf("eth workflow: %w", err)
		}

		collect := client.SendTokenTransaction{
			Amount:          tx.Amount,
			Sender:          wallet.Address,
			PrivateKey:      wallet.PrivateKey,
			Receiver:        w.hotWalletAddress,
			ContractAddress: tx.Currency,
		}

		err = workflow.ExecuteActivity(ctx, w.blockchainClient.SendToken, collect, nil).Get(ctx, &response)
		if err != nil {
			return fmt.Errorf("eth workflow: %w", err)
		}

		err = workflow.Sleep(ctx, 30*time.Second)
		if err != nil {
			return fmt.Errorf("eth workflow: %w", err)
		}

		var balance openapi.BigInt

		err = workflow.ExecuteActivity(ctx, w.blockchainClient.GetBalance, wallet.Address, w.nativeCoin).Get(ctx, &balance)

		reclaim := client.SendTransaction{
			Amount:     balance,
			Sender:     wallet.Address,
			PrivateKey: wallet.PrivateKey,
			Receiver:   w.bankWalletAddress,
		}

		err = workflow.ExecuteActivity(ctx, w.blockchainClient.SendNativeCoin, reclaim).Get(ctx, &response)
		if err != nil {
			return fmt.Errorf("eth workflow: %w", err)
		}
	}

	return nil
}

func (w *Workflow) HandleBatchPayment(ctx workflow.Context) error {
	activityOptions := workflow.ActivityOptions{
		StartToCloseTimeout: 1 * time.Minute,
	}
	ctx = workflow.WithActivityOptions(ctx, activityOptions)
	ctx = workflow.WithChildOptions(ctx, workflow.ChildWorkflowOptions{})

	var payments []client.Payment

	err := workflow.ExecuteActivity(ctx, w.gateway.GetPendingPayments).Get(ctx, &payments)
	if err != nil {
		return fmt.Errorf("eth workflow: %w", err)
	}

	for _, payment := range payments {
		var txs []client.Transaction
		err := workflow.ExecuteActivity(ctx, w.blockchainClient.ListTransactions, payment.ReceiverAddress, nil).Get(ctx, &txs)
		if err != nil {
			return fmt.Errorf("eth workflow: %w", err)
		}

		for _, tx := range txs {
			symbol := w.nativeCoin
			if tx.Currency != w.nativeCoin {
				for tokenSymbol, contractAddress := range validTokens {
					if strings.ToLower(contractAddress.Address) == strings.ToLower(tx.Currency) {
						symbol = tokenSymbol
						break
					}

				}
			}
			if *tx.Synced == false {
				coinName := w.addressToName(tx.Currency)
				err = workflow.ExecuteActivity(ctx, w.gateway.SavePaymentTransaction, &tx, payment, coinName, w.bankWalletAddress).Get(ctx, nil)
				if err != nil {
					return fmt.Errorf("eth workflow: %w", err)
				}

				err = workflow.ExecuteActivity(ctx, w.blockchainClient.SyncTransaction, tx.TxHash).Get(ctx, nil)
				if err != nil {
					return fmt.Errorf("eth workflow: %w", err)
				}

				if payment.ReceiverAddress == tx.Receiver && payment.Currency == symbol {
					err = workflow.ExecuteChildWorkflow(ctx, w.ProcessPayment, payment, &tx).Get(ctx, nil)
					if err != nil {
						return fmt.Errorf("eth workflow: %w", err)
					}
				}
			}

		}
	}
	return nil
}

func (w *Workflow) IndexWalletTransactionsWorkflow(ctx workflow.Context) error {
	activityOptions := workflow.ActivityOptions{
		StartToCloseTimeout: 10 * time.Minute,
	}
	ctx = workflow.WithActivityOptions(ctx, activityOptions)

	var latestHeight uint64

	err := workflow.ExecuteActivity(ctx, w.blockchainClient.GetLatestHeight).Get(ctx, &latestHeight)
	if err != nil {
		return fmt.Errorf("eth workflow: %w", err)
	}

	var lastestIndexedBlock *client.LatestBlock

	err = workflow.ExecuteActivity(ctx, w.blockchainClient.GetLatestBlock).Get(ctx, &lastestIndexedBlock)
	if err != nil {
		return fmt.Errorf("eth workflow: %w", err)
	}
	startHeight := latestHeight
	if lastestIndexedBlock != nil {
		startHeight = lastestIndexedBlock.Height + 1
	}
	endHeight := latestHeight

	if startHeight <= endHeight {
		if endHeight-startHeight > 50 {
			endHeight = startHeight + 50
		}
		updateBody := client.LatestBlock{
			Height: endHeight,
			Hash:   "TODO",
		}

		err = workflow.ExecuteActivity(ctx, w.blockchainClient.CreateOrUpdateLatestBlock, &updateBody).Get(ctx, nil)
		if err != nil {
			return fmt.Errorf("ton workflow: %w", err)
		}

		now := time.Now().String()
		workflowId := fmt.Sprintf("index-block-workflow-%d-%d-%s", startHeight, endHeight, now)

		ctx = workflow.WithChildOptions(ctx, workflow.ChildWorkflowOptions{
			WorkflowID: workflowId,
		})

		err := workflow.ExecuteChildWorkflow(ctx, w.IndexBlockWorkflow, startHeight, endHeight).Get(ctx, nil)
		if err != nil {
			return fmt.Errorf("eth workflow: %w", err)
		}
	}

	return nil
}

func (w *Workflow) HandleWithdrawal(ctx workflow.Context, withdrawal *client.Withdrawal) error {
	activityOptions := workflow.ActivityOptions{
		StartToCloseTimeout: 12 * time.Minute,
		RetryPolicy: &temporal.RetryPolicy{
			MaximumAttempts: 1,
		},
	}
	ctx = workflow.WithActivityOptions(ctx, activityOptions)

	var response client.SendTransactionResponse

	if withdrawal.Currency == w.nativeCoin {
		withdrawTransaction := client.SendTransaction{
			Amount:     withdrawal.Amount,
			Sender:     w.hotWalletAddress,
			Receiver:   withdrawal.Receiver,
			PrivateKey: w.hotWalletPrivateKey,
		}
		err := workflow.ExecuteActivity(ctx, w.blockchainClient.SendNativeCoin, &withdrawTransaction).Get(ctx, &response)
		if err != nil {
			return fmt.Errorf("eth workflow: %w", err)
		}
	} else {
		contractAddress := validTokens[withdrawal.Currency]

		withdrawTransaction := client.SendTokenTransaction{
			Amount:          withdrawal.Amount,
			Sender:          w.hotWalletAddress,
			Receiver:        withdrawal.Receiver,
			PrivateKey:      w.hotWalletPrivateKey,
			ContractAddress: contractAddress.Address,
		}
		err := workflow.ExecuteActivity(ctx, w.blockchainClient.SendToken, &withdrawTransaction, &withdrawal.Id).Get(ctx, &response)
		if err != nil {
			return fmt.Errorf("eth workflow: %w", err)
		}
	}

	activityOptions = workflow.ActivityOptions{
		StartToCloseTimeout: 12 * time.Minute,
		RetryPolicy: &temporal.RetryPolicy{
			MaximumAttempts: 6,
		},
	}
	ctx = workflow.WithActivityOptions(ctx, activityOptions)

	err := workflow.ExecuteActivity(ctx, w.UpdateWithdrawalTxHash, &response.TxHash, withdrawal).Get(ctx, nil)
	if err != nil {
		return fmt.Errorf("eth workflow: %w", err)
	}

	var txs []client.Transaction

	dueTime := time.Now().Unix() + 3000

	for {
		err := workflow.ExecuteActivity(ctx, w.blockchainClient.ListTransactions, w.hotWalletAddress, &response.TxHash).Get(ctx, &txs)
		if err != nil {
			return fmt.Errorf("eth workflow: %w", err)
		}
		if len(txs) > 0 {
			tx := txs[0]

			if *tx.Synced == false {
				coinName := w.addressToName(tx.Currency)

				err = workflow.ExecuteActivity(ctx, w.gateway.SaveWithdrawalTransaction, &tx, withdrawal, coinName).Get(ctx, nil)
				if err != nil {
					return fmt.Errorf("eth workflow: %w", err)
				}

				err := workflow.ExecuteActivity(ctx, w.UpdateWithdrawalTxHash, &response.TxHash, withdrawal).Get(ctx, nil)
				if err != nil {
					return fmt.Errorf("eth workflow: %w", err)
				}

				err = workflow.ExecuteActivity(ctx, w.blockchainClient.SyncTransaction, tx.TxHash).Get(ctx, nil)
				if err != nil {
					return fmt.Errorf("eth workflow: %w", err)
				}

				break
			}
		}

		if dueTime < time.Now().Unix() {
			break
		}

		err = workflow.Sleep(ctx, 30*time.Second)
		if err != nil {
			return err // Handle cancellation or other errors
		}

	}

	return nil
}
func (w *Workflow) UpdateWithdrawalTxHash(
	ctx context.Context,
	txHash string,
	withdrawal *client.Withdrawal,
) error {
	hc := httpclient.New()
	url := fmt.Sprintf("%s/withdrawals/%s/update-withdrawal-tx-hash/", w.gatewayURL, withdrawal.Id)

	gatewayTx := GatewayUpdateWithdrawalTxHash{
		TransactionHash: txHash,
	}

	var response interface{}

	err := hc.SendRestRequest(ctx, url, "POST", &gatewayTx, &response)
	if err != nil {
		fmt.Println(err)
		//return fmt.Errorf("save tx to gateway: %w", err)
	}
	fmt.Println(response)

	return nil
}

func (w *Workflow) PaymentTroubleshootWorkflow(ctx workflow.Context, payment *client.Payment) error {
	activityOptions := workflow.ActivityOptions{
		StartToCloseTimeout: 10 * time.Minute,
		RetryPolicy: &temporal.RetryPolicy{
			MaximumAttempts: 6,
		},
	}

	ctx = workflow.WithActivityOptions(ctx, activityOptions)

	var wallet client.Wallet

	err := workflow.ExecuteActivity(ctx, w.blockchainClient.GetWallet, payment.ReceiverAddress).Get(ctx, &wallet)
	if err != nil {
		return fmt.Errorf("eth workflow: %w", err)
	}

	if wallet.Address == "" {
		return fmt.Errorf("eth workflow: Wallet not found")
	}

	var balance openapi.BigInt

	if payment.Currency == w.nativeCoin {
		err := workflow.ExecuteActivity(ctx, w.blockchainClient.GetBalance, payment.ReceiverAddress, payment.Currency).Get(ctx, &balance)
		if err != nil {
			return fmt.Errorf("eth workflow: %w", err)
		}

		if balance.Uint64() > w.delegateAmount {
			req := client.SendTransaction{
				Amount:     balance,
				Sender:     wallet.Address,
				PrivateKey: wallet.PrivateKey,
				Receiver:   w.hotWalletAddress,
			}

			var response client.SendTransactionResponse

			activityOptions := workflow.ActivityOptions{
				StartToCloseTimeout: 30 * time.Minute,
				RetryPolicy: &temporal.RetryPolicy{
					MaximumAttempts: 6,
				},
			}

			ctx = workflow.WithActivityOptions(ctx, activityOptions)

			err = workflow.ExecuteActivity(ctx, w.blockchainClient.SendNativeCoin, req).Get(ctx, &response)
			if err != nil {
				return fmt.Errorf("eth workflow: %w", err)
			}
		}
	} else {
		var (
			depositBalance  openapi.BigInt
			delegateBalance openapi.BigInt
			response        client.SendTransactionResponse
		)

		contractAddress := validTokens[payment.Currency]

		err := workflow.ExecuteActivity(ctx, w.blockchainClient.GetBalance, payment.ReceiverAddress, contractAddress.Address).Get(ctx, &depositBalance)
		if err != nil {
			return fmt.Errorf("eth workflow: %w", err)
		}

		zero := big.NewInt(0)

		err = workflow.ExecuteActivity(ctx, w.blockchainClient.GetBalance, payment.ReceiverAddress, w.nativeCoin).Get(ctx, &delegateBalance)
		if err != nil {
			return fmt.Errorf("eth workflow: %w", err)
		}

		if !w.dust(payment, &depositBalance.Int) {
			if delegateBalance.Uint64() < w.delegateAmount {
				delegateAmount := big.NewInt(int64(w.delegateAmount))

				delegate := client.SendTransaction{
					Amount: openapi.BigInt{
						Int: *delegateAmount,
					},
					Sender:     w.bankWalletAddress,
					PrivateKey: w.bankWalletPrivateKey,
					Receiver:   wallet.Address,
				}

				err = workflow.ExecuteActivity(ctx, w.blockchainClient.SendNativeCoin, delegate).Get(ctx, &response)
				if err != nil {
					return fmt.Errorf("eth workflow: %w", err)
				}
			}

			err := workflow.Sleep(ctx, 30*time.Second)
			if err != nil {
				return fmt.Errorf("eth workflow: %w", err)
			}

			collect := client.SendTokenTransaction{
				Amount:          depositBalance,
				Sender:          wallet.Address,
				PrivateKey:      wallet.PrivateKey,
				Receiver:        w.hotWalletAddress,
				ContractAddress: contractAddress.Address,
			}

			err = workflow.ExecuteActivity(ctx, w.blockchainClient.SendToken, collect, nil).Get(ctx, &response)
			if err != nil {
				return fmt.Errorf("eth workflow: %w", err)
			}

			err = workflow.Sleep(ctx, 30*time.Second)
			if err != nil {
				return fmt.Errorf("eth workflow: %w", err)
			}

			var balance openapi.BigInt

			err = workflow.ExecuteActivity(ctx, w.blockchainClient.GetBalance, wallet.Address, w.nativeCoin).Get(ctx, &balance)

			reclaim := client.SendTransaction{
				Amount:     balance,
				Sender:     wallet.Address,
				PrivateKey: wallet.PrivateKey,
				Receiver:   w.bankWalletAddress,
			}

			err = workflow.ExecuteActivity(ctx, w.blockchainClient.SendNativeCoin, reclaim).Get(ctx, &response)
			if err != nil {
				return fmt.Errorf("eth workflow: %w", err)
			}

		} else if delegateBalance.Cmp(zero) > 0 {
			reclaim := client.SendTransaction{
				Amount:     delegateBalance,
				Sender:     wallet.Address,
				PrivateKey: wallet.PrivateKey,
				Receiver:   w.bankWalletAddress,
			}

			err = workflow.ExecuteActivity(ctx, w.blockchainClient.SendNativeCoin, reclaim).Get(ctx, &response)
			if err != nil {
				return fmt.Errorf("eth workflow: %w", err)
			}
		}
	}

	var txs []client.Transaction

	dueTime := time.Now().Unix() + 900

	for {
		err := workflow.ExecuteActivity(ctx, w.blockchainClient.ListTransactions, payment.ReceiverAddress, nil).Get(ctx, &txs)
		if err != nil {
			return fmt.Errorf("eth workflow: %w", err)
		}

		for _, tx := range txs {
			if *tx.Synced == false {
				coinName := w.addressToName(tx.Currency)

				err = workflow.ExecuteActivity(ctx, w.gateway.SavePaymentTransaction, &tx, &payment, coinName, w.bankWalletAddress).Get(ctx, nil)
				if err != nil {
					return fmt.Errorf("eth workflow: %w", err)
				}

				err = workflow.ExecuteActivity(ctx, w.blockchainClient.SyncTransaction, tx.TxHash).Get(ctx, nil)
				if err != nil {
					return fmt.Errorf("eth workflow: %w", err)
				}
			}

		}

		if dueTime < time.Now().Unix() {
			break
		}

		err = workflow.Sleep(ctx, 30*time.Second)
		if err != nil {
			return err // Handle cancellation or other errors
		}

	}

	return nil
}

func (w *Workflow) GatewayScheduleTasks(ctx workflow.Context) error {
	logger := workflow.GetLogger(ctx)

	activityOptions := workflow.ActivityOptions{
		StartToCloseTimeout: 10 * time.Minute,
		RetryPolicy: &temporal.RetryPolicy{
			MaximumAttempts: 6,
		},
	}

	ctx = workflow.WithActivityOptions(ctx, activityOptions)

	err := workflow.ExecuteActivity(ctx, w.gateway.UpdateFees).Get(ctx, nil)
	if err != nil {
		logger.Error("Failed to update fees", "error", err)
	}

	err = workflow.ExecuteActivity(ctx, w.gateway.UpdatePrices).Get(ctx, nil)
	if err != nil {
		logger.Error("Failed to update prices", "error", err)
	}

	err = workflow.ExecuteActivity(ctx, w.gateway.UpdateExpiredPayments).Get(ctx, nil)
	if err != nil {
		logger.Error("Failed to update expired payments", "error", err)
	}

	err = workflow.ExecuteActivity(ctx, w.gateway.UpdateFiatAvailability).Get(ctx, nil)
	if err != nil {
		logger.Error("Failed to update fiat availability", "error", err)
	}

	err = workflow.ExecuteActivity(ctx, w.gateway.SendSubscriptionCustomerEmails).Get(ctx, nil)
	if err != nil {
		logger.Error("Failed to send subscription customer emails", "error", err)
	}

	return nil
}
