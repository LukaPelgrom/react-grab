import { defineConfig } from "tsup";
// @ts-expect-error -- esbuild-plugin-babel is not typed
import babel from "esbuild-plugin-babel";

export default defineConfig({
  entry: ["./src/index.tsx"],
  format: ["cjs", "esm"],
  dts: true,
  clean: true,
  external: ["solid-js", "solid-js/web", "solid-js/store"],
  // Bundle react-grab source into solid-grab so consumers don't need react-grab
  noExternal: ["react-grab"],
  outDir: "./dist",
  target: "esnext",
  treeshake: true,
  splitting: false,
  loader: {
    ".css": "text",
  },
  esbuildPlugins: [
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    babel({
      filter: /\.(tsx|jsx)$/,
      config: {
        presets: [
          ["@babel/preset-typescript", { onlyRemoveTypeImports: true }],
          "babel-preset-solid",
        ],
      },
    }),
  ],
});
