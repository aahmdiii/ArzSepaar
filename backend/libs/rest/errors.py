from pydantic import (
    ValidationError,
)
from starlette.requests import (
    Request,
)
from starlette.responses import (
    JSONResponse,
)


async def pydantic_validation_error(request: Request, exc: ValidationError):
    return JSONResponse(content={"details": exc.errors()}, status_code=400)


pydantic_validation_handlers = {
    ValidationError: pydantic_validation_error,
}
