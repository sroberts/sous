package main

import (
	"bytes"
	"encoding/json"
	"log/slog"
	"strings"
	"testing"
)

func TestSplitLoggerSendsTroubleToStderr(t *testing.T) {
	var out, trouble bytes.Buffer
	log := newSplitLogger(&out, &trouble, slog.LevelDebug).With("app", "sous")
	log.Debug("noise")
	log.Info("ready", "port", 8095)
	log.Warn("samples not added")
	log.WithGroup("g").Error("server failed", "error", "boom")

	lines := func(b *bytes.Buffer) []map[string]any {
		var got []map[string]any
		for _, l := range strings.Split(strings.TrimSpace(b.String()), "\n") {
			var m map[string]any
			if err := json.Unmarshal([]byte(l), &m); err != nil {
				t.Fatalf("not JSON: %q", l)
			}
			if m["app"] != "sous" {
				t.Errorf("attrs lost: %q", l)
			}
			got = append(got, m)
		}
		return got
	}
	o, e := lines(&out), lines(&trouble)
	if len(o) != 2 || o[0]["msg"] != "noise" || o[0]["level"] != "DEBUG" || o[1]["msg"] != "ready" || o[1]["level"] != "INFO" {
		t.Errorf("stdout = %v", o)
	}
	if len(e) != 2 || e[0]["msg"] != "samples not added" || e[0]["level"] != "WARN" ||
		e[1]["msg"] != "server failed" || e[1]["level"] != "ERROR" {
		t.Errorf("stderr = %v", e)
	}
	if g, ok := e[1]["g"].(map[string]any); !ok || g["error"] != "boom" {
		t.Errorf("group lost: %v", e[1])
	}
}

func TestSplitLoggerHonoursLevel(t *testing.T) {
	var out, trouble bytes.Buffer
	level := new(slog.LevelVar)
	level.Set(slog.LevelError)
	log := newSplitLogger(&out, &trouble, level)
	log.Info("ready")
	log.Warn("slow")
	log.Error("failed")
	if out.Len() != 0 || strings.Count(trouble.String(), "\n") != 1 || !strings.Contains(trouble.String(), `"msg":"failed"`) {
		t.Errorf("stdout %q, stderr %q", out.String(), trouble.String())
	}
}
