# @diff/ui

Shared React UI primitives for the diff review experience.

## Responsibilities

- Provide reusable review-oriented components that can be shared by the CLI shell, Pi adapter surfaces, and future integrations.
- Expose a small set of stable UI types and layout primitives that higher-level packages can compose.
- Stay friendly to a shadcn-style component architecture by keeping components small, class-driven, and easy to wrap.

## Boundaries

- This package does not fetch git data, talk to Pi, open windows, or manage review persistence.
- This package does not own application routing, browser bootstrapping, or host-specific message bridges.
- This package should stay reusable across hosts and runtimes, with state passed in from callers.

## Current Scaffold

The package currently exposes a lightweight review shell, section container, status badge, and empty state. These are placeholders for the future shared review UI and intentionally avoid product-specific behavior.
