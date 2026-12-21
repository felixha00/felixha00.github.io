import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import designTokens from "./eslint-rules/design-tokens.mjs";

const SANITY_READS = {
  regex: "(^|/)(sanity/)?lib/(client|queries)$",
  message: "Read Sanity content through src/sanity/lib/content.ts.",
};
const LIVE_READS = "Read live data through a hook made with createLiveData (src/live/use-live-data.ts).";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx,js,jsx}"],
    // shadcn components come from upstream and keep their own utilities.
    ignores: ["src/components/ui/**"],
    plugins: { local: { rules: { "design-tokens": designTokens } } },
    rules: { "local/design-tokens": "error" },
  },
  // Where each kind of data comes in, see "Architecture" in README.md.
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/sanity/lib/**"],
    rules: { "no-restricted-imports": ["error", { patterns: [SANITY_READS] }] },
  },
  {
    files: ["src/components/**/*.{ts,tsx}"],
    rules: { "no-restricted-globals": ["error", { name: "fetch", message: LIVE_READS }] },
  },
  {
    files: ["src/app/api/**/*.ts"],
    rules: {
      "no-restricted-globals": [
        "error",
        { name: "fetch", message: "Call other services with fetchUpstream (src/live/upstream.ts)." },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "ExportNamedDeclaration > FunctionDeclaration[id.name='GET'], ExportNamedDeclaration VariableDeclarator[id.name='GET'][init.callee.name!='liveRoute']",
          message: "Make GET with liveRoute (src/live/upstream.ts), so an outage can't fail a deploy.",
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Agent skills from elsewhere.
    ".claude/**",
  ]),
]);

export default eslintConfig;
