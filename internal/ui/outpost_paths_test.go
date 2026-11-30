package ui

import (
	"log/slog"
	"net/http"
	"testing"
	"testing/fstest"
)

// Everything under /.outpost/ is the gateway's, extensionless paths and
// HEAD included: Sous answers 404 rather than its app shell.
func TestOutpostPathsNotFound(t *testing.T) {
	dist := fstest.MapFS{
		"index.html":       {Data: []byte("<!doctype html><title>Sous</title>")},
		".outpost/x.html":  {Data: []byte("not ours")},
		".outpostish.html": {Data: []byte("ours")},
	}
	h := newHandler(dist, slog.New(slog.DiscardHandler))
	for _, target := range []string{"/.outpost", "/.outpost/", "/.outpost/logout", "/.outpost/callback?code=x", "/.outpost/api/logs", "/.outpost/x.html"} {
		for _, method := range []string{http.MethodGet, http.MethodHead} {
			if rec := serve(t, h, method, target); rec.Code != http.StatusNotFound {
				t.Errorf("%s %s = %d, want 404", method, target, rec.Code)
			}
		}
	}
	if rec := serve(t, h, http.MethodGet, "/.outpostish.html"); rec.Code != http.StatusOK {
		t.Errorf("GET /.outpostish.html = %d, want 200", rec.Code)
	}
	if rec := serve(t, h, http.MethodGet, "/outpost"); rec.Code != http.StatusOK {
		t.Errorf("GET /outpost = %d, want the app shell", rec.Code)
	}
}
