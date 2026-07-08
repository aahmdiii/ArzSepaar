package gateway

import (
	"context"
	"fmt"
	"time"

	"github.com/xeptan/zion/backend/libs/httpclient"
)

type Client struct {
	cln        httpclient.HTTPClient
	gatewayUrl string
	nativeCoin string
}

func New(gatewayUrl string, nativeCoin string) *Client {
	cln := httpclient.New()

	return &Client{
		cln:        *cln,
		gatewayUrl: gatewayUrl,
		nativeCoin: nativeCoin,
	}
}

func (c *Client) SavePaymentTransaction(
	ctx context.Context,
	transaction *Transaction,
	payment *Payment,
	symbol string,
	bankAddress string,
) error {
	url := fmt.Sprintf("%s/transactions/", c.gatewayUrl)

	const dateTimeFormat = "2006-01-02 15:04:05.000000"
	blockTIme := time.Unix(int64(transaction.BlockTime), 0)

	var txType string

	if transaction.Receiver == payment.ReceiverAddress && payment.Currency == symbol {
		txType = "DEPOSIT"
	} else if transaction.Sender == bankAddress && transaction.Receiver == payment.ReceiverAddress && symbol == c.nativeCoin {
		txType = "DELEGATE"
	} else if transaction.Sender == payment.ReceiverAddress && payment.Currency == symbol {
		txType = "COLLECT"
	} else if transaction.Sender == payment.ReceiverAddress && symbol == c.nativeCoin {
		txType = "RECLAIM"
	}

	if txType == "" {
		return fmt.Errorf("transaction type: %v", transaction)
	}

	gatewayTx := GatewayTx{
		Payment:         &payment.Id,
		Amount:          transaction.Amount,
		Sender:          transaction.Sender,
		Receiver:        transaction.Receiver,
		BlockDate:       blockTIme.Format(dateTimeFormat),
		TransactionHash: transaction.TxHash,
		Height:          *transaction.Height,
		CurrencySymbol:  symbol,
		NetworkName:     c.nativeCoin,
		Type:            txType,
		Fee:             *transaction.Fee,
	}

	var response interface{}

	err := c.cln.SendRestRequest(ctx, url, "POST", &gatewayTx, &response)
	if err != nil {
		fmt.Println(err)
		//return fmt.Errorf("save tx to gateway: %w", err)
	}
	fmt.Println(response)

	return nil
}

func (c *Client) SaveWithdrawalTransaction(
	ctx context.Context,
	transaction *Transaction,
	withdrawal *Withdrawal,
	symbol string,
) error {
	url := fmt.Sprintf("%s/transactions/", c.gatewayUrl)

	const dateTimeFormat = "2006-01-02 15:04:05.000000"
	blockTIme := time.Unix(int64(transaction.BlockTime), 0)

	txType := "WITHDRAW"

	gatewayTx := GatewayTx{
		Withdrawal:      &withdrawal.Id,
		Amount:          transaction.Amount,
		Sender:          transaction.Sender,
		Receiver:        transaction.Receiver,
		BlockDate:       blockTIme.Format(dateTimeFormat),
		TransactionHash: transaction.TxHash,
		Height:          *transaction.Height,
		CurrencySymbol:  symbol,
		NetworkName:     c.nativeCoin,
		Type:            txType,
		Fee:             *transaction.Fee,
	}

	var response interface{}

	err := c.cln.SendRestRequest(ctx, url, "POST", &gatewayTx, &response)
	if err != nil {
		fmt.Println(err)
		//return fmt.Errorf("save tx to gateway: %w", err)
	}

	fmt.Println(response)

	return nil
}

func (c *Client) UpdateExpiredPayments(ctx context.Context) error {
	url := fmt.Sprintf("%s/payments/update-expired-date/", c.gatewayUrl)
	var response interface{}

	err := c.cln.SendRestRequest(ctx, url, "POST", nil, &response)
	if err != nil {
		return err
	}

	return nil
}

func (c *Client) UpdateFees(ctx context.Context) error {
	url := fmt.Sprintf("%s/currencies/update-fees/", c.gatewayUrl)
	var response interface{}

	err := c.cln.SendRestRequest(ctx, url, "POST", nil, &response)
	if err != nil {
		return err
	}

	return nil
}

func (c *Client) UpdatePrices(ctx context.Context) error {
	url := fmt.Sprintf("%s/coins/update-prices/", c.gatewayUrl)
	var response interface{}

	err := c.cln.SendRestRequest(ctx, url, "POST", nil, &response)
	if err != nil {
		return err
	}

	return nil
}

func (c *Client) SendSubscriptionCustomerEmails(ctx context.Context) error {
	url := fmt.Sprintf("%s/subscription-customers/send-email/", c.gatewayUrl)
	var response interface{}

	err := c.cln.SendRestRequest(ctx, url, "POST", nil, &response)
	if err != nil {
		return err
	}

	return nil
}

func (c *Client) UpdateFiatAvailability(ctx context.Context) error {
	url := fmt.Sprintf("%s/currencies/update-fiat-availability/", c.gatewayUrl)
	var response interface{}

	err := c.cln.SendRestRequest(ctx, url, "POST", nil, &response)
	if err != nil {
		return err
	}

	return nil
}
