# Cinematography & Style Consistency Guide

Use these guidelines when writing `styleAnchor` and per-panel `prompt` fields for `polli-storyboard`.

## 1. Writing a Strong `styleAnchor`
Keep the `styleAnchor` to 18–30 words covering four concrete traits:
- **Medium**: e.g. `hand-inked graphic novel illustration`, `35mm anamorphic cinema still`, `Studio Ghibli watercolor cel art`
- **Character lock**: e.g. `young woman with short silver hair and yellow rain parka`
- **Palette**: e.g. `deep teal shadows, warm amber neon highlights`
- **Lighting**: e.g. `soft overcast twilight, subtle rim light`

## 2. Recommended 4-Panel Story Arc
1. **Panel 1 — Establishing Wide Shot**: Show the world, weather, and protagonist scale.
2. **Panel 2 — Medium Shot (Inciting Detail)**: Introduce the discovery, object, or conflict.
3. **Panel 3 — Close-Up (Emotional Turn)**: Highlight expression, hands, or decisive action.
4. **Panel 4 — Wide / Pull-Back Resolution**: Visual payoff with an open horizon or twist.

## 3. Prompt Hygiene
- Put the **shot type** and **subject action** first, then append `styleAnchor`.
- Avoid putting text/speech bubbles inside the image prompt; keep dialogue in the `dialogue` field so the HTML viewer renders crisp typography underneath each frame.
- Use deterministic numeric seeds (`1001`, `1002`, ...) so individual panels can be tweaked without changing the whole board.
