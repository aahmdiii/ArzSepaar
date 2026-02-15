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
	TONConfigURL     string        `envconfig:"TON_CONFIG_URL" required:"true"`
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
		"KTYTEP74":  "kQB96vlX_SNHTqcwTJVMvQV7zBxAddD-kY0AzlGc9RGNT587",
		"USDTTEP74": "EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs",
	}

	_ = godotenv.Load()

	var cfg Config

	err := envconfig.Process("", &cfg)
	if err != nil {
		log.Fatal(err)
	}

	return &cfg
}
