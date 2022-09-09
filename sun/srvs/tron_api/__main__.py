import uvicorn
from starlette.applications import Starlette

from sun.srvs.tron_api.api.routes import routes
from sun.srvs.tron_api.api.settings import DEBUG

app = Starlette(debug=DEBUG, routes=routes)

if __name__ == '__main__':
    uvicorn.run(app, host="0.0.0.0", port=80)
