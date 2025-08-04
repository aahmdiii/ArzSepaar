package httpclient

import (
	"errors"
)

var (
	ErrFailedTransaction = errors.New("transaction failed")
	ErrJSONRPC           = errors.New("request failed")
	ErrInvalidJSON       = errors.New("invalid JSON")
)
