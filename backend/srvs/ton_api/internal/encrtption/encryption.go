package encryption

import (
	"crypto"
	"crypto/rand"
	"crypto/rsa"
	"crypto/sha256"
	"crypto/x509"
	"encoding/base64"
	"encoding/pem"
	"errors"
	"fmt"
	"strings"

	"golang.org/x/crypto/ssh"
)

type Encryption struct {
	prefix           string
	separator        string
	encryptionSecret string
}

func New(encryptionSecret string) *Encryption {
	return &Encryption{
		encryptionSecret: encryptionSecret,
		prefix:           "ENCRYPTED",
		separator:        ":",
	}
}

type NoPrefixFound struct {
	Message string
}

func (e *NoPrefixFound) Error() string {
	return e.Message
}

func (e *Encryption) getPrivateKey() (crypto.PrivateKey, error) {
	cleanedPrivateKeyPEM := strings.ReplaceAll(e.encryptionSecret, "\\", "")

	privateKeyBytes, err := base64.StdEncoding.DecodeString(cleanedPrivateKeyPEM)
	if err != nil {
		return nil, fmt.Errorf("failed to decode private key from base64: %w", err)
	}

	if len(privateKeyBytes) > 0 && privateKeyBytes[0] == 0x4F {
		parsedKey, err := ssh.ParseRawPrivateKey(privateKeyBytes)
		if err == nil {
			return parsedKey, nil
		}
	}

	block, _ := pem.Decode(privateKeyBytes)
	if block == nil {
		return nil, errors.New("failed to decode PEM block from private key")
	}

	privateKey, err := x509.ParsePKCS8PrivateKey(block.Bytes)
	if err != nil {
		privateKey, err = x509.ParsePKCS1PrivateKey(block.Bytes)
		if err != nil {
			return nil, fmt.Errorf("failed to parse private key: %w", err)
		}
	}

	return privateKey, nil
}

func (e *Encryption) getPublicKey() (crypto.PublicKey, error) {
	privateKey, err := e.getPrivateKey()
	if err != nil {
		return nil, err
	}

	switch pk := privateKey.(type) {
	case *rsa.PrivateKey:
		return &pk.PublicKey, nil
	default:
		return nil, fmt.Errorf("unsupported private key type for public key extraction")
	}
}

func (e *Encryption) internalEncrypt(text string) (string, error) {
	publicKey, err := e.getPublicKey()
	if err != nil {
		return "", err
	}

	rsaPublicKey, ok := publicKey.(*rsa.PublicKey)
	if !ok {
		return "", errors.New("public key is not an RSA public key")
	}

	textBytes := []byte(text)

	encryptedBytes, err := rsa.EncryptOAEP(sha256.New(), rand.Reader, rsaPublicKey, textBytes, nil)
	if err != nil {
		return "", fmt.Errorf("failed to encrypt: %w", err)
	}

	return base64.StdEncoding.EncodeToString(encryptedBytes), nil
}

func (e *Encryption) Encrypt(text string) (string, error) {
	encryptedText, err := e.internalEncrypt(text)
	if err != nil {
		return "", err
	}

	return fmt.Sprintf("%s%s%s", e.prefix, e.separator, encryptedText), nil
}

func (e *Encryption) internalDecrypt(encryptedText string) (string, error) {
	privateKey, err := e.getPrivateKey()
	if err != nil {
		return "", err
	}

	rsaPrivateKey, ok := privateKey.(*rsa.PrivateKey)
	if !ok {
		return "", errors.New("private key is not an RSA private key")
	}

	encryptedTextBytes, err := base64.StdEncoding.DecodeString(encryptedText)
	if err != nil {
		return "", fmt.Errorf("failed to decode encrypted text from base64: %w", err)
	}

	decryptedBytes, err := rsa.DecryptOAEP(sha256.New(), rand.Reader, rsaPrivateKey, encryptedTextBytes, nil)
	if err != nil {
		return "", fmt.Errorf("failed to decrypt: %w", err)
	}

	return string(decryptedBytes), nil
}

func (e *Encryption) Decrypt(encryptedText string) (string, error) {
	parts := strings.SplitN(encryptedText, e.separator, 2)
	if len(parts) != 2 {
		return "", &NoPrefixFound{Message: "No prefix detected"}
	}
	if parts[0] != e.prefix {
		return "", &NoPrefixFound{Message: "Incorrect prefix"}
	}

	return e.internalDecrypt(parts[1])
}
