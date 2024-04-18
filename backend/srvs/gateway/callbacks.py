def disable_create_logging(model, instance, operation, **kwargs):
    if operation == "create":
        return False
    return None
