from starlette.requests import Request
from starlette.responses import JSONResponse
from web3.exceptions import InvalidAddress, BlockNotFound

from sun.interfaces.rest.errors import pydantic_validation_handlers


async def bad_address_error(request: Request, exc: InvalidAddress):
    return JSONResponse(content={"details": "BadAddress"}, status_code=400)


async def block_not_found_error(request: Request, exc: BlockNotFound):
    return JSONResponse(
        content={"details": "block not found"},
        status_code=444,
    )


exception_handlers = {
    InvalidAddress: bad_address_error,
    BlockNotFound: block_not_found_error,
    **pydantic_validation_handlers
}
