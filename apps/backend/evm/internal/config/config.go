package config

import (
	"log"
	"time"

	"github.com/joho/godotenv"
	"github.com/kelseyhightower/envconfig"
)

type Config struct {
	Debug            bool          `default:"false"              envconfig:"DEBUG"`
	ListenAddress    string        `default:":9090"              envconfig:"LISTEN_ADDRESS"`
	RPCURL           string        `envconfig:"RPC_URL" required:"true"`
	DatabaseURL      string        `envconfig:"DATABASE_URL"     required:"true"`
	PoolSize         int32         `default:"4"              envconfig:"DATABASE_POOL_SIZE"`
	ReadTimeout      time.Duration `default:"15s"            envconfig:"READ_TIMEOUT"`
	WriteTimeout     time.Duration `default:"15s"            envconfig:"WRITE_TIMEOUT"`
	IdleTimeout      time.Duration `default:"60s"            envconfig:"IDLE_TIMEOUT"`
	ShutdownTimeout  time.Duration `default:"5s"             envconfig:"SHUTDOWN_TIMEOUT"`
	EncryptionSecret string        `envconfig:"ENCRYPTION_SECRET" required:"true"`
	TemporalAddress  string        `envconfig:"TEMPORAL_ADDRESS" required:"true"`
	NativeCoin       string        `default:"ETH"              envconfig:"NATIVE_COIN"`
	ApiKey           string        `envconfig:"API_KEY"`
	FeeWalletAddress string        `envconfig:"FEE_WALLET_ADDRESS"`
	RedisURL         string        `envconfig:"REDIS_URL" required:"true"`
}

var ValidTokens map[string]string

func LoadConfig() *Config {
	_ = godotenv.Load()

	var cfg Config

	err := envconfig.Process("", &cfg)
	if err != nil {
		log.Fatal(err)
	}

	if cfg.NativeCoin == "ETH" {
		ValidTokens = map[string]string{
			"KTYERC20":  "0x9c5cecd3bC1a2bF50Ad853e7A64F87fa3E30E84e",
			"USDTERC20": "0xdAC17F958D2ee523a2206206994597C13D831ec7",
			"USDCERC20": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
			"DAIERC20":  "0x6B175474E89094C44Da98b954EedeAC495271d0F",
		}
	} else if cfg.NativeCoin == "BNB" {
		ValidTokens = map[string]string{
			"BUSDBEP20": "0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56",
			"USDTBEP20": "0x55d398326f99059fF775485246999027B3197955",
			"USDCBEP20": "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d",
			"DAIBEP20":  "0x1AF3F329e8BE154074D8769D1FFa4eE058B1DBc3",
			"KTYBEP20":  "0x9c5cecd3bC1a2bF50Ad853e7A64F87fa3E30E84e",
		}
	} else if cfg.NativeCoin == "TRX" {
		ValidTokens = map[string]string{
			"KTYTRC20":  "TCFFW1Uw2N1p84eEN3Ck5Kw4Ty6mVe3iT8",
			"USDTTRC20": "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t",
		}
	}

	return &cfg
}
