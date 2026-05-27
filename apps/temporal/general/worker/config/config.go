package config

import (
	"log"

	"github.com/joho/godotenv"
	"github.com/kelseyhightower/envconfig"
)

type Config struct {
	TemporalAddress string `envconfig:"TEMPORAL_ADDRESS"        required:"true"`
	GatewayURL      string `envconfig:"GATEWAY_URL"       required:"true"`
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
