from backend.libs.redis import (
    RedisAdapter,
)

from backend.srvs.gateway.core.settings import (
    REDIS_URL,
)

redis = RedisAdapter(url=REDIS_URL)
