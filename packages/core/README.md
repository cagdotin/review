# @diff/core

Host-agnostic review engine scaffolding for the diff project.

## Scope

- Shared review session and review result models.
- Contracts between the runtime shell, UI, and host adapters.
- Repository loading interfaces for future git-backed review data.

## Non-goals

- No UI code.
- No Pi-specific behavior.
- No windowing or CLI wiring.

This package intentionally contains placeholders only. It defines the seams that
future implementations can fill in without coupling the rest of the system to a
specific host.
