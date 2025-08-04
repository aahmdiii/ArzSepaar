package config

import (
	"log"

	"github.com/joho/godotenv"
	"github.com/kelseyhightower/envconfig"
)

type Config struct {
	Debug            bool   `default:"false"           envconfig:"DEBUG"`
	ListenAddress    string `default:":9090"           envconfig:"LISTEN_ADDRESS"`
	EncryptionSecret string `envconfig:"ENCRYPTION_SECRET" required:"true"`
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
