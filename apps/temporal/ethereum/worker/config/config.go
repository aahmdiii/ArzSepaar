package config

import (
	"log"

	"github.com/joho/godotenv"
	"github.com/kelseyhightower/envconfig"
)

type Config struct {
	EthereumBlockchainURL        string `envconfig:"ETHEREUM_BLOCKCHAIN_URL"     required:"true"`
	EthereumBankWalletAddress    string `envconfig:"ETHEREUM_BANK_WALLET_ADDRESS"     required:"true"`
	EthereumBankWalletPrivateKey string `envconfig:"ETHEREUM_BANK_WALLET_PRIVATE_KEY"     required:"true"`
	EthereumDelegateAmount       uint64 `envconfig:"ETHEREUM_DELEGATE_AMOUNT"     required:"true"`
	EthereumHotWalletAddress     string `envconfig:"ETHEREUM_HOT_WALLET_ADDRESS"     required:"true"`
	EthereumHotWalletPrivateKey  string `envconfig:"ETHEREUM_HOT_WALLET_PRIVATE_KEY"     required:"true"`
	TemporalAddress              string `envconfig:"TEMPORAL_ADDRESS"        required:"true"`
	GatewayURL                   string `envconfig:"GATEWAY_URL"       required:"true"`
	NativeCoin                   string `default:"ETH"              envconfig:"NATIVE_COIN"`
}

func LoadConfig() *Config {
	_ = godotenv.Load()

	var cfg Config

	err := envconfig.Process("", &cfg)
	if err != nil {
		log.Fatal(err)
	}

	return &cfg
}
