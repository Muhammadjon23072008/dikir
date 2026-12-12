import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";

/** Writes dist/sw.js with the list of built files and a version that changes when any of them does. */
export function serviceWorkerPlugin(): Plugin {
  let outDir = "dist";
  return {
    name: "dikir-service-worker",
    apply: "build",
    configResolved(config) {
      outDir = join(config.root, config.build.outDir);
    },
    closeBundle() {
      const template = readFileSync(join(import.meta.dirname, "sw.template.js"), "utf8");
      const files = readdirSync(outDir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name !== "sw.js" && !entry.name.startsWith("."))
        .map((entry) => join(entry.parentPath, entry.name).slice(outDir.length + 1).replaceAll("\\", "/"))
        .sort();
      const hash = createHash("sha256").update(template);
      for (const file of files) hash.update(file).update(readFileSync(join(outDir, file)));
      writeFileSync(
        join(outDir, "sw.js"),
        template
          .replace("__VERSION__", hash.digest("hex").slice(0, 12))
          .replace("__FILES__", JSON.stringify(files.map((file) => `./${file}`), null, 2)),
      );
    },
  };
}
