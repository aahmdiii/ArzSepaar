package workflows

import (
	client "github.com/ilyagroup/arzsepaar/backend/libs/pkg/gen/ton-api"
	"github.com/ilyagroup/arzsepaar/libs/openapi"
	gatewayclient "github.com/ilyagroup/arzsepaar/libs/sdk/client/gateway"
	blockchainclient "github.com/ilyagroup/arzsepaar/libs/sdk/client/ton"
)

type Workflow struct {
	blockchainClient     *blockchainclient.Client
	gateway              *gatewayclient.Client
	lastHeight           uint64
	bankWalletAddress    string
	bankWalletPrivateKey string
	delegateAmount       uint64
	hotWalletAddress     string
	hotWalletPrivateKey  string
	gatewayURL           string
}

type GatewayTx struct {
	TransactionHash string         `json:"transaction_hash"`
	Sender          string         `json:"sender"`
	Receiver        string         `json:"receiver"`
	Amount          openapi.BigInt `json:"amount"`
	Currency        *string        `json:"currency"`
	CurrencySymbol  string         `json:"currency_symbol"`
	NetworkName     string         `json:"network_name"`
	BlockDate       string         `json:"block_date"`
	Type            string         `json:"type"`
	Height          uint32         `json:"height"`
	Fee             uint64         `json:"fee"`
	Payment         *string        `json:"payment"`
	Withdrawal      *string        `json:"withdrawal"`
}

type InternalTransaction struct {
	TxHash  string
	Payment *client.Payment
}

type Options struct {
	BlockchainURL        string
	BankWalletAddress    string
	BankWalletPrivateKey string
	DelegateAmount       uint64
	HotWalletAddress     string
	HotWalletPrivateKey  string
	GatewayURL           string
	RedisURL             string
}

type GatewayUpdateWithdrawalTxHash struct {
	TransactionHash string `json:"transaction_hash"`
}
