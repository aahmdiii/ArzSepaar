package main

import (
	"log"

	"github.com/xeptan/zion/backend/temporal/workflows/ethereum"
	"go.temporal.io/sdk/client"
	"go.temporal.io/sdk/worker"

	"github.com/xeptan/zion/backend/temporal/worker/config"
)

func main() {
	cfg := config.LoadConfig()

	c, err := client.Dial(client.Options{
		HostPort: cfg.TemporalAddress,
	})
	if err != nil {
		log.Fatalln("unable to create client", err)
	}

	w := worker.New(c, "process_payment", worker.Options{})

	awEth, err := ethereum.New(
		&ethereum.Options{
			BlockchainURL:        cfg.EthereumBlockchainURL,
			BankWalletAddress:    cfg.EthereumBankWalletAddress,
			BankWalletPrivateKey: cfg.EthereumBankWalletPrivateKey,
			HotWalletAddress:     cfg.EthereumHotWalletAddress,
			HotWalletPrivateKey:  cfg.EthereumHotWalletPrivateKey,
			DelegateAmount:       cfg.EthereumDelegateAmount,
			GatewayURL:           cfg.GatewayURL,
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
