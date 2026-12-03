---
name: polli-storyboard
description: Turn any story idea, ad pitch, or short-film concept into a visually consistent multi-panel illustrated storyboard with AI panel artwork, optional voiceover narration, and a self-contained HTML viewer using the official Pollinations CLI (polli).
license: MIT
compatibility: Requires Node.js 18+ and the official @pollinations/cli (`polli`) signed in via Pollinations device-flow authentication.
allowed-tools: Bash(polli *) Bash(node *)
metadata:
  author: ericbatistasilva
  version: "1.1.0"
  quest: "#20020"
---

# Polli Storyboard Director

Use this skill when the user wants to turn a story pitch, comic idea, explainer video, or short-film concept into a visual multi-panel storyboard with generated artwork and an interactive HTML viewer powered by [pollinations.ai](https://pollinations.ai).

## Workflow

### 1. Sign In with Pollinations (BYOP via `polli` CLI)
Never ask the user to paste an API key. Ensure the official `@pollinations/cli` is available and signed in:

```bash
polli auth status
```

If not signed in, run agent-assisted device-flow login so the user approves access in their browser and spends from their own Pollinations balance:

```bash
polli --json auth login --no-browser
```

Show the user the verification URL and user code from stderr until login completes with `{"authenticated":true}`.

### 2. Plan the Shot List & Style Anchor
Read `references/shot-guide.md` and design a JSON manifest (`storyboard.json`) with:
- `title`: Short project title
- `logline`: 1-sentence story premise
- `styleAnchor`: A concise visual style lock repeated across every panel (art medium, color palette, lighting, lens/aspect feel, and recurring character appearance)
- `model`: Pollinations image model (default `"flux"`)
- `width` / `height`: Panel dimensions (default `1280` x `720` for 16:9 cinematic frames)
- `narration`: Optional `{ "enabled": true, "voice": "nova" }` to generate spoken voiceover per panel via `polli gen audio`
- `panels`: Array of 4 to 8 panels, each with `number`, `shotType`, `cameraMove`, `prompt`, `caption`, and optional `dialogue`

### 3. Generate Panels & Build Viewer
Run the builder script, which verifies `polli auth status` and invokes `polli gen image` (and `polli gen audio` when narration is enabled) directly:

```bash
node scripts/build_storyboard.mjs storyboard.json ./storyboard-out
```

### 4. Review & Deliver
Inspect `./storyboard-out/storyboard.html` and report:
- Output folder and `storyboard.html` path
- Number of panels generated and model used
- Any panel the user may want to regenerate with a tweaked prompt or seed
