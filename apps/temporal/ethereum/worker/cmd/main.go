package main

import (
	"log"

	"github.com/xeptan/zion/apps/temporal/ethereum/worker/config"
	"github.com/xeptan/zion/apps/temporal/ethereum/workflows"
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

	w := worker.New(c, cfg.NativeCoin+"_queue", worker.Options{})

	awEth, err := workflows.New(
		&workflows.Options{
			BlockchainURL:        cfg.EthereumBlockchainURL,
			BankWalletAddress:    cfg.EthereumBankWalletAddress,
			BankWalletPrivateKey: cfg.EthereumBankWalletPrivateKey,
			HotWalletAddress:     cfg.EthereumHotWalletAddress,
			HotWalletPrivateKey:  cfg.EthereumHotWalletPrivateKey,
			DelegateAmount:       cfg.EthereumDelegateAmount,
			GatewayURL:           cfg.GatewayURL,
			NativeCoin:           cfg.NativeCoin,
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
