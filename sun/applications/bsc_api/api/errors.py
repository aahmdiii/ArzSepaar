from starlette.requests import Request
from starlette.responses import JSONResponse
from web3.exceptions import InvalidAddress

from sun.interfaces.rest.errors import pydantic_validation_handlers


async def bad_address_error(request: Request, exc: InvalidAddress):
    return JSONResponse(content={"details": "BadAddress"}, status_code=400)


exception_handlers = {
    InvalidAddress: bad_address_error,
    **pydantic_validation_handlers
}
