package temporal

import (
	"context"
	"fmt"

	"github.com/jinzhu/copier"
	oapi "github.com/ilyagroup/arzsepaar/apps/backend/evm/internal/gen/evmoapi"
	"github.com/ilyagroup/arzsepaar/apps/temporal/evm/workflows"
	"go.temporal.io/api/enums/v1"
	"go.temporal.io/sdk/client"

	ethclient "github.com/ilyagroup/arzsepaar/backend/libs/pkg/gen/evm-api"
)

type Temporal struct {
	cln        client.Client
	aw         workflows.Workflow
	nativeCoin string
}

func New(address string, nativeCoin string) (*Temporal, error) {
	c, err := client.Dial(client.Options{
		HostPort: address,
	})
	if err != nil {
		return nil, fmt.Errorf("temporal: %w", err)
	}

	temporal := Temporal{
		cln:        c,
		aw:         workflows.Workflow{},
		nativeCoin: nativeCoin,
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
	var wdr ethclient.Withdrawal

	err := copier.Copy(&wdr, &withdrawal)
	if err != nil {
		return fmt.Errorf("temporal: %w", err)
	}

	postFix := withdrawal.Receiver + "-" + "Withdrawal-" + withdrawal.Id

	workflowOptions := client.StartWorkflowOptions{
		ID:                       t.nativeCoin + "-" + postFix,
		TaskQueue:                t.nativeCoin + "_queue",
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
	var pmt ethclient.Payment

	err := copier.Copy(&pmt, &payment)
	if err != nil {
		return fmt.Errorf("temporal: %w", err)
	}

	postFix := payment.ReceiverAddress + "-" + "Troubleshoot"
	err = t.executeWorkflow(ctx, t.aw.PaymentTroubleshootWorkflow, &pmt, postFix)
	if err != nil {
		return fmt.Errorf("temporal: %w", err)
	}
	return nil
}

func (t *Temporal) IndexBlock(
	ctx context.Context,
	indexBlock *oapi.IndexBlock,
) error {
	postFix := fmt.Sprintf("%d-%d", indexBlock.Start, indexBlock.End)
	workflowOptions := client.StartWorkflowOptions{
		ID:                       t.nativeCoin + "-index-blcok-" + postFix,
		TaskQueue:                t.nativeCoin + "_queue",
		WorkflowIDConflictPolicy: enums.WORKFLOW_ID_CONFLICT_POLICY_USE_EXISTING,
	}
	_, err := t.cln.ExecuteWorkflow(ctx, workflowOptions, t.aw.IndexBlockWorkflow, indexBlock.Start, indexBlock.End)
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
	workflowOptions := client.StartWorkflowOptions{
		ID:                       t.nativeCoin + "-" + idPostfix,
		TaskQueue:                t.nativeCoin + "_queue",
		WorkflowIDConflictPolicy: enums.WORKFLOW_ID_CONFLICT_POLICY_USE_EXISTING,
	}
	_, err := t.cln.ExecuteWorkflow(ctx, workflowOptions, workflowFunc, input)
	if err != nil {
		return fmt.Errorf("temporal: %w", err)
	}

	return nil
}
