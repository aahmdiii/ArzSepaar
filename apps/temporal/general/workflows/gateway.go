//nolint:goconst
package workflows

import (
	"time"

	gatewayclient "github.com/ilyagroup/arzsepaar/libs/sdk/client/gateway"
	"go.temporal.io/sdk/temporal"
	"go.temporal.io/sdk/worker"
	"go.temporal.io/sdk/workflow"
)

func New(opts *Options) (*Workflow, error) {
	gateway, err := gatewayclient.New(opts.GatewayURL, "", nil)
	if err != nil {
		return nil, err
	}

	svc := &Workflow{
		gateway: gateway,
	}

	return svc, nil
}

func (w *Workflow) Register(worker worker.Worker) {
	worker.RegisterActivity(
		w.gateway.UpdatePrices,
	)
	worker.RegisterActivity(
		w.gateway.UpdateFees,
	)
	worker.RegisterActivity(
		w.gateway.UpdateExpiredPayments,
	)
	worker.RegisterActivity(
		w.gateway.UpdateFiatAvailability,
	)
	worker.RegisterActivity(
		w.gateway.SendSubscriptionCustomerEmails,
	)

	worker.RegisterWorkflow(
		w.GatewayScheduleTasks,
	)
}

func (w *Workflow) GatewayScheduleTasks(ctx workflow.Context) error {
	logger := workflow.GetLogger(ctx)

	activityOptions := workflow.ActivityOptions{
		StartToCloseTimeout: 10 * time.Minute,
		RetryPolicy: &temporal.RetryPolicy{
			MaximumAttempts: 6,
		},
	}

	ctx = workflow.WithActivityOptions(ctx, activityOptions)

	err := workflow.ExecuteActivity(ctx, w.gateway.UpdateFees).Get(ctx, nil)
	if err != nil {
		logger.Error("Failed to update fees", "error", err)
	}

	err = workflow.ExecuteActivity(ctx, w.gateway.UpdatePrices).Get(ctx, nil)
	if err != nil {
		logger.Error("Failed to update prices", "error", err)
	}

	err = workflow.ExecuteActivity(ctx, w.gateway.UpdateExpiredPayments).Get(ctx, nil)
	if err != nil {
		logger.Error("Failed to update expired payments", "error", err)
	}

	err = workflow.ExecuteActivity(ctx, w.gateway.UpdateFiatAvailability).Get(ctx, nil)
	if err != nil {
		logger.Error("Failed to update fiat availability", "error", err)
	}

	err = workflow.ExecuteActivity(ctx, w.gateway.SendSubscriptionCustomerEmails).Get(ctx, nil)
	if err != nil {
		logger.Error("Failed to send subscription customer emails", "error", err)
	}

	return nil
}
