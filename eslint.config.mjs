import { readdirSync } from "node:fs";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Imports go one way: app → features → domain → shared. Features don't import
// each other; what two of them need belongs in `domain/` or `shared/`.
const PARENT_IMPORT = {
  group: ["../*"],
  message: 'Use "@/…" for anything outside this folder.',
};

const layerRule = (...patterns) => ({
  "no-restricted-imports": ["error", { patterns: [PARENT_IMPORT, ...patterns] }],
});

const FEATURES = readdirSync(new URL("./features", import.meta.url), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const featureLayers = FEATURES.map((feature) => ({
  files: [`features/${feature}/**/*.{ts,tsx}`],
  rules: layerRule(
    { group: ["@/app/*"], message: "Features must not import from app/." },
    {
      group: ["@/features/*", `!@/features/${feature}`],
      message: "Features must not import each other. Share through domain/ or shared/.",
    },
  ),
}));

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  { files: ["app/**/*.{ts,tsx}"], rules: layerRule() },
  ...featureLayers,
  {
    files: ["domain/**/*.{ts,tsx}"],
    rules: layerRule(
      { group: ["@/app/*", "@/features/*"], message: "domain/ must not import app/ or features/." },
      {
        group: ["react", "react-dom", "next", "next/*", "@/shared/ui/*", "@/shared/hooks/*"],
        message: "domain/ is pure game logic: no React.",
      },
    ),
  },
  {
    files: ["shared/**/*.{ts,tsx}"],
    rules: layerRule({
      group: ["@/app/*", "@/features/*", "@/domain/*"],
      message: "shared/ must not know about the game or the screens.",
    }),
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
