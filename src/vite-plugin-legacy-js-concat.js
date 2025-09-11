import fs from "fs";
import path from "path";

/**
 * A custom Vite plugin to concatenate legacy, non-module scripts in a specific order.
 * This creates a "virtual" module that can be imported.
 *
 * @param {object} options
 * @param {string[]} options.files - An array of file paths (relative to project root) to concatenate.
 * @returns {import('vite').Plugin}
 */
export function legacyConcat(options) {
  const virtualModuleId = "virtual:legacy-bundle";
  const resolvedVirtualModuleId = "\0" + virtualModuleId;

  const checkFilesExist = (context) => {
    for (const file of options.files) {
      const filePath = path.resolve(process.cwd(), file);
      if (!fs.existsSync(filePath)) {
        const errorMessage = `[@adesso-se/vite-plugin-legacy-js-concat] File not found: ${file}`;
        if (context && context.error) {
          context.error(errorMessage);
        } else {
          throw new Error(errorMessage);
        }
        return false;
      }
    }
    return true;
  };

  return {
    name: "@adesso-se/vite-plugin-legacy-js-concat",

    buildStart() {
      if (checkFilesExist(this)) {
        for (const file of options.files) {
          const filePath = path.resolve(process.cwd(), file);
          this.addWatchFile(filePath);
        }
      }
    },

    handleHotUpdate({ file, server }) {
      if (options.files.some((f) => path.resolve(process.cwd(), f) === file)) {
        const mod = server.moduleGraph.getModuleById(resolvedVirtualModuleId);
        if (mod) {
          server.moduleGraph.invalidateModule(mod);
        }
        server.ws.send({
          type: "full-reload",
          path: "*",
        });
      }
    },

    resolveId(id) {
      if (id === virtualModuleId) {
        return resolvedVirtualModuleId;
      }
    },

    load(id) {
      if (id === resolvedVirtualModuleId) {
        checkFilesExist();

        const concatenatedCode = options.files
          .map((file) => {
            const filePath = path.resolve(process.cwd(), file);

            return fs.readFileSync(filePath, "utf-8");
          })
          .join(";\n");

        return {
          code: concatenatedCode,
          map: null,
        };
      }
    },
  };
}
