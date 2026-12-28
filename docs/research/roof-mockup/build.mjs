/** Builds the one-file roof mock-up. Usage: node docs/research/roof-mockup/build.mjs <node_modules path> */
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const modules = resolve(process.argv[2] ?? "node_modules");
// rolldown comes with vitest / vite, so nothing new is installed.
const { rolldown } = await import(pathToFileURL(createRequire(resolve(modules, "x.js")).resolve("rolldown")).href);
const bundle = await rolldown({
  input: resolve(here, "mockup.src.js"),
  resolve: { alias: { "three/examples": resolve(modules, "three/examples"), three: resolve(modules, "three/build/three.module.js") } },
});
const { output } = await bundle.generate({ format: "iife", minify: true });
await bundle.close();
const js = `/*! three.js, MIT License, Copyright 2010-2026 Three.js Authors */\n${output[0].code}`.replaceAll("</script", "<\\/script");
const page = readFileSync(resolve(here, "page.html"), "utf8").replace("/*APP*/", () => js);
writeFileSync(resolve(here, "2026-12-27-R16-macheta-acoperisuri.html"), page);
console.log(`${Math.round(page.length / 1024)} KB`);
