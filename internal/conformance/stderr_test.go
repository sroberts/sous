package conformance

import (
	"encoding/json"
	"testing"
	"time"
)

// TestTroubleOnStderr: an error goes to stderr as JSON with its level, and
// routine lines stay on stdout (Outpost §7).
func TestTroubleOnStderr(t *testing.T) {
	skipShort(t)
	p := start(t, newScratch(t), freePort(t), "OUTPOST_AUTH=bogus")
	expectExit1(t, p)

	found := false
	for _, l := range p.stderr.all() {
		var obj map[string]any
		if err := json.Unmarshal([]byte(l), &obj); err != nil {
			t.Errorf("stderr line is not JSON: %q", l)
			continue
		}
		if obj["level"] == "ERROR" && obj["msg"] == "invalid configuration" {
			found = true
		}
	}
	if !found {
		t.Errorf("no invalid configuration error on stderr; got %v", p.stderr.all())
	}
	for _, l := range p.stdout.all() {
		var obj map[string]any
		if json.Unmarshal([]byte(l), &obj) == nil && (obj["level"] == "ERROR" || obj["level"] == "WARN") {
			t.Errorf("trouble on stdout: %q", l)
		}
	}

	ok := startReady(t, newScratch(t))
	ok.waitLog("ready", 2*time.Second)
	ok.stop(7 * time.Second)
	for _, l := range ok.stderr.all() {
		t.Errorf("a clean run wrote to stderr: %q", l)
	}
}
