package httpclient

import (
	"bytes"
	"context"
	"fmt"
	"io"
	"net/http"
)

func New() *HTTPClient {
	client := &http.Client{}

	return &HTTPClient{
		httpClient: client,
	}
}

func (c *HTTPClient) SendRequest(
	ctx context.Context, method string, url string, body []byte, headers map[string]string,
) ([]byte, error) {
	bodyBuffer := bytes.NewBuffer(body)

	req, err := http.NewRequestWithContext(ctx, method, url, bodyBuffer)
	if err != nil {
		return nil, fmt.Errorf("httpclient: %w", err)
	}

	for key, value := range headers {
		req.Header.Set(key, value)
	}

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("httpclient: %w", err)
	}

	if resp.StatusCode < http.StatusOK || resp.StatusCode >= http.StatusMultipleChoices {
		return nil, fmt.Errorf("%w: status %d", ErrFailedTransaction, resp.StatusCode)
	}

	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("httpclient: %w", err)
	}

	err = resp.Body.Close()
	if err != nil {
		return nil, fmt.Errorf("httpclient: %w", err)
	}

	return respBody, nil
}
