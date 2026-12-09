// Evalúa un *.css.ts de Vanilla Extract en Node (su evaluador usa require() y no funciona dentro de Bun)
// y escribe en stdout JSON { js, css }. Lo invoca scripts/build/ve-plugin.ts.
import { compile, processVanillaFile } from "@vanilla-extract/integration";

const filePath = process.argv[2];
const css = {};
const { source } = await compile({ filePath, cwd: process.cwd() });
const js = await processVanillaFile({
  source, filePath, identOption: process.env.NODE_ENV === "production" ? "short" : "debug",
  serializeVirtualCssPath: ({ fileName, source }) => { css[fileName] = source; return `import "${fileName}";`; },
});
process.stdout.write(JSON.stringify({ js, css }));
