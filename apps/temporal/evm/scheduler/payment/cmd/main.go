package main

import (
	"context"
	"log"
	"strings"
	"time"

	"github.com/ilyagroup/arzsepaar/apps/temporal/evm/scheduler/block/config"
	"github.com/ilyagroup/arzsepaar/apps/temporal/evm/workflows"
	"go.temporal.io/api/enums/v1"
	temporalsdk "go.temporal.io/sdk/client"
)

func main() {
	cfg := config.LoadConfig()
	ctx := context.Background()

	client, err := temporalsdk.Dial(
		temporalsdk.Options{
			HostPort: cfg.TemporalAddress,
		},
	)
	if err != nil {
		log.Fatalln("unable to create client", err)
	}

	aw := workflows.Workflow{}

	opts := temporalsdk.ScheduleOptions{
		ID: "index_" + cfg.NativeCoin + "_handle_payments_schedule",
		Spec: temporalsdk.ScheduleSpec{
			Intervals: []temporalsdk.ScheduleIntervalSpec{
				{
					Every: time.Duration(cfg.ScheduleInterval) * time.Second,
				},
			},
		},
		Overlap: enums.SCHEDULE_OVERLAP_POLICY_SKIP,
		Action: &temporalsdk.ScheduleWorkflowAction{
			ID:        "handle_" + cfg.NativeCoin + "_payments_workflow",
			TaskQueue: cfg.NativeCoin + "_queue",
			Workflow:  aw.HandleBatchPayment,
		},
	}

	scheduleHandle, err := client.ScheduleClient().Create(ctx, opts)
	if err != nil {
		if strings.Contains(err.Error(), "already") {
			log.Printf("Warn: %s", string(err.Error()))
			return
		}
		log.Fatalln("unable to create schedule", err)
	}

	err = scheduleHandle.Trigger(
		ctx,
		temporalsdk.ScheduleTriggerOptions{
			Overlap: enums.SCHEDULE_OVERLAP_POLICY_SKIP,
		},
	)
	if err != nil {
		log.Fatalln("unable to trigger schedule", err)
	}

	client.Close()
}
