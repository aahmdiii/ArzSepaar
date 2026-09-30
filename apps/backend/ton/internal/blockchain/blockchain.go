package blockchain

import (
	"context"
	"encoding/hex"
	"fmt"
	"log"
	"math/big"
	"strconv"
	"strings"
	"time"

	oapi "github.com/ilyagroup/arzsepaar/apps/backend/ton/internal/gen/tonoapi"
	"github.com/ilyagroup/arzsepaar/libs/openapi"
	"github.com/xssnick/tonutils-go/address"
	"github.com/xssnick/tonutils-go/liteclient"
	"github.com/xssnick/tonutils-go/tlb"
	"github.com/xssnick/tonutils-go/ton"
	"github.com/xssnick/tonutils-go/ton/jetton"
	"github.com/xssnick/tonutils-go/ton/wallet"
)

type Blockchain struct {
	api      ton.APIClientWrapped
	client   *liteclient.ConnectionPool
	globalId int32
}

func New(configURL string) (*Blockchain, error) {
	client := liteclient.NewConnectionPool()

	cfg, err := liteclient.GetConfigFromUrl(context.Background(), configURL)
	if err != nil {
		return nil, err
	}

	err = client.AddConnectionsFromConfig(context.Background(), cfg)
	if err != nil {
		return nil, err
	}

	api := ton.NewAPIClient(client, ton.ProofCheckPolicyFast).WithRetry()
	api.SetTrustedBlockFromConfig(cfg)

	cmci, err := api.CurrentMasterchainInfo(context.Background())
	if err != nil {
		return nil, err
	}

	blk, err := api.GetBlockData(context.Background(), cmci)
	if err != nil {
		return nil, err
	}

	blockchain := Blockchain{
		api:      api,
		client:   client,
		globalId: blk.GlobalID,
	}
	return &blockchain, nil
}
func (b *Blockchain) CreateWallet(ctx context.Context) (*oapi.Wallet, error) {
	testnet := b.globalId == wallet.TestnetGlobalID
	words := wallet.NewSeed()

	w, err := wallet.FromSeed(b.api, words, wallet.ConfigV5R1Final{
		NetworkGlobalID: b.globalId,
	})
	if err != nil {
		return nil, err
	}

	pk := strings.Join(words, " ")

	wal := oapi.Wallet{
		Address:    w.WalletAddress().Testnet(testnet).Bounce(false).String(),
		PrivateKey: pk,
	}
	return &wal, nil
}
func (b *Blockchain) SendTonV5(
	ctx context.Context,
	sender string,
	pk string,
	receiver string,
	amount big.Int,
) (*string, error) {
	if receiver == "" {
		return nil, fmt.Errorf("ethereum: Receiver address is required")
	}

	words := strings.Split(pk, " ")

	log.Println(sender)
	w, err := wallet.FromSeed(b.api, words, wallet.ConfigV5R1Final{
		NetworkGlobalID: b.globalId,
	})
	if err != nil {
		return nil, err
	}
	block, err := b.api.CurrentMasterchainInfo(ctx)
	if err != nil {
		return nil, err
	}
	balance, err := w.GetBalance(ctx, block)
	if err != nil {
		return nil, err
	}

	res, err := b.api.WaitForBlock(block.SeqNo).GetAccount(ctx, block, w.WalletAddress())
	if err != nil {
		log.Fatalln("get account err:", err.Error())
		return nil, err
	}

	activationAmount := tlb.MustFromTON("0.005")
	if !res.IsActive || res.Data == nil {
		comment := "Wallet Activation"
		transfer, err := w.BuildTransfer(w.WalletAddress(), activationAmount, false, comment)
		if err != nil {
			return nil, err
		}

		waitForMindCtx, cancel := context.WithTimeout(ctx, 10*time.Minute)
		defer cancel()

		_, _, err = w.SendWaitTransaction(waitForMindCtx, transfer)
		if err != nil {
			return nil, err
		}
		time.Sleep(35 * time.Second)
	}

	addr := address.MustParseAddr(receiver)

	transfer, err := w.BuildTransfer(addr, tlb.FromNanoTON(&amount), false, "arzsepaar")
	if err != nil {
		return nil, err
	}
	if balance.Nano().Add(balance.Nano(), activationAmount.Nano()).Cmp(&amount) >= 0 &&
		balance.Nano().Sub(balance.Nano(), activationAmount.Nano()).Cmp(&amount) <= 0 {
		transfer.InternalMessage.Amount = tlb.FromNanoTONU(0)
		transfer.Mode = 130
	}

	waitForMindCtx, cancel := context.WithTimeout(ctx, 10*time.Minute)
	defer cancel()

	tx, _, err := w.SendWaitTransaction(waitForMindCtx, transfer)
	if err != nil {
		return nil, err
	}

	txHash := hex.EncodeToString(tx.Hash)
	return &txHash, nil
}
func (b *Blockchain) SendJettonV5(ctx context.Context, sender string, pk string, receiver string, amount big.Int, contractAddress string) (*string, error) {
	if receiver == "" {
		return nil, fmt.Errorf("ethereum: Receiver address is required")
	}

	words := strings.Split(pk, " ")

	log.Println(sender)

	w, err := wallet.FromSeed(b.api, words, wallet.ConfigV5R1Final{
		NetworkGlobalID: b.globalId,
	})
	if err != nil {
		return nil, err
	}

	block, err := b.api.CurrentMasterchainInfo(ctx)
	if err != nil {
		return nil, err
	}

	res, err := b.api.WaitForBlock(block.SeqNo).GetAccount(ctx, block, w.WalletAddress())
	if err != nil {
		log.Fatalln("get account err:", err.Error())
		return nil, err
	}

	if !res.IsActive || res.Data == nil {
		activationAmount := tlb.MustFromTON("0.005")
		comment := "Wallet Activation"
		transfer, err := w.BuildTransfer(w.WalletAddress(), activationAmount, false, comment)
		if err != nil {
			return nil, err
		}

		waitForMindCtx, cancel := context.WithTimeout(ctx, 10*time.Minute)
		defer cancel()

		_, _, err = w.SendWaitTransaction(waitForMindCtx, transfer)
		if err != nil {
			return nil, err
		}
		time.Sleep(35 * time.Second)

	}

	token := jetton.NewJettonMasterClient(b.api, address.MustParseAddr(contractAddress))

	tokenWallet, err := token.GetJettonWallet(ctx, w.WalletAddress())
	if err != nil {
		return nil, err
	}

	tokenBalance, err := tokenWallet.GetBalance(ctx)
	if err != nil {
		return nil, err
	}
	log.Println(tokenBalance.String())

	comment, err := wallet.CreateCommentCell("ArzSepaar")
	if err != nil {
		return nil, err
	}

	to := address.MustParseAddr(receiver)
	transferPayload, err := jetton.BuildTransferPayload(to, to, tlb.FromNanoTON(&amount), tlb.ZeroCoins, comment, nil)
	if err != nil {
		return nil, err
	}

	msg := wallet.SimpleMessage(tokenWallet.Address(), tlb.FromNanoTONU(10000000), transferPayload)

	waitForMindCtx, cancel := context.WithTimeout(ctx, 10*time.Minute)
	defer cancel()

	tx, _, err := w.SendWaitTransaction(waitForMindCtx, msg)
	if err != nil {
		return nil, err
	}
	txHash := hex.EncodeToString(tx.Hash)
	return &txHash, nil
}

func (b *Blockchain) GetBlock(ctx context.Context, seqNo uint32) (*oapi.Block, error) {
	testnet := b.globalId == wallet.TestnetGlobalID

	block, err := b.api.LookupBlock(ctx, -1, -9223372036854775808, seqNo)
	if err != nil {
		return nil, err
	}

	shards, err := b.api.GetBlockShardsInfo(ctx, block)
	if err != nil {
		return nil, err
	}

	prevBlock, err := b.api.LookupBlock(ctx, -1, -9223372036854775808, seqNo-1)
	if err != nil {
		return nil, err
	}

	prevShards, err := b.api.GetBlockShardsInfo(ctx, prevBlock)
	if err != nil {
		return nil, err
	}

	var ignoredShards []*ton.BlockIDExt
	for _, prevShard := range prevShards {
		for _, shard := range shards {
			if prevShard.Shard == shard.Shard && shard.SeqNo-prevShard.SeqNo > 1 {
				for i := prevShard.SeqNo + 1; i < shard.SeqNo; i++ {
					ignoredShard, err := b.api.LookupBlock(ctx, shard.Workchain, shard.Shard, i)
					if err != nil {
						return nil, err
					}
					ignoredShards = append(ignoredShards, ignoredShard)
				}
			}
		}
	}
	shards = append(shards, ignoredShards...)

	refBlockForGetMethod, err := b.api.CurrentMasterchainInfo(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to get current masterchain info: %w", err)
	}

	var txInfos []oapi.Transaction

	for _, shard := range shards {
		var more = true
		var after *ton.TransactionID3
		var fetchedIDs []ton.TransactionShortInfo
		var loopErr error

		for more {
			fetchedIDs, more, loopErr = b.api.GetBlockTransactionsV2(ctx, shard, 100, after) // reduced batch size slightly for responsiveness

			if loopErr != nil {
				continue
			}

			if more {
				after = fetchedIDs[len(fetchedIDs)-1].ID3()
			}

			for _, id := range fetchedIDs {
				var txInfo oapi.Transaction
				txHash := hex.EncodeToString(id.Hash)

				accountAddr := address.NewAddress(0, byte(0), id.Account)

				fullTx, err := b.api.GetTransaction(ctx, shard, accountAddr, id.LT)
				if err != nil {
					continue
				}

				txInfo.Hash = &txHash
				txInfo.TxHash = txHash
				txInfo.Time = &fullTx.Now
				txInfo.Height = &seqNo
				txInfo.BlockTime = fullTx.Now

				if fullTx.IO.In.MsgType == tlb.MsgTypeExternalIn && fullTx.OutMsgCount > 0 {
					var transfer jetton.TransferPayload

					outs, err := fullTx.IO.Out.ToSlice()
					if err != nil {
						continue
					}

					if len(outs) == 0 {
						continue
					}

					for _, out := range outs {
						err = tlb.LoadFromCell(&transfer, out.Msg.Payload().BeginParse())
						if err == nil {
							txInfo.Receiver = ""
							txInfo.Sender = accountAddr.Testnet(testnet).Bounce(false).String()

							txInfo.Amount = openapi.BigInt{Int: *transfer.Amount.Nano()}
							queryId := strconv.FormatUint(transfer.QueryID, 10)
							txInfo.QueryId = &queryId

							txInfos = append(txInfos, txInfo)
						} else if out.MsgType == tlb.MsgTypeInternal {
							ti := out.AsInternal()
							if ti.Body.BitsSize() > 64 {
								continue
							}

							b.parseTonTx(ti, &txInfo)
							txInfo.Currency = ""
							txInfo.Receiver = ""

							txInfos = append(txInfos, txInfo)
						}
					}

					continue

				}

				dsc, ok := fullTx.Description.(tlb.TransactionDescriptionOrdinary)
				if ok && dsc.BouncePhase != nil {
					if _, ok = dsc.BouncePhase.Phase.(tlb.BouncePhaseOk); ok {
						continue
					}
				}

				if fullTx.IO.In == nil {
					continue
				}

				inMsg := fullTx.IO.In
				if inMsg.MsgType != tlb.MsgTypeInternal {
					continue
				}

				ti := fullTx.IO.In.AsInternal()

				var transfer jetton.TransferPayload
				err = tlb.LoadFromCell(&transfer, ti.Body.BeginParse())

				if err == nil {
					txInfo.Sender = inMsg.Msg.SenderAddr().Testnet(testnet).Bounce(false).String()
					txInfo.Receiver = transfer.Destination.Testnet(testnet).Bounce(false).String()
					txInfo.Amount = openapi.BigInt{Int: *transfer.Amount.Nano()}

					queryId := strconv.FormatUint(transfer.QueryID, 10)
					txInfo.QueryId = &queryId

					var masterAddrStr string

					res, err := b.api.RunGetMethod(ctx, refBlockForGetMethod, ti.DestAddr(), "get_wallet_data")
					if err != nil {
						continue
					}
					masterAddrCell, err := res.MustSlice(2).LoadAddr()
					if err != nil {
						continue
					}

					masterAddrStr = masterAddrCell.Testnet(testnet).Bounce(true).String()
					txInfo.Currency = masterAddrStr

					txInfos = append(txInfos, txInfo)

				} else if ti.Body.BitsSize() <= 64 {
					b.parseTonTx(ti, &txInfo)

					txInfos = append(txInfos, txInfo)
				}
			}
		}
	}

	var res oapi.Block
	res.Transactions = txInfos
	res.Height = seqNo
	res.Time = 0

	return &res, nil
}
func (b *Blockchain) parseTonTx(ti *tlb.InternalMessage, txInfo *oapi.Transaction) {
	testnet := b.globalId == wallet.TestnetGlobalID

	txInfo.Sender = ti.SrcAddr.Testnet(testnet).Bounce(false).String()
	txInfo.Receiver = ti.DestAddr().Testnet(testnet).Bounce(false).String()
	txInfo.Amount = openapi.BigInt{Int: *ti.Amount.Nano()}
	txInfo.Currency = "TON"

	queryId := strconv.FormatUint(uint64(ti.CreatedAt), 10)
	txInfo.QueryId = &queryId
}

func (b *Blockchain) GetLatestHeight(ctx context.Context) (*uint32, error) {
	block, err := b.api.GetMasterchainInfo(ctx)
	if err != nil {
		return nil, err
	}
	return &block.SeqNo, nil

}
func (b *Blockchain) GetBalance(ctx context.Context, addr string, contractAddress *string) (*big.Int, error) {
	block, err := b.api.CurrentMasterchainInfo(ctx)
	if err != nil {
		return nil, err
	}

	accountAddress := address.MustParseAddr(addr)
	var balance big.Int

	if contractAddress == nil {
		acc, err := b.api.GetAccount(ctx, block, accountAddress)
		if err != nil {
			return nil, err
		}

		if acc.State == nil {
			zero := big.NewInt(0)
			balance = *zero
		} else {
			balance = *acc.State.Balance.Nano()
		}
	} else {
		token := jetton.NewJettonMasterClient(b.api, address.MustParseAddr(*contractAddress))

		tokenWallet, err := token.GetJettonWallet(ctx, accountAddress)
		if err != nil {
			return nil, err
		}

		tokenBalance, err := tokenWallet.GetBalance(ctx)
		if err != nil {
			return nil, err
		}

		balance = *tokenBalance
	}

	return &balance, nil
}
