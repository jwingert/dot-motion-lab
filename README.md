# Dot Motion Lab

A small, self-contained web app for teaching agentic coding with a classic
dot motion psychophysics task. It runs in the browser, records response data,
and plots a simple psychometric curve.

## Quick start

- Open `dot-motion-lab/web/index.html` in a browser.
- Or run a local server:

```bash
cd dot-motion-lab/web
python -m http.server 8000
```

Then open `http://localhost:8000`.

## What it does

- Runs a randomized block of trials across multiple coherence levels.
- Collects reaction time and accuracy for left/right motion judgments.
- Shows a live psychometric plot (accuracy vs. coherence).
- Exports a CSV for analysis.

## Data schema

Each trial is recorded as:

```
trial_index,coherence,direction,response,correct,rt_ms,stim_ms,started_at_iso
```

## File map

- `dot-motion-lab/AGENTS.md` - project-level guidance for the agent.
- `dot-motion-lab/skills/*/SKILL.md` - reusable skills for agentic prompts.
- `dot-motion-lab/web/index.html` - UI and layout.
- `dot-motion-lab/web/styles.css` - visual design.
- `dot-motion-lab/web/app.js` - task logic, rendering, and analysis.
