package temporal

import (
	"context"
	"fmt"

	"github.com/jinzhu/copier"
	"github.com/pborman/uuid"
	oapi "github.com/xeptan/zion/apps/backend/ethereum/internal/gen/ethoapi"
	"go.temporal.io/sdk/client"

	ethclient "github.com/xeptan/zion/backend/libs/pkg/gen/eth-api"
	"github.com/xeptan/zion/backend/temporal/workflows/ethereum"
)

type Temporal struct {
	cln client.Client
	aw  ethereum.Workflow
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
		aw:  ethereum.Workflow{},
	}

	return &temporal, nil
}

func (t *Temporal) HandlePayment(
	ctx context.Context,
	payment oapi.Payment,
) error {
	var pmt ethclient.Payment

	err := copier.Copy(&pmt, &payment)
	if err != nil {
		return fmt.Errorf("temporal: %w", err)
	}

	err = t.executeWorkflow(ctx, t.aw.HandlePayment, &pmt, payment.ReceiverAddress)
	if err != nil {
		return fmt.Errorf("temporal: %w", err)
	}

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

	err = t.executeWorkflow(ctx, t.aw.HandleWithdrawal, &wdr, withdrawal.Receiver)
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
		ID:        "eth" + id + "-" + idPostfix,
		TaskQueue: "process_payment",
	}
	_, err := t.cln.ExecuteWorkflow(ctx, workflowOptions, workflowFunc, input)
	if err != nil {
		return fmt.Errorf("temporal: %w", err)
	}

	return nil
}
