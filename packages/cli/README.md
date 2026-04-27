# @diff/cli

Standalone local entrypoint for the diff review tool.

## What works today

- Loads the current repository from git via `@diff/core`
- Supports `--cwd`, positional file filters, `--dry-run`, and `--help`
- Opens a first real native Glimpse window that lists changed files

## Commands

From the repo root:

```sh
bun run --cwd packages/cli dry-run
bun run --cwd packages/cli open
```

Direct invocation also works:

```sh
bun packages/cli/src/index.ts --dry-run
bun packages/cli/src/index.ts
```

## Notes

- The current window is intentionally simple. It proves the end-to-end local
  loop before full diff rendering and host return flows are added.
- Positional file arguments act as a file filter within the current repo.
- `--cwd PATH` lets you point the CLI at another repository or subdirectory.
