---
name: polli-storyboard
description: Turn any story idea, ad pitch, or short-film concept into a visually consistent multi-panel illustrated storyboard with AI panel artwork, optional voiceover narration, and a self-contained HTML viewer using Pollinations.ai models.
license: MIT
compatibility: Requires Node.js 18+ and either @pollinations/cli (`polli`) authentication or a user-supplied POLLINATIONS_API_KEY.
metadata:
  author: ericbatistasilva
  version: "1.0.0"
  quest: "#20020"
---

# Polli Storyboard Director

Use this skill when the user wants to turn a story pitch, comic idea, explainer video, or short-film concept into a visual multi-panel storyboard with generated artwork and an interactive HTML viewer powered by [pollinations.ai](https://pollinations.ai).

## Workflow

### 1. Plan the Shot List & Style Anchor
Before generating any images, read `references/shot-guide.md` and design a JSON manifest with:
- `title`: Short project title
- `logline`: 1-sentence story premise
- `styleAnchor`: A concise visual style lock repeated across every panel (art medium, color palette, lighting, lens/aspect feel, and recurring character appearance)
- `model`: Pollinations image model (default `"flux"`)
- `width` / `height`: Panel dimensions (default `1280` x `720` for 16:9 cinematic frames)
- `narration`: Optional `{ "enabled": true, "voice": "nova" }` to generate spoken voiceover per panel
- `panels`: Array of 4 to 8 panels, each with:
  - `number`: Panel index (`1..N`)
  - `shotType`: e.g. `"Establishing Wide Shot"`, `"Medium Close-Up"`, `"Over-the-Shoulder"`
  - `cameraMove`: e.g. `"Slow push-in"`, `"Static"`, `"Pan right"`
  - `prompt`: Scene action and subject composition (combined automatically with `styleAnchor`)
  - `caption`: Short action/beat description
  - `dialogue`: Optional spoken line or voiceover narration

### 2. Verify Pollinations Access (BYOP)
Never hardcode an API key. Check that the user is signed in via `@pollinations/cli` (`npx @pollinations/cli auth status`) or has `POLLINATIONS_API_KEY` set in their environment so generation runs against their own Pollinations balance.

### 3. Generate Panels & Build Viewer
Write the manifest to `storyboard.json` and run:

```bash
node scripts/build_storyboard.mjs storyboard.json ./storyboard-out
```

The script:
1. Calls `https://gen.pollinations.ai/image/<encoded-prompt>?model=<model>&width=<w>&height=<h>&seed=<seed>&nologo=true` for each panel and saves `panel-01.jpg`, `panel-02.jpg`, etc.
2. When `narration.enabled` is `true`, calls `POST https://gen.pollinations.ai/v1/audio/speech` for each panel's dialogue/caption and saves `panel-01.mp3`, etc.
3. Compiles a clean, responsive, dark-mode `storyboard.html` viewer with keyboard navigation, play-all narration mode, and print-to-PDF support.

### 4. Review & Deliver
Open or inspect `./storyboard-out/storyboard.html` and report:
- Output folder and `storyboard.html` path
- Number of panels generated and model used
- Any panel that the user may want to regenerate with a tweaked prompt or seed
