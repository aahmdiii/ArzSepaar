package httpclient

import (
	"context"
	"encoding/json"
	"fmt"
)

func (c *HTTPClient) SendJSONRPCRequest(
	ctx context.Context,
	url string,
	method string,
	params interface{},
	out interface{},
) error {
	body := &JSONRPCRequest{
		JSONRPC: "2.0",
		Method:  method,
		Params:  params,
		ID:      1,
	}

	headers := map[string]string{
		"Content-Type": "application/json",
	}

	bodyBytes, err := json.Marshal(body)
	if err != nil {
		return fmt.Errorf("jsonrpc: %w", err)
	}

	resp, err := c.SendRequest(ctx, "POST", url, bodyBytes, headers)
	if err != nil {
		return fmt.Errorf("jsonrpc: %w", err)
	}

	if !IsJSON(resp) {
		return fmt.Errorf("jsonrpc: %w", ErrInvalidJSON)
	}

	var errorResponse JSONRPCErrorResponse

	err = json.Unmarshal(resp, &errorResponse)
	if err != nil {
		return fmt.Errorf("jsonrpc parsing error: %w", err)
	}

	if errorResponse.Error != nil {
		return fmt.Errorf("jsonrpc: %w: %s", ErrJSONRPC, errorResponse.Error)
	}

	err = json.Unmarshal(resp, out)
	if err != nil {
		return fmt.Errorf("jsonrpc: %w", err)
	}

	return nil
}
