package client

import (
	"context"
	"fmt"

	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"
	"google.golang.org/protobuf/types/known/emptypb"

	"github.com/xeptan/zion/api/gen/pb"
)

type Client struct {
	grpcClient pb.TonAPIServiceClient
}

func New(url string) (*Client, error) {
	opts := []grpc.DialOption{
		grpc.WithTransportCredentials(insecure.NewCredentials()),
	}

	cc, err := grpc.NewClient(url, opts...)
	if err != nil {
		return nil, fmt.Errorf("blockchain client: %w", err)
	}

	grpcClient := pb.NewTonAPIServiceClient(cc)
	client := &Client{grpcClient: grpcClient}

	return client, nil
}

func (c *Client) GetLatestHeight(ctx context.Context) (*pb.Wallet, error) {
	res, err := c.grpcClient.CreateWallet(ctx, &emptypb.Empty{})
	if err != nil {
		return nil, fmt.Errorf("blockchain client: %w", err)
	}

	return res, nil
}
