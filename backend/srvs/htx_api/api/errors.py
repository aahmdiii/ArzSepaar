from starlette.requests import (
    Request,
)
from starlette.responses import (
    JSONResponse,
)

from backend.libs.rest.errors import (
    pydantic_validation_handlers,
)


async def internal_error(request: Request, exc: Exception):
    return JSONResponse(
        content={"details": str(exc)},
        status_code=500,
    )


exception_handlers = {
    Exception: internal_error,
    **pydantic_validation_handlers,
}
