package config

import (
	"log"

	"github.com/joho/godotenv"
	"github.com/kelseyhightower/envconfig"
)

type Config struct {
	TemporalAddress  string `envconfig:"TEMPORAL_ADDRESS"  required:"true"`
	ScheduleInterval int    `envconfig:"SCHEDULE_INTERVAL" required:"true"`
	NativeCoin       string `default:"ETH"              envconfig:"NATIVE_COIN"`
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
