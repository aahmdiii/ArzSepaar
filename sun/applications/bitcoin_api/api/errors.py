from requests import HTTPError
from starlette.requests import Request
from starlette.responses import JSONResponse

from sun.infrastructures.blockchains.bitcoin import NowNodesError
from sun.interfaces.rest.errors import pydantic_validation_handlers


async def http_error(request: Request, exc: HTTPError):
    match exc.strerror:
        case '{"error":"Block not found, Block not found"}\n':
            return JSONResponse(
                content={"details": "block not found"},
                status_code=444,
            )
        case _:
            return JSONResponse(
                status_code=exc.errno,
                content={"details": f"requests: {exc.strerror}"},
            )


async def now_nodes_error(request: Request, exc: NowNodesError):
    return JSONResponse(
        content={"details": str(exc)},
        status_code=500,
    )


exception_handlers = {
    HTTPError: http_error,
    NowNodesError: now_nodes_error,
    **pydantic_validation_handlers
}
