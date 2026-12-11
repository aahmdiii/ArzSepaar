package workflows

import (
	gatewayclient "github.com/xeptan/arzsepaar/libs/sdk/client/gateway"
)

type Workflow struct {
	gateway *gatewayclient.Client
}

type Options struct {
	GatewayURL string
}
