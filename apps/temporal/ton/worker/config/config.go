package config

import (
	"log"

	"github.com/joho/godotenv"
	"github.com/kelseyhightower/envconfig"
)

type Config struct {
	TONBlockchainURL        string `envconfig:"TON_BLOCKCHAIN_URL"     required:"true"`
	TONBankWalletAddress    string `envconfig:"TON_BANK_WALLET_ADDRESS"     required:"true"`
	TONBankWalletPrivateKey string `envconfig:"TON_BANK_WALLET_PRIVATE_KEY"     required:"true"`
	TONDelegateAmount       uint64 `envconfig:"TON_DELEGATE_AMOUNT"     required:"true"`
	TONHotWalletAddress     string `envconfig:"TON_HOT_WALLET_ADDRESS"     required:"true"`
	TONHotWalletPrivateKey  string `envconfig:"TON_HOT_WALLET_PRIVATE_KEY"     required:"true"`
	TemporalAddress         string `envconfig:"TEMPORAL_ADDRESS"        required:"true"`
	GatewayURL              string `envconfig:"GATEWAY_URL"       required:"true"`
	RedisURL                string `envconfig:"REDIS_URL" required:"true"`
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
