package conformance

import (
	"encoding/json"
	"testing"
	"time"
)

// Behind the gateway the loopback port is open to every process on the
// machine, so the tokenless X-Sous-Person route is closed unless the
// operator opens it with SOUS_REQUIRE_GATEWAY=false.

func gatewayEnv(extra ...string) []string {
	return append([]string{
		"OUTPOST_AUTH=gateway",
		"OUTPOST_ISSUER=https://outpost.example",
		// Nothing listens here; no request in these tests carries a token.
		"OUTPOST_JWKS_URL=http://127.0.0.1:1/.well-known/jwks.json",
		"OUTPOST_SERVICE=sous",
	}, extra...)
}

var soup = map[string]any{
	"title":       "Soup",
	"ingredients": []string{"2 cups water"},
	"steps":       []string{"Boil."},
}

func TestGatewayClosesPersonHeaderByDefault(t *testing.T) {
	skipShort(t)
	p := start(t, newScratch(t), freePort(t), gatewayEnv()...)
	p.waitUp(10 * time.Second)

	resp, body := p.doJSON("POST", "/v1/recipes", "alice", nil, soup)
	expectStatus(t, "write as alice with no token", resp, body, 401)
	var e struct{ Error struct{ Code string } }
	json.Unmarshal(body, &e)
	if e.Error.Code != "gateway_required" {
		t.Errorf("code = %q, want gateway_required: %s", e.Error.Code, body)
	}
	resp, body = p.do("GET", "/v1/recipes", "", map[string]string{"Cookie": "sous_person=alice"}, nil)
	expectStatus(t, "read with only the cookie", resp, body, 401)
}

func TestGatewayPersonHeaderOptOut(t *testing.T) {
	skipShort(t)
	p := start(t, newScratch(t), freePort(t), gatewayEnv("SOUS_REQUIRE_GATEWAY=false")...)
	p.waitUp(10 * time.Second)

	resp, body := p.doJSON("POST", "/v1/people", "", nil, map[string]string{"name": "Alice"})
	expectStatus(t, "create person", resp, body, 201)
	var person struct{ Username string }
	json.Unmarshal(body, &person)
	resp, body = p.doJSON("POST", "/v1/recipes", person.Username, nil, soup)
	expectStatus(t, "write as alice with the opt-out", resp, body, 201)
}
