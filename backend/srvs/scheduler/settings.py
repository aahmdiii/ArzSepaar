from environs import Env

env = Env()
env.read_env()

# DEBUG = env.bool("DEBUG", True)
GATEWAY_URL = env.str("GATEWAY_URL")
# BROKER_URL = env.str("BROKER_URL")
# SCHEDULE = env.float("SCHEDULE", 10.0)
