from starlette.requests import Request
from starlette.responses import JSONResponse

from sun.infrastructures.blockchains.xrp.exceptions import (
    NowNodesError,
    NetworkError,
    BlockChainError,
    BlockNotFoundError,
    InsufficientBalanceError, BlockNotValidatedError,
)
from sun.interfaces.rest.errors import pydantic_validation_handlers


async def internal_error(request: Request, exc: Exception):
    return JSONResponse(
        content={"details": str(exc)},
        status_code=500,
    )


async def block_not_found_error(request: Request, exc: BlockNotFoundError):
    return JSONResponse(
        content={"details": str(exc)},
        status_code=444,
    )


async def block_not_validated_error(request: Request, exc: BlockNotValidatedError):
    return JSONResponse(
        content={"details": str(exc)},
        status_code=445,
    )


async def insufficient_balance_error(request: Request, exc: InsufficientBalanceError):
    return JSONResponse(
        content={"details": str(exc)},
        status_code=400,
    )


exception_handlers = {
    NowNodesError: internal_error,
    BlockChainError: internal_error,
    NetworkError: internal_error,
    BlockNotFoundError: block_not_found_error,
    BlockNotValidatedError: block_not_validated_error,
    InsufficientBalanceError: insufficient_balance_error,
    **pydantic_validation_handlers
}
