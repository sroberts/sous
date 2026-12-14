import { mount } from 'svelte';
import '@fontsource-variable/archivo/wdth.css';
import './styles/tokens.css';
import './styles/base.css';
import App from './App.svelte';

// WebKit pinch-zooms past touch-action and user-scalable=no; its own gesture
// events are the way to stop it (styles/base.css).
for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
  document.addEventListener(type, (e) => e.preventDefault(), { passive: false });
}

mount(App, { target: document.getElementById('app') });

// index.html's theme-color is Sous's own paper. Under an Outpost theme the
// browser's bar takes the masthead's colour instead, so a dark theme doesn't
// sit under a white bar; again when the stylesheet arrives, and when an
// auto theme follows the device into dark or out of it.
function followTheme() {
  if (!getComputedStyle(document.documentElement).getPropertyValue('--op-bg').trim()) return;
  const probe = document.createElement('i');
  probe.style.color = 'var(--ticket)';
  document.body.append(probe);
  const colour = hex(getComputedStyle(probe).color);
  probe.remove();
  if (colour) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colour);
}

// A computed colour as #rrggbb. It is painted and read back rather than
// parsed, because a theme may give oklch(), lab() or lch(), and a computed
// colour stays in the space it was written in.
function hex(c) {
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = c;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  if (!a) return null;
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
}

followTheme();
document.querySelector('link[href="/.outpost/theme.css"]')?.addEventListener('load', followTheme);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', followTheme);
