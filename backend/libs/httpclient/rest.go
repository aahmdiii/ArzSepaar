package httpclient

import (
	"context"
	"encoding/json"
	"fmt"
)

func (c *HTTPClient) SendRestRequest(
	ctx context.Context,
	url string,
	method string,
	body interface{},
	out interface{},
) error {
	headers := map[string]string{
		"Content-Type": "application/json",
	}

	bodyBytes, err := json.Marshal(body)
	if err != nil {
		return fmt.Errorf("jsonrpc: %w", err)
	}
	fmt.Println(string(bodyBytes))

	resp, err := c.SendRequest(ctx, method, url, bodyBytes, headers)
	if err != nil {
		return fmt.Errorf("jsonrpc: %w", err)
	}

	if !IsJSON(resp) {
		return fmt.Errorf("jsonrpc: %w", ErrInvalidJSON)
	}

	err = json.Unmarshal(resp, out)
	if err != nil {
		return fmt.Errorf("jsonrpc: %w", err)
	}

	return nil
}
