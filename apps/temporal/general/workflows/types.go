package workflows

import (
	gatewayclient "github.com/xeptan/zion/libs/sdk/client/gateway"
)

type Workflow struct {
	gateway *gatewayclient.Client
}

type Options struct {
	GatewayURL string
}
