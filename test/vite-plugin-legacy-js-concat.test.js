import { describe, it, expect, vi } from "vitest";
import { legacyConcat } from "../src/vite-plugin-legacy-js-concat";
import fs from "fs";
import path from "path";

describe("@adesso_se/vite-plugin-legacy-js-concat", () => {
  const files = [
    "test/app/js/config.js",
    "test/app/js/helpers.js",
    "test/app/js/logic.js",
  ];
  const plugin = legacyConcat({ files });

  it("should have the correct name", () => {
    expect(plugin.name).toBe("@adesso_se/vite-plugin-legacy-js-concat");
  });

  it("should resolve the virtual module id", () => {
    const resolvedId = plugin.resolveId("virtual:legacy-bundle");
    expect(resolvedId).toBe("\0virtual:legacy-bundle");
  });

  it("should not resolve other module ids", () => {
    const resolvedId = plugin.resolveId("some-other-module");
    expect(resolvedId).toBe(undefined);
  });

  it("should load and concatenate files in the correct order", () => {
    const expectedContent = files
      .map((file) =>
        fs.readFileSync(path.resolve(process.cwd(), file), "utf-8")
      )
      .join(";\n");

    const result = plugin.load("\0virtual:legacy-bundle");
    expect(result.code).toBe(expectedContent);
  });

  it("should throw an error if a file is not found", () => {
    const nonExistentFile = "path/to/a/non-existent-file.js";
    const pluginWithInvalidFile = legacyConcat({
      files: ["test/app/js/config.js", nonExistentFile],
    });

    const loadFn = () => pluginWithInvalidFile.load("\0virtual:legacy-bundle");
    expect(loadFn).toThrow(
      `[@adesso_se/vite-plugin-legacy-js-concat] File not found: ${nonExistentFile}`
    );

    const mockContext = {
      error: vi.fn(),
    };

    pluginWithInvalidFile.buildStart.call(mockContext);

    expect(mockContext.error).toHaveBeenCalledWith(
      `[@adesso_se/vite-plugin-legacy-js-concat] File not found: ${nonExistentFile}`
    );
  });
});
