package gateway

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/redis/go-redis/v9"
	"github.com/ilyagroup/arzsepaar/backend/libs/httpclient"
	"go.temporal.io/sdk/activity"
)

type Client struct {
	cln        httpclient.HTTPClient
	gatewayUrl string
	nativeCoin string
	redisDB    *redis.Client
}

func New(gatewayUrl string, nativeCoin string, redisURL *string) (*Client, error) {
	cln := httpclient.New()

	var redisDB *redis.Client
	if redisURL != nil {
		redisOpts, err := redis.ParseURL(*redisURL)
		if err != nil {
			return nil, err
		}

		redisDB = redis.NewClient(redisOpts)
	}

	return &Client{
		cln:        *cln,
		gatewayUrl: gatewayUrl,
		nativeCoin: nativeCoin,
		redisDB:    redisDB,
	}, nil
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
		return nil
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
func (c *Client) GetPendingPayments(ctx context.Context) ([]Payment, error) {
	logger := activity.GetLogger(ctx)
	logger.Info("Starting to fetch all payment data from Redis")

	var payments []Payment
	var cursor uint64

	for {
		var keys []string
		var err error

		matchKey := fmt.Sprintf("payment-%s:*", c.nativeCoin)

		keys, cursor, err = c.redisDB.Scan(ctx, cursor, matchKey, 100).Result()
		if err != nil {
			return nil, fmt.Errorf("failed to scan redis keys: %w", err)
		}

		if len(keys) > 0 {
			values, err := c.redisDB.MGet(ctx, keys...).Result()
			if err != nil {
				return nil, fmt.Errorf("failed to mget keys from redis: %w", err)
			}

			for _, val := range values {
				if val == nil {
					continue
				}

				strVal, ok := val.(string)
				if !ok {
					continue
				}

				var payment Payment
				if err := json.Unmarshal([]byte(strVal), &payment); err != nil {
					logger.Error("Failed to unmarshal payment JSON", "error", err, "value", strVal)
					continue
				}

				payments = append(payments, payment)
			}
		}

		if cursor == 0 {
			break
		}
	}

	logger.Info(fmt.Sprintf("Successfully retrieved %d payment records", len(payments)))
	return payments, nil
}
