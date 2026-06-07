package main

import (
	"fmt"
	"log"

	"github.com/xeptan/zion/apps/backend/evm/internal/blockchain"
	"github.com/xeptan/zion/apps/backend/evm/internal/blockchain/ethereum"
	"github.com/xeptan/zion/apps/backend/evm/internal/blockchain/tron"
	"github.com/xeptan/zion/apps/backend/evm/internal/config"
	repository2 "github.com/xeptan/zion/apps/backend/evm/internal/repository"
	"github.com/xeptan/zion/apps/backend/evm/internal/server"
	"github.com/xeptan/zion/apps/backend/evm/internal/temporal"
	"github.com/xeptan/zion/libs/encrtption"
)

func main() {
	cfg := config.LoadConfig()

	var bk blockchain.Backend
	var err error

	if cfg.NativeCoin == "ETH" || cfg.NativeCoin == "BNB" {
		bk, err = ethereum.New(cfg.RPCURL, cfg.NativeCoin, cfg.FeeWalletAddress)
		if err != nil {
			log.Fatal(err)
		}
	} else if cfg.NativeCoin == "TRX" {
		bk, err = tron.New(cfg.RPCURL, cfg.ApiKey)
		if err != nil {
			log.Fatal(err)
		}
	} else {
		log.Fatal(fmt.Errorf("unsupported native coin %s", cfg.NativeCoin))
	}

	enc := encryption.New(cfg.EncryptionSecret)

	tr, err := repository2.NewTransactionRepository(cfg)
	if err != nil {
		log.Fatal(err)
	}

	wr, err := repository2.NewWalletRepository(cfg)
	if err != nil {
		log.Fatal(err)
	}

	br, err := repository2.NewBlockRepository(cfg)
	if err != nil {
		log.Fatal(err)
	}

	tml, err := temporal.New(cfg.TemporalAddress, cfg.NativeCoin)
	if err != nil {
		log.Fatal(err)
	}

	srv, err := server.New(*cfg, bk, tr, enc, wr, br, tml)
	if err != nil {
		log.Fatal(err)
	}

	srv.Start()
}
