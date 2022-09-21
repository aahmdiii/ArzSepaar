from pydantic import ValidationError
from starlette.requests import Request
from starlette.responses import JSONResponse
from tronpy.exceptions import BadAddress


async def bad_address_error(request: Request, exc: BadAddress):
    return JSONResponse(content={"details": "BadAddress"}, status_code=400)


async def pydantic_error(request: Request, exc: ValidationError):
    return JSONResponse(content={"details": exc.errors()}, status_code=400)


exception_handlers = {
    ValidationError: pydantic_error,
    BadAddress: bad_address_error,
}
