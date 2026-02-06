# Dot Motion Lab - Agent Guide

## Goals
- Teach one-shot, agentic software development with a clear, visual outcome.
- Keep the app simple enough for new Python programmers to follow.
- Emphasize reproducibility and data export for analysis.

## Non-goals
- No heavy frameworks or build systems.
- No backend or database.
- No advanced ML or stats beyond basic accuracy and a simple psychometric curve.

## Stack
- Vanilla HTML/CSS/JS.
- Single-page app that runs in a browser tab.

## UX expectations
- Canvas-based dot motion stimulus at 60 FPS.
- Clear start/reset/export controls.
- Show trial count, accuracy, and a live psychometric plot.

## Data schema
Each trial entry must include:
- `trial_index` (int)
- `coherence` (float, 0-1)
- `direction` ("left" | "right")
- `response` ("left" | "right" | "none")
- `correct` (0 | 1)
- `rt_ms` (int)
- `stim_ms` (int)
- `started_at_iso` (string ISO timestamp)

## Files that should not be renamed
- `dot-motion-lab/web/index.html`
- `dot-motion-lab/web/styles.css`
- `dot-motion-lab/web/app.js`

## Agent behavior
- Keep code readable and teachable for novices.
- Prefer short functions and explicit state names.
- Avoid cleverness; write code that matches how students think.
