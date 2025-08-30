package blockchain

import (
	"context"
	"encoding/hex"
	"github.com/xssnick/tonutils-go/address"
	"github.com/xssnick/tonutils-go/liteclient"
	"github.com/xssnick/tonutils-go/tlb"
	"github.com/xssnick/tonutils-go/ton"
	"github.com/xssnick/tonutils-go/ton/jetton"
	"github.com/xssnick/tonutils-go/ton/wallet"
	"log"
	"strings"
	"time"
)

type Blockchain struct {
	api    ton.APIClientWrapped
	client *liteclient.ConnectionPool
}
type Wallet struct {
	Address string
	PK      string
}

func New() (*Blockchain, error) {
	client := liteclient.NewConnectionPool()

	cfg, err := liteclient.GetConfigFromUrl(context.Background(), "https://ton-blockchain.github.io/global.config.json")
	if err != nil {
		return nil, err
	}

	err = client.AddConnectionsFromConfig(context.Background(), cfg)
	if err != nil {
		return nil, err
	}

	api := ton.NewAPIClient(client, ton.ProofCheckPolicyFast).WithRetry()
	api.SetTrustedBlockFromConfig(cfg)

	blockchain := Blockchain{
		api:    api,
		client: client,
	}
	return &blockchain, nil
}
func (b *Blockchain) CreateWallet() (*Wallet, error) {
	words := wallet.NewSeed()

	w, err := wallet.FromSeed(b.api, words, wallet.ConfigV5R1Final{
		NetworkGlobalID: wallet.MainnetGlobalID,
	})
	if err != nil {
		return nil, err
	}

	pk := strings.Join(words, " ")

	wal := Wallet{
		Address: w.WalletAddress().String(),
		PK:      pk,
	}
	return &wal, nil
}
func (b *Blockchain) SendTonV5(ctx context.Context, sender string, pk string, receiver string, amount uint64) (*string, error) {
	words := strings.Split(pk, " ")

	log.Println(sender)
	w, err := wallet.FromSeed(b.api, words, wallet.ConfigV5R1Final{
		NetworkGlobalID: wallet.MainnetGlobalID,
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
		_, _, err = w.SendWaitTransaction(ctx, transfer)
		if err != nil {
			return nil, err
		}
		time.Sleep(16 * time.Second)
	}

	addr := address.MustParseAddr(receiver)

	transfer, err := w.BuildTransfer(addr, tlb.FromNanoTONU(amount), false, "zion")
	if err != nil {
		return nil, err
	}
	if balance.Nano().Uint64()+activationAmount.Nano().Uint64() >= amount &&
		balance.Nano().Uint64()-activationAmount.Nano().Uint64() <= amount {
		transfer.InternalMessage.Amount = tlb.FromNanoTONU(0)
		transfer.Mode = 130
	}

	tx, _, err := w.SendWaitTransaction(ctx, transfer)
	if err != nil {
		return nil, err
	}

	txHash := hex.EncodeToString(tx.Hash)
	return &txHash, nil
}
func (b *Blockchain) SendJettonV5(ctx context.Context, sender string, pk string, receiver string, amount uint64) (*string, error) {
	words := strings.Split(pk, " ")

	log.Println(sender)

	w, err := wallet.FromSeed(b.api, words, wallet.ConfigV5R1Final{
		NetworkGlobalID: wallet.MainnetGlobalID,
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
		_, _, err = w.SendWaitTransaction(ctx, transfer)
		if err != nil {
			return nil, err
		}
		time.Sleep(16 * time.Second)

	}

	token := jetton.NewJettonMasterClient(b.api, address.MustParseAddr("EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs"))

	tokenWallet, err := token.GetJettonWallet(ctx, w.WalletAddress())
	if err != nil {
		return nil, err
	}

	tokenBalance, err := tokenWallet.GetBalance(ctx)
	if err != nil {
		return nil, err
	}
	log.Println(tokenBalance.String())

	comment, err := wallet.CreateCommentCell("Zion")
	if err != nil {
		return nil, err
	}

	to := address.MustParseAddr(receiver)
	transferPayload, err := jetton.BuildTransferPayload(to, to, tlb.FromNanoTONU(amount), tlb.ZeroCoins, comment, nil)
	if err != nil {
		return nil, err
	}

	msg := wallet.SimpleMessage(tokenWallet.Address(), tlb.FromNanoTONU(10000000), transferPayload)

	tx, _, err := w.SendWaitTransaction(ctx, msg)
	if err != nil {
		return nil, err
	}
	txHash := hex.EncodeToString(tx.Hash)
	return &txHash, nil
}
