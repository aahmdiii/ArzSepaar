//nolint:goconst
package workflows

import (
	"context"
	"fmt"
	"math/big"
	"strings"
	"time"

	"github.com/jinzhu/copier"
	"github.com/xeptan/zion/backend/libs/httpclient"
	client "github.com/xeptan/zion/backend/libs/pkg/gen/ton-api"
	"github.com/xeptan/zion/libs/openapi"
	blockchainclient "github.com/xeptan/zion/libs/sdk/client/ton"
	"go.temporal.io/sdk/activity"
	"go.temporal.io/sdk/temporal"
	"go.temporal.io/sdk/worker"
	"go.temporal.io/sdk/workflow"
)

var validTokens map[string]string

func New(opts *Options) (*Workflow, error) {
	blockchain, err := blockchainclient.New(opts.BlockchainURL)
	if err != nil {
		return nil, fmt.Errorf("ton workflow: %w", err)
	}

	svc := &Workflow{
		blockchainClient:     blockchain,
		delegateAmount:       opts.DelegateAmount,
		hotWalletAddress:     opts.HotWalletAddress,
		hotWalletPrivateKey:  opts.HotWalletPrivateKey,
		bankWalletAddress:    opts.BankWalletAddress,
		bankWalletPrivateKey: opts.BankWalletPrivateKey,
		gatewayURL:           opts.GatewayURL,
	}
	validTokens = map[string]string{
		"KTY":  "kQB96vlX_SNHTqcwTJVMvQV7zBxAddD-kY0AzlGc9RGNT587",
		"USDT": "EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs",
	}

	return svc, nil
}

func (w *Workflow) Register(worker worker.Worker) {
	worker.RegisterWorkflowWithOptions(
		w.IndexWalletTransactionsWorkflow,
		workflow.RegisterOptions{
			Name: "TONIndexWalletTransactionsWorkflow",
		},
	)
	worker.RegisterWorkflowWithOptions(
		w.PaymentTroubleshootWorkflow,
		workflow.RegisterOptions{
			Name: "TONPaymentTroubleshootWorkflow",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.GetSymbol,
		activity.RegisterOptions{
			Name: "TONBlockchainGetSymbol",
		},
	)
	worker.RegisterActivityWithOptions(
		w.UpdateWithdrawalTxHash,
		activity.RegisterOptions{
			Name: "TONUpdateWithdrawalTxHash",
		},
	)
	worker.RegisterActivityWithOptions(
		w.SaveWithdrawalTransactionToGateway,
		activity.RegisterOptions{
			Name: "TONSaveWithdrawalTransactionToGateway",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.GetBalance,
		activity.RegisterOptions{
			Name: "TONBlockchainGetBalance",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.CreateTransaction,
		activity.RegisterOptions{
			Name: "TONBlockchainCreateTransaction",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.ListTransactions,
		activity.RegisterOptions{
			Name: "TONBlockchainListTransactions",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.GetTransactionByQueryId,
		activity.RegisterOptions{
			Name: "TONBlockchainGetTransactionByQueryId",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.SyncTransaction,
		activity.RegisterOptions{
			Name: "TONBlockchainSyncTransaction",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.SendTON,
		activity.RegisterOptions{
			Name: "TONBlockchainSendTON",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.SendToken,
		activity.RegisterOptions{
			Name: "TONBlockchainSendToken",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.GetLatestHeight,
		activity.RegisterOptions{
			Name: "TONBlockchainGetLatestHeight",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.GetLatestBlock,
		activity.RegisterOptions{
			Name: "TONBlockchainGetLatestBlock",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.CreateOrUpdateLatestBlock,
		activity.RegisterOptions{
			Name: "TONBlockchainCreateOrUpdateLatestBlock",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.GetAllWallets,
		activity.RegisterOptions{
			Name: "TONBlockchainGetAllWallets",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.GetBlock,
		activity.RegisterOptions{
			Name: "TONBlockchainGetBlock",
		},
	)
	worker.RegisterActivityWithOptions(
		w.blockchainClient.GetWallet,
		activity.RegisterOptions{
			Name: "TONBlockchainGetWallet",
		},
	)
	worker.RegisterWorkflowWithOptions(
		w.IndexBlockWorkflow,
		workflow.RegisterOptions{
			Name: "TONIndexBlockWorkflow",
		},
	)
	worker.RegisterWorkflowWithOptions(
		w.ProcessPayment,
		workflow.RegisterOptions{
			Name: "TONProcessPayment",
		},
	)
	worker.RegisterWorkflowWithOptions(
		w.HandlePayment,
		workflow.RegisterOptions{
			Name: "TONHandlePayment",
		},
	)
	worker.RegisterWorkflowWithOptions(
		w.HandleWithdrawal,
		workflow.RegisterOptions{
			Name: "TONHandleWithdrawal",
		},
	)
	worker.RegisterActivityWithOptions(
		w.SaveTransactionToGateway,
		activity.RegisterOptions{
			Name: "TONSaveTransactionToGateway",
		},
	)
}

func (w *Workflow) IndexBlockWorkflow(ctx workflow.Context, start uint64, end uint64) error {
	const maxBlocksPerRun = 10
	blocksProcessed := 0

	activityOptions := workflow.ActivityOptions{
		StartToCloseTimeout: 5 * time.Minute,
		RetryPolicy: &temporal.RetryPolicy{
			MaximumAttempts: 6,
		},
	}
	ctx = workflow.WithActivityOptions(ctx, activityOptions)

	var allWallets []client.Wallet
	more := true
	offset := int(0)
	for more {
		var wallets client.ListWallet

		err := workflow.ExecuteActivity(ctx, w.blockchainClient.GetAllWallets, offset).Get(ctx, &wallets)
		if err != nil {
			return fmt.Errorf("eth workflow: %w", err)
		}

		allWallets = append(allWallets, wallets.Items...)

		more = wallets.More
		offset += len(wallets.Items)
	}

	for start <= end {
		if blocksProcessed >= maxBlocksPerRun {
			return workflow.NewContinueAsNewError(ctx, w.IndexBlockWorkflow, start, end)
		}

		var blockResponse blockchainclient.BlockResponse

		height := int64(start)

		err := workflow.ExecuteActivity(ctx, w.blockchainClient.GetBlock, &height).Get(ctx, &blockResponse)
		if err != nil {
			return fmt.Errorf("ton workflow: %w", err)
		}

		if blockResponse.NotFound != nil || blockResponse.Block == nil {
			err := workflow.Sleep(ctx, 30*time.Second)
			if err != nil {
				return err
			}
			continue
		}

		block := blockResponse.Block

		for _, tx := range block.Transactions {
			for _, wallet := range allWallets {
				if wallet.Address == tx.Receiver ||
					wallet.Address == tx.Sender ||
					w.hotWalletAddress == tx.Receiver ||
					w.hotWalletAddress == tx.Sender {
					var createTransaction client.Transaction

					err := copier.Copy(&createTransaction, &tx)
					if err != nil {
						return fmt.Errorf("ton workflow: %w", err)
					}

					err = workflow.ExecuteActivity(ctx, w.blockchainClient.CreateTransaction, &createTransaction).Get(ctx, nil)
					if err != nil {
						return fmt.Errorf("ton workflow: %w", err)
					}

					break
				}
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
		return fmt.Errorf("ton workflow: %w", err)
	}

	if payment.Currency == "TON" {
		req := client.SendTransaction{
			Amount:     tx.Amount,
			Sender:     wallet.Address,
			PrivateKey: wallet.PrivateKey,
			Receiver:   w.hotWalletAddress,
		}

		var response client.SendTransactionResponse

		err = workflow.ExecuteActivity(ctx, w.blockchainClient.SendTON, req).Get(ctx, &response)
		if err != nil {
			return fmt.Errorf("ton workflow: %w", err)
		}

		fmt.Println(response.TxHash)
	} else {
		delegateAmount := big.NewInt(int64(w.delegateAmount))

		delegate := client.SendTransaction{
			Amount: openapi.BigInt{
				Int: *delegateAmount,
			},
			Sender:     w.bankWalletAddress,
			PrivateKey: w.bankWalletPrivateKey,
			Receiver:   wallet.Address,
		}

		var response client.SendTransactionResponse

		err = workflow.ExecuteActivity(ctx, w.blockchainClient.SendTON, delegate).Get(ctx, &response)
		if err != nil {
			return fmt.Errorf("ton workflow: %w", err)
		}

		err = workflow.Sleep(ctx, 30*time.Second)
		if err != nil {
			return fmt.Errorf("ton workflow: %w", err)
		}

		collect := client.SendTokenTransaction{
			Amount:          tx.Amount,
			Sender:          wallet.Address,
			PrivateKey:      wallet.PrivateKey,
			Receiver:        w.hotWalletAddress,
			ContractAddress: tx.Currency,
		}

		err = workflow.ExecuteActivity(ctx, w.blockchainClient.SendToken, collect).Get(ctx, &response)
		if err != nil {
			return fmt.Errorf("ton workflow: %w", err)
		}

		err = workflow.Sleep(ctx, 30*time.Second)
		if err != nil {
			return fmt.Errorf("ton workflow: %w", err)
		}

		var balance openapi.BigInt

		err = workflow.ExecuteActivity(ctx, w.blockchainClient.GetBalance, wallet.Address, "TON").Get(ctx, &balance)

		reclaim := client.SendTransaction{
			Amount:     balance,
			Sender:     wallet.Address,
			PrivateKey: wallet.PrivateKey,
			Receiver:   w.bankWalletAddress,
		}

		err = workflow.ExecuteActivity(ctx, w.blockchainClient.SendTON, reclaim).Get(ctx, &response)
		if err != nil {
			return fmt.Errorf("ton workflow: %w", err)
		}
	}

	return nil
}

func (w *Workflow) HandlePayment(ctx workflow.Context, payment *client.Payment) error {
	activityOptions := workflow.ActivityOptions{
		StartToCloseTimeout: 1 * time.Minute,
	}
	ctx = workflow.WithActivityOptions(ctx, activityOptions)
	ctx = workflow.WithChildOptions(ctx, workflow.ChildWorkflowOptions{})

	var txs []client.Transaction

	dueTime := time.Now().Unix() + 10800

	for {
		err := workflow.ExecuteActivity(ctx, w.blockchainClient.ListTransactions, payment.ReceiverAddress, nil).Get(ctx, &txs)
		if err != nil {
			return fmt.Errorf("ton workflow: %w", err)
		}

		for _, tx := range txs {
			symbol := "TON"
			if tx.Currency != "TON" {
				for tokenSymbol, contractAddress := range validTokens {
					if strings.ToLower(contractAddress) == strings.ToLower(tx.Currency) {
						symbol = tokenSymbol
						break
					}

				}
			}
			if *tx.Synced == false {
				err = workflow.ExecuteActivity(ctx, w.SaveTransactionToGateway, &tx, payment).Get(ctx, nil)
				if err != nil {
					return fmt.Errorf("ton workflow: %w", err)
				}

				err = workflow.ExecuteActivity(ctx, w.blockchainClient.SyncTransaction, tx.TxHash).Get(ctx, nil)
				if err != nil {
					return fmt.Errorf("ton workflow: %w", err)
				}

				if payment.ReceiverAddress == tx.Receiver && payment.Currency == symbol {
					err = workflow.ExecuteChildWorkflow(ctx, w.ProcessPayment, payment, &tx).Get(ctx, nil)
					if err != nil {
						return fmt.Errorf("ton workflow: %w", err)
					}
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

func (w *Workflow) SaveTransactionToGateway(
	ctx context.Context,
	transaction *client.Transaction,
	payment *client.Payment,
) error {
	hc := httpclient.New()
	url := fmt.Sprintf("%s/transactions/", w.gatewayURL)

	symbol := "TON"

	if transaction.Currency != "TON" {
		for tokenSymbol, contractAddress := range validTokens {
			if strings.ToLower(contractAddress) == strings.ToLower(transaction.Currency) {
				symbol = tokenSymbol
				break
			}
		}
	}
	const dateTimeFormat = "2006-01-02 15:04:05.000000"
	blockTIme := time.Unix(int64(transaction.BlockTime), 0)

	var txType string

	if transaction.Receiver == payment.ReceiverAddress && payment.Currency == symbol {
		txType = "DEPOSIT"
	} else if transaction.Sender == w.bankWalletAddress && transaction.Receiver == payment.ReceiverAddress && symbol == "TON" {
		txType = "DELEGATE"
	} else if transaction.Sender == payment.ReceiverAddress && payment.Currency == symbol {
		txType = "COLLECT"
	} else if transaction.Sender == payment.ReceiverAddress && symbol == "TON" {
		txType = "RECLAIM"
	}

	if txType == "" {
		return fmt.Errorf("transaction type: %v", transaction)
	}

	gatewayTx := GatewayTx{
		Payment:         &payment.Id,
		Amount:          transaction.Amount,
		Sender:          transaction.Sender,
		Receiver:        transaction.Receiver,
		BlockDate:       blockTIme.Format(dateTimeFormat),
		TransactionHash: transaction.TxHash,
		Height:          *transaction.Height,
		CurrencySymbol:  symbol,
		NetworkName:     "TON",
		Type:            txType,
		Fee:             *transaction.Fee,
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

func (w *Workflow) IndexWalletTransactionsWorkflow(ctx workflow.Context) error {
	activityOptions := workflow.ActivityOptions{
		StartToCloseTimeout: 10 * time.Minute,
	}
	ctx = workflow.WithActivityOptions(ctx, activityOptions)

	var latestHeight uint64

	err := workflow.ExecuteActivity(ctx, w.blockchainClient.GetLatestHeight).Get(ctx, &latestHeight)
	if err != nil {
		return fmt.Errorf("ton workflow: %w", err)
	}

	var lastestIndexedBlock *client.LatestBlock

	err = workflow.ExecuteActivity(ctx, w.blockchainClient.GetLatestBlock).Get(ctx, &lastestIndexedBlock)
	if err != nil {
		return fmt.Errorf("ton workflow: %w", err)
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
			return fmt.Errorf("ton workflow: %w", err)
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

	if withdrawal.Currency == "TON" {
		withdrawTransaction := client.SendTransaction{
			Amount:     withdrawal.Amount,
			Sender:     w.hotWalletAddress,
			Receiver:   withdrawal.Receiver,
			PrivateKey: w.hotWalletPrivateKey,
		}
		err := workflow.ExecuteActivity(ctx, w.blockchainClient.SendTON, &withdrawTransaction).Get(ctx, &response)
		if err != nil {
			return fmt.Errorf("ton workflow: %w", err)
		}
	} else {
		contractAddress := validTokens[withdrawal.Currency]

		withdrawTransaction := client.SendTokenTransaction{
			Amount:          withdrawal.Amount,
			Sender:          w.hotWalletAddress,
			Receiver:        withdrawal.Receiver,
			PrivateKey:      w.hotWalletPrivateKey,
			ContractAddress: contractAddress,
		}
		err := workflow.ExecuteActivity(ctx, w.blockchainClient.SendToken, &withdrawTransaction).Get(ctx, &response)
		if err != nil {
			return fmt.Errorf("ton workflow: %w", err)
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
		return fmt.Errorf("ton workflow: %w", err)
	}

	var txs []client.Transaction

	dueTime := time.Now().Unix() + 3000

	for {
		err := workflow.ExecuteActivity(ctx, w.blockchainClient.ListTransactions, w.hotWalletAddress, &response.TxHash).Get(ctx, &txs)
		if err != nil {
			return fmt.Errorf("ton workflow: %w", err)
		}
		if len(txs) > 0 {
			initialTx := txs[0]
			queryId := initialTx.QueryId

			var traceTxs []client.Transaction
			err := workflow.ExecuteActivity(ctx, w.blockchainClient.GetTransactionByQueryId, w.hotWalletAddress, &queryId).Get(ctx, &traceTxs)
			if err != nil {
				return fmt.Errorf("ton workflow: %w", err)
			}

			var tx client.Transaction
			for _, ttx := range traceTxs {
				if ttx.TxHash != initialTx.TxHash {
					tx = ttx
				}
			}

			if tx.Currency != "" && *tx.Synced == false {
				err = workflow.ExecuteActivity(ctx, w.SaveWithdrawalTransactionToGateway, &tx, withdrawal).Get(ctx, nil)
				if err != nil {
					return fmt.Errorf("ton workflow: %w", err)
				}

				err := workflow.ExecuteActivity(ctx, w.UpdateWithdrawalTxHash, tx.TxHash, withdrawal).Get(ctx, nil)
				if err != nil {
					return fmt.Errorf("ton workflow: %w", err)
				}

				err = workflow.ExecuteActivity(ctx, w.blockchainClient.SyncTransaction, tx.TxHash).Get(ctx, nil)
				if err != nil {
					return fmt.Errorf("ton workflow: %w", err)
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

func (w *Workflow) SaveWithdrawalTransactionToGateway(
	ctx context.Context,
	transaction *client.Transaction,
	withdrawal *client.Withdrawal,
) error {
	hc := httpclient.New()
	url := fmt.Sprintf("%s/transactions/", w.gatewayURL)

	symbol := "TON"

	if transaction.Currency != "TON" {
		for tokenSymbol, contractAddress := range validTokens {
			if strings.ToLower(contractAddress) == strings.ToLower(transaction.Currency) {
				symbol = tokenSymbol
				break
			}
		}
	}
	const dateTimeFormat = "2006-01-02 15:04:05.000000"
	blockTIme := time.Unix(int64(transaction.BlockTime), 0)

	txType := "WITHDRAW"

	gatewayTx := GatewayTx{
		Withdrawal:      &withdrawal.Id,
		Amount:          transaction.Amount,
		Sender:          transaction.Sender,
		Receiver:        transaction.Receiver,
		BlockDate:       blockTIme.Format(dateTimeFormat),
		TransactionHash: transaction.TxHash,
		Height:          *transaction.Height,
		CurrencySymbol:  symbol,
		NetworkName:     "TON",
		Type:            txType,
		Fee:             *transaction.Fee,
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
		return fmt.Errorf("ton workflow: %w", err)
	}

	if wallet.Address == "" {
		return fmt.Errorf("eth workflow: Wallet not found")
	}

	var balance openapi.BigInt

	if payment.Currency == "TON" {
		err := workflow.ExecuteActivity(ctx, w.blockchainClient.GetBalance, payment.ReceiverAddress, payment.Currency).Get(ctx, &balance)
		if err != nil {
			return fmt.Errorf("ton workflow: %w", err)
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

			err = workflow.ExecuteActivity(ctx, w.blockchainClient.SendTON, req).Get(ctx, &response)
			if err != nil {
				return fmt.Errorf("ton workflow: %w", err)
			}
		}
	} else {
		var (
			depositBalance  openapi.BigInt
			delegateBalance openapi.BigInt
			response        client.SendTransactionResponse
		)

		contractAddress := validTokens[payment.Currency]

		err := workflow.ExecuteActivity(ctx, w.blockchainClient.GetBalance, payment.ReceiverAddress, contractAddress).Get(ctx, &depositBalance)
		if err != nil {
			return fmt.Errorf("ton workflow: %w", err)
		}

		zero := big.NewInt(0)

		err = workflow.ExecuteActivity(ctx, w.blockchainClient.GetBalance, payment.ReceiverAddress, "TON").Get(ctx, &delegateBalance)
		if err != nil {
			return fmt.Errorf("ton workflow: %w", err)
		}

		if depositBalance.Cmp(zero) > 0 {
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

				err = workflow.ExecuteActivity(ctx, w.blockchainClient.SendTON, delegate).Get(ctx, &response)
				if err != nil {
					return fmt.Errorf("ton workflow: %w", err)
				}

				err = workflow.Sleep(ctx, 30*time.Second)
				if err != nil {
					return err // Handle cancellation or other errors
				}
			}

			collect := client.SendTokenTransaction{
				Amount:          depositBalance,
				Sender:          wallet.Address,
				PrivateKey:      wallet.PrivateKey,
				Receiver:        w.hotWalletAddress,
				ContractAddress: contractAddress,
			}

			err = workflow.ExecuteActivity(ctx, w.blockchainClient.SendToken, collect).Get(ctx, &response)
			if err != nil {
				return fmt.Errorf("ton workflow: %w", err)
			}

			err = workflow.Sleep(ctx, 30*time.Second)
			if err != nil {
				return err // Handle cancellation or other errors
			}

			var balance openapi.BigInt

			err = workflow.ExecuteActivity(ctx, w.blockchainClient.GetBalance, wallet.Address, "TON").Get(ctx, &balance)

			reclaim := client.SendTransaction{
				Amount:     balance,
				Sender:     wallet.Address,
				PrivateKey: wallet.PrivateKey,
				Receiver:   w.bankWalletAddress,
			}

			err = workflow.ExecuteActivity(ctx, w.blockchainClient.SendTON, reclaim).Get(ctx, &response)
			if err != nil {
				return fmt.Errorf("ton workflow: %w", err)
			}

		} else if delegateBalance.Cmp(zero) > 0 {
			reclaim := client.SendTransaction{
				Amount:     delegateBalance,
				Sender:     wallet.Address,
				PrivateKey: wallet.PrivateKey,
				Receiver:   w.bankWalletAddress,
			}

			err = workflow.ExecuteActivity(ctx, w.blockchainClient.SendTON, reclaim).Get(ctx, &response)
			if err != nil {
				return fmt.Errorf("ton workflow: %w", err)
			}
		}
	}

	var txs []client.Transaction

	dueTime := time.Now().Unix() + 900

	for {
		err := workflow.ExecuteActivity(ctx, w.blockchainClient.ListTransactions, payment.ReceiverAddress, nil).Get(ctx, &txs)
		if err != nil {
			return fmt.Errorf("ton workflow: %w", err)
		}

		for _, tx := range txs {
			if *tx.Synced == false {
				err = workflow.ExecuteActivity(ctx, w.SaveTransactionToGateway, &tx, &payment).Get(ctx, nil)
				if err != nil {
					return fmt.Errorf("ton workflow: %w", err)
				}

				err = workflow.ExecuteActivity(ctx, w.blockchainClient.SyncTransaction, tx.TxHash).Get(ctx, nil)
				if err != nil {
					return fmt.Errorf("ton workflow: %w", err)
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
