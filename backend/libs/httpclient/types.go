package httpclient

import (
	"net/http"
)

type HTTPClient struct {
	httpClient *http.Client
}

type JSONRPCRequest struct {
	JSONRPC string      `json:"jsonrpc"`
	Method  string      `json:"method"`
	Params  interface{} `json:"params"`
	ID      int         `json:"id"`
}

type JSONRPCErrorResponse struct {
	Error interface{} `json:"error"`
}
