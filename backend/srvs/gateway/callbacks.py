def disable_create_logging(model, instance, operation):
    if operation == "create":
        return False
    return None
