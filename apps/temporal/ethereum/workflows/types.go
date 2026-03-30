package workflows

import (
	client "github.com/xeptan/zion/backend/libs/pkg/gen/eth-api"
	"github.com/xeptan/zion/libs/openapi"
	blockchainclient "github.com/xeptan/zion/libs/sdk/client/ethereum"
)

type Workflow struct {
	blockchainClient     *blockchainclient.Client
	lastHeight           uint64
	bankWalletAddress    string
	bankWalletPrivateKey string
	delegateAmount       uint64
	hotWalletAddress     string
	hotWalletPrivateKey  string
	gatewayURL           string
	nativeCoin           string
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
	NativeCoin           string
}

type GatewayUpdateWithdrawalTxHash struct {
	TransactionHash string `json:"transaction_hash"`
}
