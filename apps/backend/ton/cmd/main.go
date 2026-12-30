package main

import (
	"log"

	"github.com/ilyagroup/arzsepaar/apps/backend/ton/internal/blockchain"
	"github.com/ilyagroup/arzsepaar/apps/backend/ton/internal/config"
	repository2 "github.com/ilyagroup/arzsepaar/apps/backend/ton/internal/repository"
	"github.com/ilyagroup/arzsepaar/apps/backend/ton/internal/server"
	"github.com/ilyagroup/arzsepaar/apps/backend/ton/internal/temporal"
	"github.com/ilyagroup/arzsepaar/libs/encrtption"
)

func main() {
	cfg := config.LoadConfig()

	bc, err := blockchain.New(cfg.TONConfigURL)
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

	tml, err := temporal.New(cfg.TemporalAddress)
	if err != nil {
		log.Fatal(err)
	}

	srv, err := server.New(*cfg, bc, tr, enc, wr, br, tml)
	if err != nil {
		log.Fatal(err)
	}

	srv.Start()
}
