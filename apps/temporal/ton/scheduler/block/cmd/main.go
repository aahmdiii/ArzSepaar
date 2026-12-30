package main

import (
	"context"
	"log"
	"strings"
	"time"

	"github.com/ilyagroup/arzsepaar/apps/temporal/ton/scheduler/block/config"
	"github.com/ilyagroup/arzsepaar/apps/temporal/ton/workflows"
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
		ID: "index_ton_block_workflow_schedule",
		Spec: temporalsdk.ScheduleSpec{
			Intervals: []temporalsdk.ScheduleIntervalSpec{
				{
					Every: time.Duration(cfg.ScheduleInterval) * time.Second,
				},
			},
		},
		Overlap: enums.SCHEDULE_OVERLAP_POLICY_ALLOW_ALL,
		Action: &temporalsdk.ScheduleWorkflowAction{
			ID:        "index_ton_block_workflow",
			TaskQueue: "process_ton",
			Workflow:  aw.IndexWalletTransactionsWorkflow,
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
			Overlap: enums.SCHEDULE_OVERLAP_POLICY_ALLOW_ALL,
		},
	)
	if err != nil {
		log.Fatalln("unable to trigger schedule", err)
	}

	client.Close()
}
