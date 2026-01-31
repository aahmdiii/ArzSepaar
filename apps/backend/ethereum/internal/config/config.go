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
	EthereumRPCURL   string        `envconfig:"ETHEREUM_RPC_URL" required:"true"`
	DatabaseURL      string        `envconfig:"DATABASE_URL"     required:"true"`
	PoolSize         int32         `default:"4"              envconfig:"DATABASE_POOL_SIZE"`
	ReadTimeout      time.Duration `default:"15s"            envconfig:"READ_TIMEOUT"`
	WriteTimeout     time.Duration `default:"15s"            envconfig:"WRITE_TIMEOUT"`
	IdleTimeout      time.Duration `default:"60s"            envconfig:"IDLE_TIMEOUT"`
	ShutdownTimeout  time.Duration `default:"5s"             envconfig:"SHUTDOWN_TIMEOUT"`
	EncryptionSecret string        `envconfig:"ENCRYPTION_SECRET" required:"true"`
	TemporalAddress  string        `envconfig:"TEMPORAL_ADDRESS" required:"true"`
}

var ValidTokens map[string]string

func LoadConfig() *Config {
	ValidTokens = map[string]string{
		"KTYERC20":  "0x9c5cecd3bC1a2bF50Ad853e7A64F87fa3E30E84e",
		"USDTERC20": "0xdAC17F958D2ee523a2206206994597C13D831ec7",
		"USDCERC20": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
		"DAIERC20":  "0x6B175474E89094C44Da98b954EedeAC495271d0F",
	}

	_ = godotenv.Load()

	var cfg Config

	err := envconfig.Process("", &cfg)
	if err != nil {
		log.Fatal(err)
	}

	return &cfg
}
