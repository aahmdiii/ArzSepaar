package httpclient

import (
	"encoding/json"
)

func IsJSON(str []byte) bool {
	var js json.RawMessage

	return json.Unmarshal(str, &js) == nil
}
