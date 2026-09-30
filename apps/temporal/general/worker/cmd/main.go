package main

import (
	"log"

	"github.com/ilyagroup/arzsepaar/apps/temporal/general/worker/config"
	"github.com/ilyagroup/arzsepaar/apps/temporal/general/workflows"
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

	w := worker.New(c, "gateway_queue", worker.Options{})

	awEth, err := workflows.New(
		&workflows.Options{
			GatewayURL: cfg.GatewayURL,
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
