// Plugin de Bun para Vanilla Extract. Cada *.css.ts se procesa en Node (ve-process.mjs) y el bundler
// recibe un módulo JS con los nombres de clase más un CSS virtual por archivo.
import type { BunPlugin } from "bun";

export const vanillaExtract = (): BunPlugin => {
  const css = new Map<string, string>();
  return {
    name: "vanilla-extract",
    setup(build) {
      build.onLoad({ filter: /\.css\.ts$/ }, async ({ path }) => {
        const proc = Bun.spawn(["node", "scripts/build/ve-process.mjs", path], { stdout: "pipe", stderr: "pipe", env: process.env });
        const [out, err] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text()]);
        if (await proc.exited) throw new Error(`Vanilla Extract falló en ${path}\n${err}`);
        const { js, css: files } = JSON.parse(out);
        for (const [name, source] of Object.entries(files)) css.set(name, source as string);
        return { contents: js, loader: "js" };
      });
      build.onResolve({ filter: /\.vanilla\.css$/ }, ({ path }) => ({ path, namespace: "ve" }));
      build.onLoad({ filter: /.*/, namespace: "ve" }, ({ path }) => ({ contents: css.get(path) ?? "", loader: "css" }));
    },
  };
};
