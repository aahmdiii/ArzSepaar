from pydantic import (
    BaseModel,
    Extra,
)


class PydanticValidator(BaseModel, extra=Extra.forbid):
    ...
