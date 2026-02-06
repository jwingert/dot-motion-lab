# Skill: experiment-design

Use this skill when creating or modifying the dot motion task logic.

## Goals
- Provide a stable, repeatable task structure.
- Ensure timing and response capture are consistent.
- Keep trial randomization simple and explainable.

## Required task behavior
- Each trial has a fixed stimulus duration (default 1500 ms).
- Direction is randomly left or right with equal probability.
- Coherence levels are sampled evenly from a predefined list.
- A trial ends on response or timeout, whichever comes first.
- Response keys: Left Arrow = "left", Right Arrow = "right".

## Suggested defaults
- Coherence list: [0.1, 0.2, 0.4, 0.8]
- Dots: 250
- Dot speed: 2.0 px per frame at 60 FPS
- Dot radius: 2 px

## Output requirements
- Record all fields in the data schema from `AGENTS.md`.
- Record `response` as "none" on timeout.
