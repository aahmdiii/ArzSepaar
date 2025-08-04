package server

import (
	"context"
	"fmt"
	"github.com/xeptan/zion/backend/srvs/ton_api/internal/encrtption"
	"log"
	"net"

	"google.golang.org/grpc"
	"google.golang.org/protobuf/types/known/emptypb"

	"github.com/xeptan/zion/api/gen/pb"
	"github.com/xeptan/zion/backend/srvs/ton_api/internal/blockchain"
)

type Server struct {
	pb.UnimplementedTonAPIServiceServer

	lis        *net.Listener
	srv        *grpc.Server
	blockchain *blockchain.Blockchain
	encryption *encryption.Encryption
}

func New(addr string, blockchain *blockchain.Blockchain, encryption *encryption.Encryption) (*Server, error) {
	lis, err := net.Listen("tcp", addr)
	if err != nil {
		return nil, fmt.Errorf("listen: %w", err)
	}

	srv := grpc.NewServer()

	server := &Server{
		UnimplementedTonAPIServiceServer: pb.UnimplementedTonAPIServiceServer{},

		lis:        &lis,
		srv:        srv,
		blockchain: blockchain,
		encryption: encryption,
	}

	pb.RegisterTonAPIServiceServer(srv, server)

	return server, nil
}

func (s *Server) Run() {
	var addr *net.TCPAddr

	addr, ok := (*s.lis).Addr().(*net.TCPAddr)
	if !ok {
		log.Fatalf("error in casting addr")
	}

	port := addr.Port

	log.Printf("Serving gRPC on %v\n", port)
	log.Fatal(s.srv.Serve(*s.lis))
}

func (s *Server) CreateWallet(
	_ context.Context, _ *emptypb.Empty,
) (*pb.Wallet, error) {
	wallet, err := s.blockchain.CreateWallet()
	if err != nil {
		return nil, fmt.Errorf("ton blockchain: %w", err)
	}

	privateKey, err := s.encryption.Encrypt(wallet.PK)
	if err != nil {
		return nil, fmt.Errorf("ton blockchain: %w", err)
	}

	w := pb.Wallet{
		Address:    wallet.Address,
		PrivateKey: privateKey,
	}

	return &w, nil
}

func (s *Server) SendTonTransaction(
	ctx context.Context, req *pb.SendTransactionRequest,
) (*pb.SendTransactionResponse, error) {
	privateKey, err := s.encryption.Decrypt(req.PrivateKey)
	if err != nil {
		return nil, fmt.Errorf("ton blockchain: %w", err)
	}

	txHash, err := s.blockchain.SendTonV5(ctx, req.Sender, privateKey, req.Receiver, req.Amount)
	if err != nil {
		return nil, fmt.Errorf("ton blockchain: %w", err)
	}

	res := pb.SendTransactionResponse{
		TxHash: *txHash,
	}

	return &res, nil
}
func (s *Server) SendJettonTransaction(
	ctx context.Context, req *pb.SendTransactionRequest,
) (*pb.SendTransactionResponse, error) {
	privateKey, err := s.encryption.Decrypt(req.PrivateKey)
	if err != nil {
		return nil, fmt.Errorf("ton blockchain: %w", err)
	}

	txHash, err := s.blockchain.SendJettonV5(ctx, req.Sender, privateKey, req.Receiver, req.Amount)
	if err != nil {
		return nil, fmt.Errorf("ton blockchain: %w", err)
	}

	res := pb.SendTransactionResponse{
		TxHash: *txHash,
	}

	return &res, nil
}
