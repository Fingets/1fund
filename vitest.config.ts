import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Mirror the tsconfig `paths` alias: "@/*" → repo root.
// rootDir ends with a path separator, so `@/utils/x` → `<root>/utils/x`.
const rootDir = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      {
        find: "server-only",
        replacement: fileURLToPath(
          new URL("./tests/support/server-only.ts", import.meta.url),
        ),
      },
      { find: /^@\//, replacement: rootDir },
    ],
  },
  test: {
    environment: "node",
    include: ["tests/unit/**/*.test.ts"],
  },
});
