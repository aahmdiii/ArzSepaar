from binance.error import (
    ClientError,
    ServerError,
)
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


async def binance_server_error(request: Request, exc: ServerError):
    return JSONResponse(
        content={"details": exc.message},
        status_code=500,
    )


async def binance_client_error(request: Request, exc: ClientError):
    if exc.error_code == -1013:
        return JSONResponse(
            {"message": "order value is lower than minimum permitted value"},
            status_code=400,
        )
    elif exc.error_code == -4026:
        return JSONResponse(
            {"message": "insufficient balance."},
            status_code=400,
        )
    elif exc.error_code == -4022:
        return JSONResponse(
            {
                "message": "withdrawal value is less than permitted value",
            },
            status_code=400,
        )
    elif exc.error_code == -4018:
        return JSONResponse(
            {"message": exc.error_message},
            status_code=404,
        )
    return JSONResponse(
        content={"details": exc.error_message},
        status_code=500,
    )


exception_handlers = {
    ServerError: binance_server_error,
    ClientError: binance_client_error,
    Exception: internal_error,
    **pydantic_validation_handlers,
}
