package config

import (
	"log"

	"github.com/joho/godotenv"
	"github.com/kelseyhightower/envconfig"
)

type Config struct {
	BlockchainURL        string `envconfig:"BLOCKCHAIN_URL"     required:"true"`
	BankWalletAddress    string `envconfig:"BANK_WALLET_ADDRESS"     required:"true"`
	BankWalletPrivateKey string `envconfig:"BANK_WALLET_PRIVATE_KEY"     required:"true"`
	DelegateAmount       uint64 `envconfig:"DELEGATE_AMOUNT"     required:"true"`
	HotWalletAddress     string `envconfig:"HOT_WALLET_ADDRESS"     required:"true"`
	HotWalletPrivateKey  string `envconfig:"HOT_WALLET_PRIVATE_KEY"     required:"true"`
	TemporalAddress      string `envconfig:"TEMPORAL_ADDRESS"        required:"true"`
	GatewayURL           string `envconfig:"GATEWAY_URL"       required:"true"`
	NativeCoin           string `default:"ETH"              envconfig:"NATIVE_COIN"`
	RedisURL             string `envconfig:"REDIS_URL" required:"true"`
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
