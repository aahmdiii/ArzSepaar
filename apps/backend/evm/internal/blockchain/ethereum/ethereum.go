package ethereum

import (
	"context"
	"crypto/ecdsa"
	"encoding/hex"
	"fmt"
	"math/big"
	"regexp"
	"time"

	"github.com/ethereum/go-ethereum"
	"github.com/ethereum/go-ethereum/accounts/abi/bind"
	"github.com/ethereum/go-ethereum/common"
	"github.com/ethereum/go-ethereum/common/hexutil"
	"github.com/ethereum/go-ethereum/core"
	"github.com/ethereum/go-ethereum/core/types"
	"github.com/ethereum/go-ethereum/crypto"
	"github.com/ethereum/go-ethereum/ethclient"
	"github.com/ethereum/go-ethereum/params"
	"github.com/ethereum/go-ethereum/rpc"
	"github.com/xeptan/zion/apps/backend/evm/internal/blockchain"
	"github.com/xeptan/zion/apps/backend/evm/internal/config"
	oapi "github.com/xeptan/zion/apps/backend/evm/internal/gen/evmoapi"
	"golang.org/x/crypto/sha3"
)

type EthBackend struct {
	url              string
	nativeCoin       string
	chainID          *big.Int
	feeWalletAddress string
}

func New(
	url string,
	nativeCoin string,
	feeWalletAddress string,
) (*EthBackend, error) {
	client, err := ethclient.Dial(url)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	chainId, err := client.ChainID(context.Background())
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	bln := EthBackend{
		url:              url,
		nativeCoin:       nativeCoin,
		chainID:          chainId,
		feeWalletAddress: feeWalletAddress,
	}

	return &bln, nil
}

func (b EthBackend) CreateWallet(_ context.Context) (*oapi.Wallet, error) {
	privateKey, err := crypto.GenerateKey()
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	privateKeyBytes := crypto.FromECDSA(privateKey)
	privateKeyHex := hexutil.Encode(privateKeyBytes)[2:]

	publicKey := privateKey.Public()

	publicKeyECDSA, ok := publicKey.(*ecdsa.PublicKey)
	if !ok {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	address := crypto.PubkeyToAddress(*publicKeyECDSA).Hex()

	res := oapi.Wallet{
		Address:    address,
		PrivateKey: privateKeyHex,
	}

	return &res, nil

}

func (b EthBackend) GetHeight(ctx context.Context) (*uint64, error) {
	client, err := ethclient.Dial(b.url)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	height, err := client.BlockNumber(ctx)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	return &height, nil
}
func (b EthBackend) SendTransaction(ctx context.Context, sender string, ok string, receiver string, amount big.Int) (*string, error) {
	if !b.IsValidTronFormat(receiver) {
		return nil, fmt.Errorf("ethereum: invalid address")
	}

	client, err := ethclient.Dial(b.url)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	privateKey, err := crypto.HexToECDSA(ok)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	fromAddress := common.HexToAddress(sender)

	nonce, err := client.PendingNonceAt(ctx, fromAddress)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	toAddress := common.HexToAddress(receiver)

	balance, err := b.GetBalance(ctx, sender, nil)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	var tx *types.Transaction
	if balance.Cmp(&amount) == 0 {
		gasPrice, err := client.SuggestGasPrice(ctx)
		if err != nil {
			return nil, fmt.Errorf("ethereum: %w", err)
		}
		if b.nativeCoin == "ETH" {
			gasPrice = new(big.Int).Mul(gasPrice, big.NewInt(2))
		}

		gasLimit := uint64(21000)

		totalFee := new(big.Int).Mul(gasPrice, big.NewInt(int64(gasLimit)))
		sendAmount := new(big.Int).Sub(&amount, totalFee)

		txData := types.LegacyTx{
			Nonce:    nonce,
			GasPrice: gasPrice,
			Gas:      gasLimit,
			To:       &toAddress,
			Value:    sendAmount,
			Data:     nil,
		}

		tx = types.NewTx(&txData)
	} else {
		priorityFee, gasFeeCap, err := b.gases(ctx)
		if err != nil {
			return nil, fmt.Errorf("ethereum: %w", err)
		}

		gasLimit := uint64(21000)

		maxFee := new(big.Int).Mul(gasFeeCap, new(big.Int).SetUint64(gasLimit))
		sendAmount := new(big.Int).Sub(&amount, maxFee)

		txData := types.DynamicFeeTx{
			ChainID:   b.chainID,
			Nonce:     nonce,
			GasTipCap: priorityFee,
			GasFeeCap: gasFeeCap,
			Gas:       gasLimit,
			To:        &toAddress,
			Value:     sendAmount,
			Data:      nil,
		}

		tx = types.NewTx(&txData)
	}

	signedTx, err := types.SignTx(tx, types.LatestSignerForChainID(b.chainID), privateKey)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	err = client.SendTransaction(ctx, signedTx)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	waitForMindCtx, cancel := context.WithTimeout(ctx, 20*time.Minute)
	defer cancel()

	_, err = bind.WaitMined(waitForMindCtx, client, signedTx)
	if err != nil {
		fmt.Println("Failed to wait for transaction to be mined:", err)
	}

	txHash := signedTx.Hash().Hex()

	return &txHash, nil
}
func (b EthBackend) SendTokenTransaction(
	ctx context.Context,
	sender string,
	pk string,
	receiver string,
	amount big.Int,
	contractAddress string,
) (*string, error) {
	if !b.IsValidTronFormat(receiver) {
		return nil, fmt.Errorf("ethereum: invalid address")
	}

	client, err := ethclient.Dial(b.url)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	privateKey, err := crypto.HexToECDSA(pk)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	token, err := blockchain.NewErc20(common.HexToAddress(contractAddress), client)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	fromAddress := common.HexToAddress(sender)

	nonce, err := client.PendingNonceAt(ctx, fromAddress)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	key, err := bind.NewKeyedTransactorWithChainID(privateKey, b.chainID)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	toAddress := common.HexToAddress(receiver)

	priorityFee, gasFeeCap, err := b.gases(ctx)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	gasLimit := uint64(100000)

	tx, err := token.Transfer(&bind.TransactOpts{
		From:      fromAddress,
		Nonce:     big.NewInt(int64(nonce)),
		Signer:    key.Signer,
		Value:     big.NewInt(0),
		GasTipCap: priorityFee,
		GasFeeCap: gasFeeCap,
		GasLimit:  gasLimit,
	}, toAddress, &amount)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	waitForMindCtx, cancel := context.WithTimeout(ctx, 20*time.Minute)
	defer cancel()

	_, err = bind.WaitMined(waitForMindCtx, client, tx)
	if err != nil {
		fmt.Println("Failed to wait for transaction to be mined:", err)
	}

	txHash := tx.Hash().Hex()

	return &txHash, nil
}
func (b EthBackend) gases(ctx context.Context) (*big.Int, *big.Int, error) {
	client, err := ethclient.Dial(b.url)
	if err != nil {
		return nil, nil, fmt.Errorf("ethereum: %w", err)
	}

	baseFee, err := client.SuggestGasPrice(ctx)
	if err != nil {
		return nil, nil, fmt.Errorf("ethereum: %w", err)
	}

	priorityFee, err := client.SuggestGasTipCap(ctx)
	if err != nil {
		return nil, nil, fmt.Errorf("ethereum: %w", err)
	}

	minTip := big.NewInt(1000000000)
	if priorityFee.Cmp(minTip) < 0 {
		priorityFee = minTip
	}

	increment := new(big.Int).Mul(big.NewInt(2), big.NewInt(params.GWei))
	gasFeeCap := new(big.Int).Add(baseFee, increment)
	gasFeeCap.Add(gasFeeCap, priorityFee)

	return priorityFee, gasFeeCap, nil
}

func (b EthBackend) GetBlock(
	ctx context.Context,
	blockNumber int64,
) (*oapi.Block, error) {
	client, err := ethclient.Dial(b.url)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	defer client.Close()

	block, err := client.BlockByNumber(ctx, big.NewInt(blockNumber))
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	var res oapi.Block

	for _, blockTx := range block.Transactions() {
		bn := block.Number().Uint64()

		tx, err := b.parseTransaction(ctx, blockTx, &bn, b.chainID)
		if err != nil {
			fmt.Println(fmt.Errorf("ethereum: %w", err))
			continue
		}
		if tx != nil {
			res.Transactions = append(res.Transactions, *tx)
		}
	}

	bn := rpc.BlockNumber(blockNumber)
	bnoh := rpc.BlockNumberOrHash{
		BlockNumber: &bn,
	}
	blockReceipt, err := client.BlockReceipts(ctx, bnoh)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	for _, receipt := range blockReceipt {
		txs, err := b.parseReceipt(ctx, receipt, client)
		if err != nil {
			return nil, fmt.Errorf("ethereum: %w", err)
		}
		if txs != nil {
			res.Transactions = append(res.Transactions, txs...)
		}
	}

	return &res, nil
}

func (b EthBackend) GetBalance(ctx context.Context, address string, contractAddress *string) (*big.Int, error) {
	if !b.IsValidTronFormat(address) {
		return nil, fmt.Errorf("ethereum: invalid address")
	}

	client, err := ethclient.Dial(b.url)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	defer client.Close()

	account := common.HexToAddress(address)

	if contractAddress == nil {
		balance, err := client.BalanceAt(ctx, account, nil)
		if err != nil {
			return nil, fmt.Errorf("ethereum: %w", err)
		}

		return balance, nil
	}

	erc20, err := blockchain.NewErc20(common.HexToAddress(*contractAddress), client)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	balance, err := erc20.Erc20Caller.BalanceOf(nil, account)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	return balance, nil

}
func (b EthBackend) GetTransaction(ctx context.Context, txHash string) (*oapi.Transaction, error) {
	client, err := ethclient.Dial(b.url)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	hash := common.HexToHash(txHash)

	tx, _, err := client.TransactionByHash(ctx, hash)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	res, err := b.parseTransaction(ctx, tx, nil, b.chainID)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	return res, nil

}
func (b EthBackend) parseTransaction(
	ctx context.Context,
	blockTx *types.Transaction,
	blockNumber *uint64,
	chainId *big.Int,
) (*oapi.Transaction, error) {
	if len(blockTx.Data()) > 4 {
		return nil, nil
	}

	msg, err := core.TransactionToMessage(blockTx, types.LatestSignerForChainID(chainId), nil)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	if blockNumber == nil {
		client, err := ethclient.Dial(b.url)
		if err != nil {
			return nil, fmt.Errorf("ethereum: %w", err)
		}

		receipt, err := client.TransactionReceipt(ctx, blockTx.Hash())
		if err != nil {
			return nil, fmt.Errorf("ethereum: %w", err)
		}

		bn := receipt.BlockNumber.Uint64()
		blockNumber = &bn
	}

	var tx oapi.Transaction

	bn := uint32(*blockNumber)
	fee := blockTx.Gas() * blockTx.GasFeeCap().Uint64()

	tx.Sender = msg.From.Hex()
	if msg.To == nil {
		return nil, fmt.Errorf("ethereum: missing to")
	}
	tx.Receiver = msg.To.Hex()
	tx.TxHash = blockTx.Hash().Hex()
	tx.Height = &bn
	tx.Fee = &fee
	tx.BlockTime = uint32(blockTx.Time().Unix())
	tx.Amount.Int = *msg.Value
	tx.Currency = b.nativeCoin

	return &tx, nil
}
func (b EthBackend) parseReceipt(
	_ context.Context,
	receipt *types.Receipt,
	backend bind.ContractBackend,
) ([]oapi.Transaction, error) {
	var txs []oapi.Transaction
	if receipt.Status != types.ReceiptStatusSuccessful {
		return txs, nil
	}

	for _, log := range receipt.Logs {
		valid := false
		for _, v := range config.ValidTokens {
			if v == log.Address.Hex() {
				valid = true
				break
			}
		}
		if !valid {
			continue
		}
		erc20, _ := blockchain.NewErc20(log.Address, backend)

		var tx oapi.Transaction

		transfer, err := erc20.ParseTransfer(*log)
		if err != nil {
			continue
		}

		bn := uint32(receipt.BlockNumber.Uint64())
		fee := receipt.EffectiveGasPrice.Uint64() * receipt.GasUsed

		tx.TxHash = receipt.TxHash.Hex()
		tx.Currency = log.Address.Hex()
		tx.Amount.Int = *transfer.Value
		tx.Sender = transfer.From.Hex()
		tx.Receiver = transfer.To.Hex()
		tx.BlockTime = uint32(log.BlockTimestamp)
		tx.Height = &bn
		tx.Fee = &fee
		txs = append(txs, tx)
	}

	return txs, nil
}

func (b EthBackend) GetSymbol(_ context.Context, contractAddress string) (*string, error) {
	client, err := ethclient.Dial(b.url)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	erc20, err := blockchain.NewErc20(common.HexToAddress(contractAddress), client)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	symbol, err := erc20.Symbol(nil)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	return &symbol, err
}

var ethAddressRegex = regexp.MustCompile(`^0x[0-9a-fA-F]{40}$`)

func (b EthBackend) IsValidTronFormat(address string) bool {
	return ethAddressRegex.MatchString(address)
}

func (b EthBackend) GetFee(ctx context.Context, currency *string) (*big.Int, error) {
	client, err := ethclient.Dial(b.url)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	gasPrice, err := client.SuggestGasPrice(ctx)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	if currency == nil || *currency == b.nativeCoin {
		return gasPrice.Mul(gasPrice, big.NewInt(21000)), nil
	}

	tokenAddress := common.HexToAddress(*currency)
	fromAddress := common.HexToAddress(b.feeWalletAddress)
	toAddress := common.HexToAddress("0xbf316aea7C18F308aAE9839A7b29CFfDA19ddF97")

	amount := big.NewInt(1000000)
	if b.nativeCoin == "BNB" {
		amount = big.NewInt(1000000000000000000)
	}

	transferFnSignature := []byte("transfer(address,uint256)")
	hash := sha3.NewLegacyKeccak256()
	hash.Write(transferFnSignature)
	methodID := hash.Sum(nil)[:4]
	fmt.Println(hex.EncodeToString(methodID))

	paddedAddress := common.LeftPadBytes(toAddress.Bytes(), 32)
	paddedAmount := common.LeftPadBytes(amount.Bytes(), 32)

	var data []byte
	data = append(data, methodID...)
	data = append(data, paddedAddress...)
	data = append(data, paddedAmount...)

	priorityFee, gasFeeCap, err := b.gases(ctx)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	msg := ethereum.CallMsg{
		From:      fromAddress,
		To:        &tokenAddress,
		Value:     big.NewInt(0),
		Data:      data,
		GasTipCap: priorityFee,
		GasFeeCap: gasFeeCap,
	}

	gasLimit, err := client.EstimateGas(ctx, msg)
	if err != nil {
		return nil, fmt.Errorf("ethereum: %w", err)
	}

	fmt.Printf("Estimated Gas Limit: %d\n", gasLimit)

	total := gasPrice.Mul(gasPrice, big.NewInt(int64(gasLimit)))
	return total, nil

}
