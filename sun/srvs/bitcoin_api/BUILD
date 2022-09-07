python_sources(
    name="lib",
    dependencies=[
        "sun/libs/bitcoin",
        "//:reqs#starlette",
        "//:reqs#pydantic",
        "//:reqs#uvicorn",
    ],
)

pex_binary(
    name="run",
    entry_point="__main__.py",
)
