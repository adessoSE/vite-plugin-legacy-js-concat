import { defineConfig } from "vite";
import { legacyConcat } from "./src/vite-plugin-legacy-js-concat";

export default defineConfig({
  plugins: [
    legacyConcat({
      files: [
        "test/app/js/config.js",
        "test/app/js/helpers.js",
        "test/app/js/logic.js",
      ],
    }),
  ],
});
