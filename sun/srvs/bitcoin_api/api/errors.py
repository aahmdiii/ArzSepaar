from requests import HTTPError
from starlette.requests import Request
from starlette.responses import JSONResponse

from sun.libs.server.errors import pydantic_validation_handlers


async def http_error(request: Request, exc: HTTPError):
    match exc.strerror:
        case '{"error":"Block not found, Block not found"}':
            return JSONResponse(
                content={"details": "block not found"},
                status_code=404
            )
        case _:
            return JSONResponse(
                status_code=exc.errno,
                content={"details": f"requests: {exc.strerror}"},
            )


exception_handlers = {
    HTTPError: http_error,
    **pydantic_validation_handlers
}
