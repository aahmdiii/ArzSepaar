package gateway

import "github.com/ilyagroup/arzsepaar/libs/openapi"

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
type Transaction struct {
	Amount    openapi.BigInt `json:"amount"`
	BlockTime uint32         `json:"block_time"`
	Currency  string         `json:"currency"`
	Fee       *uint64        `json:"fee,omitempty"`
	Hash      *string        `json:"hash,omitempty"`
	Height    *uint32        `json:"height,omitempty"`
	Receiver  string         `json:"receiver"`
	Sender    string         `json:"sender"`
	Synced    *bool          `json:"synced,omitempty"`
	Time      *uint32        `json:"time,omitempty"`
	TxHash    string         `json:"tx_hash"`
}
type Payment struct {
	Currency        string         `json:"currency"`
	Fee             openapi.BigInt `json:"fee"`
	CommissionRate  float32        `json:"commission_rate"`
	Id              string         `json:"id"`
	ReceiverAddress string         `json:"receiver_address"`
}
type Withdrawal struct {
	Amount   openapi.BigInt `json:"amount"`
	Currency string         `json:"currency"`
	Id       string         `json:"id"`
	Receiver string         `json:"receiver"`
}
