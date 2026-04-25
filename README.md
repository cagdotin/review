# diff

Native diff review tooling with a standalone CLI, a reusable React UI package,
and thin host adapters.

## Workspace shape

- `apps/web`: the landing page and future install/docs surface
- `packages/core`: host-agnostic review engine contracts and shared logic
- `packages/ui`: reusable review UI components and app shell
- `packages/cli`: the standalone composition layer and main debug entrypoint
- `packages/pi-adapter`: Pi integration that delegates into the CLI
- `packages/eslint-config`: shared ESLint presets
- `packages/typescript-config`: shared TypeScript presets

## Scripts

```sh
bun run dev
bun run build
bun run lint
bun run check-types
```

Use Turbo filters when you want to target a specific workspace:

```sh
bun exec turbo run dev --filter=web
bun exec turbo run check-types --filter=@diff/core
```

## Notes

- The review product is centered around the standalone CLI, not the Pi adapter.
- `apps/web` is a landing page, not the primary development surface.
- The repo started from a Turbo starter, but the package layout is now aligned
  around the review tool itself.
