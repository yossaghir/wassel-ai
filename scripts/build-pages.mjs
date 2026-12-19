import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const apiDir = path.join(root, "src", "app", "api");
const stashDir = path.join(root, ".api_stash_for_export");
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");

function moveDir(src, dest) {
  if (!fs.existsSync(src)) return false;
  fs.renameSync(src, dest);
  return true;
}

let movedApi = false;
try {
  if (fs.existsSync(stashDir)) {
    fs.rmSync(stashDir, { recursive: true, force: true });
  }
  movedApi = moveDir(apiDir, stashDir);

  execSync("npx next build", {
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_EXPORT: "true",
      NEXT_PUBLIC_STATIC_HOST: "true",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  });

  const outDir = path.join(root, "out");
  fs.writeFileSync(path.join(outDir, ".nojekyll"), "", "utf8");

  // Patch manifest.webmanifest and sw.js inside out/ when hosted on a subpath like /wassel-ai
  const prefix = basePath || "";
  const manifestPath = path.join(outDir, "manifest.webmanifest");
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    manifest.start_url = `${prefix}/`;
    manifest.icons = (manifest.icons || []).map((icon) => ({
      ...icon,
      src: `${prefix}/icon.svg`,
    }));
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
  }

  const swPath = path.join(outDir, "sw.js");
  if (fs.existsSync(swPath)) {
    let sw = fs.readFileSync(swPath, "utf8");
    sw = sw.replace(
      'const APP_SHELL = ["/", "/manifest.webmanifest", "/icon.svg"];',
      `const APP_SHELL = ["${prefix}/", "${prefix}/manifest.webmanifest", "${prefix}/icon.svg"];`
    );
    sw = sw.replace('caches.match("/")', `caches.match("${prefix}/")`);
    fs.writeFileSync(swPath, sw, "utf8");
  }

  console.log(`\nStatic GitHub Pages bundle ready in: ${outDir}`);
} finally {
  if (movedApi && fs.existsSync(stashDir)) {
    moveDir(stashDir, apiDir);
  }
}
