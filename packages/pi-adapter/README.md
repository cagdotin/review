# @diff/pi-adapter

Pi-specific adapter scaffolding for the diff project.

## Intended role

- Register Pi-facing commands.
- Translate Pi invocation context into a CLI launch request.
- Route the completed review back into Pi in the right format.

## Current state

This package is intentionally thin. It models how Pi should depend on the
shared CLI and core contracts without implementing any Pi APIs yet.
