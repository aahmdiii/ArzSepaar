package main

import (
	"log"

	"github.com/xeptan/zion/apps/backend/ethereum/internal/blockchain"
	"github.com/xeptan/zion/apps/backend/ethereum/internal/config"
	repository2 "github.com/xeptan/zion/apps/backend/ethereum/internal/repository"
	"github.com/xeptan/zion/apps/backend/ethereum/internal/server"
	"github.com/xeptan/zion/apps/backend/ethereum/internal/temporal"
	"github.com/xeptan/zion/libs/encrtption"
)

func main() {
	cfg := config.LoadConfig()

	bc, err := blockchain.New(cfg.EthereumRPCURL, cfg.NativeCoin)
	if err != nil {
		log.Fatal(err)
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

	srv, err := server.New(*cfg, bc, tr, enc, wr, br, tml)
	if err != nil {
		log.Fatal(err)
	}

	srv.Start()
}
