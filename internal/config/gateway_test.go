package config

import (
	"path/filepath"
	"strings"
	"testing"
)

func gatewayEnv(t *testing.T, kv ...string) func(string) string {
	t.Helper()
	env := map[string]string{
		"OUTPOST_PORT":        "8095",
		"OUTPOST_STORAGE_DIR": filepath.Join(t.TempDir(), "data"),
		"OUTPOST_AUTH":        "gateway",
		"OUTPOST_ISSUER":      "https://outpost.example",
		"OUTPOST_JWKS_URL":    "http://127.0.0.1:7000/.well-known/jwks.json",
		"OUTPOST_SERVICE":     "sous",
	}
	for i := 0; i < len(kv); i += 2 {
		env[kv[i]] = kv[i+1]
	}
	return func(k string) string { return env[k] }
}

func TestGatewayNeedsService(t *testing.T) {
	_, err := Load(nil, gatewayEnv(t, "OUTPOST_SERVICE", ""))
	if err == nil || !strings.Contains(err.Error(), "OUTPOST_SERVICE") {
		t.Fatalf("err = %v, want one naming OUTPOST_SERVICE", err)
	}
	c, err := Load(nil, gatewayEnv(t))
	if err != nil || c.Service != "sous" {
		t.Fatalf("got %+v, %v", c, err)
	}
}

func TestRequireGatewayDefaultsOnBehindGateway(t *testing.T) {
	for _, tc := range []struct {
		value string
		want  bool
	}{{"", true}, {"true", true}, {"false", false}} {
		c, err := Load(nil, gatewayEnv(t, "SOUS_REQUIRE_GATEWAY", tc.value))
		if err != nil {
			t.Fatalf("SOUS_REQUIRE_GATEWAY=%q: %v", tc.value, err)
		}
		if c.RequireGateway != tc.want {
			t.Errorf("SOUS_REQUIRE_GATEWAY=%q: RequireGateway = %v, want %v", tc.value, c.RequireGateway, tc.want)
		}
	}
}
