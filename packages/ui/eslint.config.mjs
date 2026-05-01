import { config } from "@diff/eslint-config/react-internal";

/** @type {import("eslint").Linter.Config[]} */
export default [
  ...config,
  {
    files: ["src/components/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/features/*/state/*"],
              message:
                "Shared components must not import feature state. Pass data through props or compose in app/features adapters.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/features/**/!(*index).{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/features", "@/features/*", "@/features/**"],
              message:
                "Cross-feature imports belong at feature roots (`features/*/index`) or app composition. Feature internals should use local seams/context.",
            },
          ],
        },
      ],
    },
  },
];
