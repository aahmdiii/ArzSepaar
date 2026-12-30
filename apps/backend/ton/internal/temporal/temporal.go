package temporal

import (
	"context"
	"fmt"

	"github.com/jinzhu/copier"
	"github.com/pborman/uuid"
	oapi "github.com/ilyagroup/arzsepaar/apps/backend/ton/internal/gen/tonoapi"
	"github.com/ilyagroup/arzsepaar/apps/temporal/ton/workflows"
	tonclient "github.com/ilyagroup/arzsepaar/backend/libs/pkg/gen/ton-api"
	"go.temporal.io/api/enums/v1"
	"go.temporal.io/sdk/client"
)

type Temporal struct {
	cln client.Client
	aw  workflows.Workflow
}

func New(address string) (*Temporal, error) {
	c, err := client.Dial(client.Options{
		HostPort: address,
	})
	if err != nil {
		return nil, fmt.Errorf("temporal: %w", err)
	}

	temporal := Temporal{
		cln: c,
		aw:  workflows.Workflow{},
	}

	return &temporal, nil
}

func (t *Temporal) HandlePayment(
	ctx context.Context,
	payment oapi.Payment,
) error {
	return nil
}

func (t *Temporal) HandleWithdrawWorkflow(
	ctx context.Context,
	withdrawal oapi.Withdrawal,
) error {
	var wdr tonclient.Withdrawal

	err := copier.Copy(&wdr, &withdrawal)
	if err != nil {
		return fmt.Errorf("temporal: %w", err)
	}

	postFix := withdrawal.Receiver + "-" + "Withdrawal-" + withdrawal.Id

	workflowOptions := client.StartWorkflowOptions{
		ID:                       "ton-" + postFix,
		TaskQueue:                "process_ton",
		WorkflowIDConflictPolicy: enums.WORKFLOW_ID_CONFLICT_POLICY_USE_EXISTING,
		WorkflowIDReusePolicy:    enums.WORKFLOW_ID_REUSE_POLICY_ALLOW_DUPLICATE_FAILED_ONLY,
	}

	_, err = t.cln.ExecuteWorkflow(ctx, workflowOptions, t.aw.HandleWithdrawal, &wdr)
	if err != nil {
		return fmt.Errorf("temporal: %w", err)
	}

	return nil
}

func (t *Temporal) TroubleshootPayment(
	ctx context.Context,
	payment *oapi.Payment,
) error {
	var pmt tonclient.Payment

	err := copier.Copy(&pmt, &payment)
	if err != nil {
		return fmt.Errorf("temporal: %w", err)
	}

	err = t.executeWorkflow(ctx, t.aw.PaymentTroubleshootWorkflow, &pmt, payment.ReceiverAddress)
	if err != nil {
		return fmt.Errorf("temporal: %w", err)
	}
	return nil
}
func (t *Temporal) executeWorkflow(
	ctx context.Context,
	workflowFunc interface{},
	input interface{},
	idPostfix string,
) error {
	id := uuid.New()
	workflowOptions := client.StartWorkflowOptions{
		ID:        "ton-" + id + "-" + idPostfix,
		TaskQueue: "process_ton",
	}
	_, err := t.cln.ExecuteWorkflow(ctx, workflowOptions, workflowFunc, input)
	if err != nil {
		return fmt.Errorf("temporal: %w", err)
	}

	return nil
}
