import uvicorn
from starlette.applications import Starlette

from sun.srvs.bitcoin_api.api.routes import routes

app = Starlette(debug=True, routes=routes)

if __name__ == '__main__':
    uvicorn.run(app, host="0.0.0.0", port=80)
