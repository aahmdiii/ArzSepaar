package main

import (
	encryption "github.com/xeptan/zion/backend/srvs/ton_api/internal/encrtption"
	"log"

	"github.com/xeptan/zion/backend/srvs/ton_api/config"
	"github.com/xeptan/zion/backend/srvs/ton_api/internal/blockchain"
	"github.com/xeptan/zion/backend/srvs/ton_api/internal/server"
)

func main() {
	cfg := config.LoadConfig()

	bc, err := blockchain.New()
	if err != nil {
		log.Fatal(err)
	}

	enc := encryption.New(cfg.EncryptionSecret)

	srv, err := server.New(cfg.ListenAddress, bc, enc)
	if err != nil {
		log.Fatal(err)
	}

	srv.Run()
}
