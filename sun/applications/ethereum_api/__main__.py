import uvicorn

import os

proxy = 'http://127.0.0.1:8118'
os.environ['http_proxy'] = proxy
os.environ['HTTP_PROXY'] = proxy
os.environ['https_proxy'] = proxy
os.environ['HTTPS_PROXY'] = proxy


from starlette.applications import Starlette

from sun.applications.ethereum_api.api.errors import exception_handlers
from sun.applications.ethereum_api.api.routes import routes
from sun.applications.ethereum_api.settings import DEBUG, PORT

app = Starlette(
    debug=DEBUG,
    routes=routes,
    exception_handlers=exception_handlers,
)

if __name__ == '__main__':
    uvicorn.run(app, host="0.0.0.0", port=PORT)
