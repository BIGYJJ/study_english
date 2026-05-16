import esbuild from "esbuild";
import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIST = path.join(ROOT, "dist");

fs.mkdirSync(DIST, { recursive: true });

const files = [
  "UI.jsx", "app/api.js", "app/auth.jsx", "app/router.js", "app/i18n.js",
  "app/pages/LoginPage.jsx", "app/pages/DashboardPage.jsx",
  "app/pages/VocabPage.jsx", "app/pages/VocabReviewPage.jsx", "app/pages/VocabDetailPage.jsx",
  "app/pages/ReadingPage.jsx", "app/pages/ListeningPage.jsx",
  "app/pages/SpeakingPage.jsx", "app/pages/WritingPage.jsx",
  "app/pages/MistakesPage.jsx", "app/pages/StatsPage.jsx",
  "app/pages/SettingsPage.jsx", "app/pages/FavoritesPage.jsx",
  "app/pages/OnboardingModal.jsx", "app/app.jsx",
];

// Transform each file: JSX → JS, replace const with var for redeclaration tolerance
const parts = [];
for (const file of files) {
  const filePath = path.join(ROOT, file);
  if (!fs.existsSync(filePath)) { console.warn(`${file} not found`); continue; }

  const src = fs.readFileSync(filePath, "utf-8");
  const result = await esbuild.transform(src, {
    loader: "jsx",
    jsxFactory: "React.createElement",
    jsxFragment: "React.Fragment",
    target: "es2020",
  });

  // Replace top-level `const` and `let` with `var` to allow redeclaration
  // when concatenated. This preserves function/class hoisting behavior.
  let code = result.code;
  // Also replace `const { ... } = React;` patterns which cause conflicts
  code = code.replace(/^const\s*\{/gm, "var {");
  code = code.replace(/^let\s+/gm, "var ");
  code = code.replace(/^const\s+/gm, "var ");

  parts.push(code);
}

// Bootstrap mount
const bootstrap = `
if (typeof App !== "undefined") {
  var root = document.getElementById("root");
  if (root) ReactDOM.createRoot(root).render(React.createElement(App));
}
`;

const combined =
  "var React = window.React;\nvar ReactDOM = window.ReactDOM;\n" +
  parts.join(";\n") +
  ";\n" +
  bootstrap;

// Minify final output
const minified = await esbuild.transform(combined, {
  loader: "js",
  minify: true,
  target: "es2020",
});

const banner = "/* Lumen v1.0.0 Production Build */\n";
fs.writeFileSync(path.join(DIST, "app.bundle.js"), banner + minified.code);

const sha = (() => {
  try { return execSync("git rev-parse --short HEAD", { cwd: ROOT }).toString().trim(); }
  catch { return "unknown"; }
})();
fs.writeFileSync(path.join(DIST, "build-info.json"), JSON.stringify({ sha, date: new Date().toISOString() }, null, 2));

const size = fs.statSync(path.join(DIST, "app.bundle.js")).size;
console.log(`Build: ${(size / 1024).toFixed(1)} KB, SHA: ${sha}`);
