class TransactionInvalidException(Exception):
    validation_stage: str

    def __init__(self, validation_stage: str):
        self.validation_stage = validation_stage

    def __str__(self) -> str:
        return (
            f"Invalid Transaction. "
            f"Invalidated during {self.validation_stage} validation stage."
        )
