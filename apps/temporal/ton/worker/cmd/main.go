package main

import (
	"log"

	"github.com/ilyagroup/arzsepaar/apps/temporal/ton/worker/config"
	"github.com/ilyagroup/arzsepaar/apps/temporal/ton/workflows"
	"go.temporal.io/sdk/client"
	"go.temporal.io/sdk/worker"
)

func main() {
	cfg := config.LoadConfig()

	c, err := client.Dial(client.Options{
		HostPort: cfg.TemporalAddress,
	})
	if err != nil {
		log.Fatalln("unable to create client", err)
	}

	w := worker.New(c, "process_ton", worker.Options{})

	awEth, err := workflows.New(
		&workflows.Options{
			BlockchainURL:        cfg.TONBlockchainURL,
			BankWalletAddress:    cfg.TONBankWalletAddress,
			BankWalletPrivateKey: cfg.TONBankWalletPrivateKey,
			HotWalletAddress:     cfg.TONHotWalletAddress,
			HotWalletPrivateKey:  cfg.TONHotWalletPrivateKey,
			DelegateAmount:       cfg.TONDelegateAmount,
			GatewayURL:           cfg.GatewayURL,
			RedisURL:             cfg.RedisURL,
		},
	)
	if err != nil {
		log.Fatalln("unable to create worker", err)
	}

	awEth.Register(w)

	err = w.Run(worker.InterruptCh())
	if err != nil {
		log.Println("unable to start worker", err)
	}

	c.Close()
}
