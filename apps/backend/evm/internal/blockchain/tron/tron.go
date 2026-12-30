package tron

import (
	"context"
	"encoding/hex"
	"errors"
	"fmt"
	"math/big"
	"regexp"
	"strconv"
	"strings"
	"time"

	"github.com/fbsobreira/gotron-sdk/pkg/address"
	"github.com/fbsobreira/gotron-sdk/pkg/client"
	"github.com/fbsobreira/gotron-sdk/pkg/client/transaction"
	"github.com/fbsobreira/gotron-sdk/pkg/keys"
	"github.com/fbsobreira/gotron-sdk/pkg/proto/api"
	"github.com/fbsobreira/gotron-sdk/pkg/proto/core"
	"github.com/golang/protobuf/proto"
	"github.com/ilyagroup/arzsepaar/apps/backend/evm/internal/config"
	oapi "github.com/ilyagroup/arzsepaar/apps/backend/evm/internal/gen/evmoapi"
	"github.com/ilyagroup/arzsepaar/libs/openapi"
)

type TrxBackend struct {
	clnt    *client.GrpcClient
	chainID *big.Int
}

func New(url string, apiKey string) (*TrxBackend, error) {
	c := client.NewGrpcClientWithTimeout(url, 1*time.Minute)
	if apiKey != "" {
		err := c.SetAPIKey(apiKey)
		if err != nil {
			return nil, err
		}
	}

	err := c.Start(client.GRPCInsecure())
	if err != nil {
		return nil, err
	}

	//chainId, err := c.ChainID(context.Background())
	//if err != nil {
	//	return nil, fmt.Errorf("ethereum: %w", err)
	//}

	blockchain := TrxBackend{
		clnt:    c,
		chainID: big.NewInt(0),
	}

	return &blockchain, nil
}

func (b TrxBackend) CreateWallet(_ context.Context) (*oapi.Wallet, error) {
	privKey, err := keys.GenerateKey()
	if err != nil {
		return nil, err
	}

	addr := address.BTCECPrivkeyToAddress(privKey)

	wallet := oapi.Wallet{
		Address:    addr.String(),
		PrivateKey: privKey.Key.String(),
	}

	return &wallet, nil

}

func (b TrxBackend) GetHeight(_ context.Context) (*uint64, error) {
	latestBlock, err := b.clnt.GetNowBlock()
	if err != nil {
		return nil, err
	}

	height := uint64(latestBlock.BlockHeader.RawData.Number)

	return &height, nil
}
func (b TrxBackend) SendTransaction(
	_ context.Context,
	sender string,
	ok string,
	receiver string,
	amount big.Int,
) (*string, error) {
	if !b.IsValidTronFormat(receiver) {
		return nil, fmt.Errorf("receiver %s is invalid", receiver)
	}

	accountResource, err := b.clnt.GetAccountResource(sender)
	if err != nil {
		return nil, err
	}

	freeNetLimit := accountResource.FreeNetLimit
	netLimit := accountResource.NetLimit
	freeNetUsed := accountResource.FreeNetUsed
	netUsed := accountResource.NetUsed
	neededNet := int64(268)

	availableNet := (freeNetLimit + netLimit) - (freeNetUsed + netUsed)
	if availableNet < neededNet && amount.Int64() != 1 {
		amount.Sub(&amount, big.NewInt(neededNet*1000))
	}

	funderKey, err := keys.GetPrivateKeyFromHex(ok)
	if err != nil {
		return nil, err
	}

	tx, err := b.clnt.Transfer(sender, receiver, amount.Int64())
	if err != nil {
		return nil, err
	}

	signedTx, err := transaction.SignTransaction(tx.Transaction, funderKey)
	if err != nil {
		return nil, err
	}

	result, err := b.clnt.Broadcast(signedTx)
	if err != nil {
		return nil, err
	}

	if !result.Result ||
		result.Code != api.Return_SUCCESS {
		return nil, errors.New(result.String())
	}

	txHash := hex.EncodeToString(tx.Txid)

	return &txHash, nil
}
func (b TrxBackend) SendTokenTransaction(
	_ context.Context,
	sender string,
	pk string,
	receiver string,
	amount big.Int,
	contractAddress string,
) (*string, error) {
	if !b.IsValidTronFormat(receiver) {
		return nil, fmt.Errorf("receiver %s is invalid", receiver)
	}

	funderKey, err := keys.GetPrivateKeyFromHex(pk)
	if err != nil {
		return nil, err
	}

	tx, err := b.clnt.TRC20Send(sender, receiver, contractAddress, &amount, 20000000)
	if err != nil {
		return nil, err
	}

	signedTx, err := transaction.SignTransaction(tx.Transaction, funderKey)
	if err != nil {
		return nil, err
	}

	result, err := b.clnt.Broadcast(signedTx)
	if err != nil {
		return nil, err
	}

	if !result.Result ||
		result.Code != api.Return_SUCCESS {
		return nil, errors.New(result.String())
	}

	txHash := hex.EncodeToString(tx.Txid)

	return &txHash, nil
}

const TransferTopic = "ddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef"

func (b TrxBackend) GetBlock(
	_ context.Context,
	blockNumber int64,
) (*oapi.Block, error) {
	block, err := b.clnt.GetBlockByNum(blockNumber)
	if err != nil {
		return nil, err
	}

	timestamp := block.BlockHeader.RawData.Timestamp / 1000

	txInfos, err := b.clnt.GetBlockInfoByNum(blockNumber)
	if err != nil {
		return nil, err
	}

	var txs []oapi.Transaction

	height := uint32(blockNumber)

	for _, tx := range block.GetTransactions() {
		txHash := hex.EncodeToString(tx.Txid)
		contracts := tx.Transaction.GetRawData().GetContract()

		for _, contract := range contracts {
			if contract.Type == core.Transaction_Contract_TransferContract {

				var transfer core.TransferContract
				err := proto.Unmarshal(contract.GetParameter().GetValue(), &transfer)
				if err != nil {
					continue
				}

				sender := address.Address(transfer.OwnerAddress).String()
				receiver := address.Address(transfer.ToAddress).String()

				amount := big.NewInt(transfer.Amount)

				var fee *uint64
				var result core.TransactionInfoCode
				for _, txInfo := range txInfos.GetTransactionInfo() {
					txInfoHash := hex.EncodeToString(txInfo.Id)
					if txInfoHash == txHash {
						txFee := uint64(txInfo.Fee)
						fee = &txFee
						result = txInfo.Result
					}

				}
				if result != core.TransactionInfo_SUCESS {
					continue
				}

				trx := oapi.Transaction{
					Hash:   &txHash,
					TxHash: txHash,
					Amount: openapi.BigInt{
						Int: *amount,
					},
					Sender:    sender,
					Receiver:  receiver,
					Currency:  "TRX",
					BlockTime: uint32(timestamp),
					Height:    &height,
					Fee:       fee,
				}
				txs = append(txs, trx)
			}
		}

	}

	for _, txInfo := range txInfos.GetTransactionInfo() {
		if txInfo.Result != core.TransactionInfo_SUCESS {
			continue
		}

		for _, log := range txInfo.Log {
			contractAddr := toTronAddress(log.Address)

			valid := false
			for _, v := range config.ValidTokens {
				if v == contractAddr {
					valid = true
					break
				}
			}
			if !valid {
				continue
			}

			if len(log.Topics) < 3 || hex.EncodeToString(log.Topics[0]) != TransferTopic {
				continue
			}

			fromHex := append([]byte{0x41}, log.Topics[1][12:]...)
			toHex := append([]byte{0x41}, log.Topics[2][12:]...)

			sender := address.Address(fromHex).String()
			receiver := address.Address(toHex).String()

			amount := new(big.Int).SetBytes(log.Data)

			txHash := hex.EncodeToString(txInfo.Id)

			fee := uint64(txInfo.Fee)

			trx := oapi.Transaction{
				Hash:   &txHash,
				TxHash: txHash,
				Amount: openapi.BigInt{
					Int: *amount,
				},
				Sender:    sender,
				Receiver:  receiver,
				Currency:  contractAddr,
				BlockTime: uint32(timestamp),
				Fee:       &fee,
				Height:    &height,
			}
			txs = append(txs, trx)
		}
	}

	blk := &oapi.Block{
		Height:       uint32(blockNumber),
		Transactions: txs,
		Time:         0,
	}
	return blk, nil
}

func (b TrxBackend) GetBalance(_ context.Context, addr string, contractAddress *string) (*big.Int, error) {
	if contractAddress == nil {
		account, err := b.clnt.GetAccount(addr)
		if err != nil {
			if err.Error() == "account not found" {
				return big.NewInt(0), nil
			}
			return nil, err
		}

		balance := big.NewInt(account.Balance)
		return balance, nil
	} else {
		addr, err := address.Base58ToAddress(addr)
		if err != nil {
			return nil, err
		}

		method := "balanceOf(address)"
		data := fmt.Sprintf(`[{"address": "%s"}]`, addr.String())

		result, err := b.clnt.TriggerConstantContract("", *contractAddress, method, data)
		if err != nil {
			return nil, err
		}

		return new(big.Int).SetBytes(result.ConstantResult[0]), nil
	}
}

func (b TrxBackend) GetSymbol(_ context.Context, _ string) (*string, error) {
	return nil, nil
}

func toTronAddress(addrBytes []byte) string {
	if len(addrBytes) == 21 {
		if addrBytes[0] == 0x41 {
			return address.Address(addrBytes).String()
		}
		addrBytes = addrBytes[1:]
	}

	if len(addrBytes) == 20 {
		fullAddr := append([]byte{0x41}, addrBytes...)
		return address.Address(fullAddr).String()
	}

	return ""
}

var tronAddressRegex = regexp.MustCompile(`^T[1-9A-HJ-NP-Za-km-z]{33}$`)

func (b TrxBackend) IsValidTronFormat(address string) bool {
	return tronAddressRegex.MatchString(address)
}

func (b TrxBackend) GetTransaction(_ context.Context, _ string) (*oapi.Transaction, error) {
	return nil, nil
}

func (b TrxBackend) GetFee(_ context.Context, currency *string) (*big.Int, error) {
	if currency == nil {
		return big.NewInt(int64(684000)), nil
	}

	fromAddress := "TKGFgSwRw9LKKLdJLD1nFJrSdxSkVU6vGP"
	contractAddress := *currency
	recipient := "TS4Wv6uSGv7F98riK6JRbPEouCuu4aFvL6"
	amount := "1000000"

	jsonParams := fmt.Sprintf(`[{"address": "%s"},{"uint256": "%s"}]`, recipient, amount)

	result, err := b.clnt.TriggerConstantContract(
		fromAddress,
		contractAddress,
		"transfer(address,uint256)",
		jsonParams,
	)

	if err != nil {
		return nil, err
	}

	if !result.Result.Result {
		return nil, fmt.Errorf("result is not true")
	}

	energyUsed := result.EnergyUsed

	energyPrices, err := b.clnt.GetEnergyPrices()
	if err != nil {
		return nil, err
	}

	pricesString := energyPrices.GetPrices()
	if pricesString == "" {
		return nil, errors.New("no prices found")
	}

	prices := strings.Split(pricesString, ",")

	latestPrice := strings.Split(prices[len(prices)-1], ":")[1]

	latestEntry, err := strconv.Atoi(latestPrice)
	if err != nil {
		return nil, err
	}

	costInSun := energyUsed * int64(latestEntry)

	return big.NewInt(costInSun), nil
}
