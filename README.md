# Polli Storyboard — Agent Skill for Illustrated Storyboards

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

**Polli Storyboard** is an open [Agent Skill](https://agentskills.io) built for Pollinations Quest `#20020`. Give your coding agent (Claude Code, Codex, Cursor, Windsurf, or OpenCode) any story pitch, ad concept, or short-film idea — it plans a consistent multi-panel shot list, generates matching panel artwork and optional voiceover narration through the official [`@pollinations/cli`](https://www.npmjs.com/package/@pollinations/cli) (`polli`), and builds a self-contained HTML storyboard viewer.

## Features

- **Standard Agent Skills Format**: Drop-in `SKILL.md` with supporting `references/` and `scripts/`.
- **Visual Style Consistency**: Locks a shared character/palette/lighting anchor across every generated panel.
- **Native Pollinations Sign-In (BYOP)**: The builder script invokes the official `polli` CLI (`polli auth status`, `polli gen image`, `polli gen audio`), so users sign in once with `polli auth login` (or agent-assisted `polli --json auth login --no-browser`) and spend directly from their own Pollinations balance — never pasting API keys.
- **Multi-Modal Output**: Combines Pollinations image generation (`flux` / `black-forest-labs/flux.1-schnell`) with optional TTS voiceover (`polli gen audio`) and compiles an interactive, print-ready `storyboard.html`.

## Install

```bash
# 1. Install the official Pollinations CLI and sign in once
npm i -g @pollinations/cli@latest
polli auth login

# 2. Install this Agent Skill
git clone https://github.com/ericbatistasilva/polli-storyboard-skill.git ~/.agents/skills/polli-storyboard
```

Then ask your agent:

> "Use the polli-storyboard skill to create a 4-panel cyberpunk rain-market storyboard."

## Run the Builder Script Directly

```bash
# Verify Pollinations sign-in (or run `polli auth login` once)
polli auth status

# Build the sample storyboard
node scripts/build_storyboard.mjs examples/sample-manifest.json ./out
```

Open `./out/storyboard.html` in your browser to view, play narration, or print to PDF.

## Repository Layout

- `SKILL.md` — Agent Skill specification and creative workflow
- `references/shot-guide.md` — Cinematography framing, lighting, and character-consistency guide
- `scripts/build_storyboard.mjs` — Zero-dependency Node.js script that invokes `polli` CLI (`gen image` / `gen audio`) and compiles `storyboard.html`
- `examples/sample-manifest.json` — Example 4-panel storyboard manifest
