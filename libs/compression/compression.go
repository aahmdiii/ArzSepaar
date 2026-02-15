package compression

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"

	"github.com/andybalholm/brotli"
)

func Compress(input interface{}) (*[]byte, error) {
	var (
		wtr *brotli.Writer
		buf bytes.Buffer
		err error
	)

	body, err := json.Marshal(input)
	if err != nil {
		return nil, fmt.Errorf("objectstorage: %w", err)
	}

	wtr = brotli.NewWriterLevel(
		&buf,
		brotli.BestCompression,
	)

	_, err = wtr.Write(body)
	if err != nil {
		return nil, err
	}

	err = wtr.Close()
	if err != nil {
		return nil, err
	}

	output := buf.Bytes()

	return &output, nil
}

func Decompress(input []byte, out interface{}) error {
	var buf bytes.Buffer

	rdr := brotli.NewReader(bytes.NewReader(input))

	_, err := io.Copy(&buf, rdr)
	if err != nil {
		return err
	}

	output := buf.Bytes()

	err = json.Unmarshal(output, out)
	if err != nil {
		return fmt.Errorf("objectstorage: %w", err)
	}

	return nil
}
