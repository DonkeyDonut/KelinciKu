// Builds dist/index.html: bundles src/main.js with esbuild and inlines it, plus src/styles.css,
// into the src/index.html template. The result is one self-contained HTML file.
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const watch = process.argv.includes("--watch");

async function run() {
  const result = await build({
    entryPoints: ["src/main.js"],
    bundle: true,
    format: "iife",
    target: "es2019",
    write: false,
    charset: "utf8",
    legalComments: "none"
  });
  const js = result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
  const css = await readFile("src/styles.css", "utf8");
  const tpl = await readFile("src/index.html", "utf8");
  const html = tpl.replace("/* @inject styles.css */", () => css.trimEnd()).replace("/* @inject bundle */", () => js.trimEnd());
  await mkdir("dist", { recursive: true });
  await writeFile("dist/index.html", html);
  console.log(`dist/index.html  ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
}

await run();

if (watch) {
  const { watch: fsWatch } = await import("node:fs");
  let timer = null;
  console.log("Watching src/ for changes...");
  fsWatch("src", { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => run().catch((e) => console.error(e.message)), 100);
  });
}
