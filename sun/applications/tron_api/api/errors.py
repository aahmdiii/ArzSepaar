from starlette.requests import Request
from starlette.responses import JSONResponse
from tronpy.exceptions import BadAddress

from sun.interfaces.rest.errors import pydantic_validation_handlers


async def bad_address_error(request: Request, exc: BadAddress):
    return JSONResponse(content={"details": "BadAddress"}, status_code=400)


exception_handlers = {
    BadAddress: bad_address_error,
    **pydantic_validation_handlers
}
