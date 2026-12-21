import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import designTokens from "./eslint-rules/design-tokens.mjs";

const SANITY_MESSAGE = "Read Sanity content, and take its types, through src/sanity/lib/content.ts.";
const SANITY_IMPORTS = {
  // What the site may use: the content module, the image helpers and the page that shows the Studio.
  regex: [
    "(^|/)sanity/(?!lib/(content|image|image-size|dither-photo)$)",
    "sanity\\.types$",
    "^sanity$",
    "^@sanity/",
    "^next-sanity(?!/studio$)",
  ].join("|"),
  message: SANITY_MESSAGE,
};
const DYNAMIC_SANITY_IMPORT = {
  selector: "ImportExpression[source.value=/sanity/]",
  message: SANITY_MESSAGE,
};
const FETCH_MESSAGE =
  "Components read live data through createLiveData (src/live/use-live-data.ts), and routes call other services with fetchUpstream (src/live/upstream.ts).";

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
    ignores: ["src/sanity/**"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [SANITY_IMPORTS] }],
      "no-restricted-syntax": ["error", DYNAMIC_SANITY_IMPORT],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/live/upstream.ts", "src/live/use-live-data.ts", "src/lib/readme.ts"],
    rules: {
      "no-restricted-globals": ["error", { name: "fetch", message: FETCH_MESSAGE }],
      "no-restricted-properties": [
        "error",
        ...["window", "globalThis", "self"].map((object) => ({ object, property: "fetch", message: FETCH_MESSAGE })),
      ],
    },
  },
  {
    files: ["src/app/api/**/*.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        // Repeated, because this list replaces the one above.
        DYNAMIC_SANITY_IMPORT,
        {
          selector:
            "ExportNamedDeclaration > FunctionDeclaration[id.name='GET'], ExportNamedDeclaration VariableDeclarator[id.name='GET'][init.callee.name!='liveRoute'], ExportSpecifier[exported.name='GET']",
          message: "Export GET as liveRoute(…) (src/live/upstream.ts), so an outage can't fail a deploy.",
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
