package main

import (
	"fmt"
	"log"

	"github.com/ilyagroup/arzsepaar/apps/temporal/evm/worker/config"
	"github.com/ilyagroup/arzsepaar/apps/temporal/evm/workflows"
	"go.temporal.io/sdk/client"
	"go.temporal.io/sdk/worker"
)

var BuildVersion = "development2"

func main() {
	fmt.Println(BuildVersion)

	cfg := config.LoadConfig()

	c, err := client.Dial(client.Options{
		HostPort: cfg.TemporalAddress,
	})
	if err != nil {
		log.Fatalln("unable to create client", err)
	}

	w := worker.New(c, cfg.NativeCoin+"_queue", worker.Options{
		MaxConcurrentWorkflowTaskPollers: 10,
		//DeploymentOptions: worker.DeploymentOptions{
		//	Version: worker.WorkerDeploymentVersion{
		//		BuildID:        BuildVersion,
		//		DeploymentName: "deployment",
		//	},
		//	UseVersioning:             true,
		//	DefaultVersioningBehavior: workflow.VersioningBehaviorPinned,
		//},
	})

	awEth, err := workflows.New(
		&workflows.Options{
			BlockchainURL:        cfg.BlockchainURL,
			BankWalletAddress:    cfg.BankWalletAddress,
			BankWalletPrivateKey: cfg.BankWalletPrivateKey,
			HotWalletAddress:     cfg.HotWalletAddress,
			HotWalletPrivateKey:  cfg.HotWalletPrivateKey,
			DelegateAmount:       cfg.DelegateAmount,
			GatewayURL:           cfg.GatewayURL,
			NativeCoin:           cfg.NativeCoin,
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
