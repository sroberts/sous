package identity

import (
	"net/http"
	"testing"
)

// The gateway signs every service's tokens with the same keys, so a token is
// bound to Sous by svc alone: a neighbour holding a valid token for itself
// must not be able to replay it here, whatever Host it sends.

func TestWrongServiceRefused(t *testing.T) {
	f := newFixture(t, nil)
	c := f.claims("mallory")
	c.Svc = "yarr"
	r := request(testHost, map[string]string{HeaderIdentity: f.token(t, f.key, c), HeaderPerson: "ann"})
	r.AddCookie(&http.Cookie{Name: CookiePerson, Value: "ann"})
	got, err := f.res.Resolve(r, ViaAPI)
	wantErr(t, err, http.StatusUnauthorized, CodeInvalidIdentity)
	if got.Person != nil {
		t.Fatalf("person = %+v", got.Person)
	}
	if len(f.dir.upserts) != 0 || f.dir.lookups != 0 {
		t.Errorf("directory touched: %d upserts, %d lookups", len(f.dir.upserts), f.dir.lookups)
	}
}

func TestNoServiceRefused(t *testing.T) {
	f := newFixture(t, nil)
	c := f.claims("ann")
	c.Svc = ""
	_, err := f.res.Resolve(request(testHost, map[string]string{HeaderIdentity: f.token(t, f.key, c)}), ViaAPI)
	wantErr(t, err, http.StatusUnauthorized, CodeInvalidIdentity)

	// A resolver with no Service configured matches nothing, not a token
	// that also has none.
	f = newFixture(t, func(c *ResolverConfig) { c.Service = "" })
	_, err = f.res.Resolve(request(testHost, map[string]string{HeaderIdentity: f.token(t, f.key, c)}), ViaAPI)
	wantErr(t, err, http.StatusUnauthorized, CodeInvalidIdentity)
}

func TestRightServiceAnyHost(t *testing.T) {
	f := newFixture(t, nil)
	for _, tc := range []struct{ aud, host string }{
		{testHost, "evil.example"},
		{"sous-1.tailnet.ts.net", testHost},
		{"sous-1.tailnet.ts.net", "127.0.0.1:8095"},
		{testHost, ""},
	} {
		c := f.claims("ann")
		c.Aud = tc.aud
		got, err := f.res.Resolve(request(tc.host, map[string]string{HeaderIdentity: f.token(t, f.key, c)}), ViaAPI)
		if err != nil || got.Username() != "ann" || got.Route != RouteGateway {
			t.Errorf("aud %q host %q: got %+v, %v", tc.aud, tc.host, got, err)
		}
	}
}
