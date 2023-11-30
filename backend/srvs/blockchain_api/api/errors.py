from starlette.requests import (
    Request,
)
from starlette.responses import (
    JSONResponse,
)

from backend.libs.rest.errors import (
    pydantic_validation_handlers,
)
from backend.types.exceptions import (
    BlockNotFoundError,
    InvalidAddress,
)


async def bad_address_error(request: Request, exc: InvalidAddress):
    return JSONResponse(content={"details": "BadAddress"}, status_code=400)


async def block_not_found_error(request: Request, exc: BlockNotFoundError):
    return JSONResponse(
        content={"details": "block not found"},
        status_code=444,
    )


exception_handlers = {
    InvalidAddress: bad_address_error,
    BlockNotFoundError: block_not_found_error,
    **pydantic_validation_handlers,
}
