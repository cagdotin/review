# @diff/cli

Minimal CLI composition shell scaffolding for the diff project.

## Intended role

- Parse future command-line arguments.
- Coordinate repository loading from `@diff/core`.
- Launch the review UI runtime.
- Return review output to the invoking host.

## Current state

The package only exposes a tiny placeholder entrypoint and shared helpers. It is
deliberately framework-free and does not implement the review flow yet.
