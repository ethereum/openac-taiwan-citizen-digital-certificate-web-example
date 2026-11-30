// Every place that names the zkID release must read it from zkid-release.json.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import release from "../zkid-release.json";
import { KEYS_RELEASE_API } from "./manifest";

const ROOT = resolve(__dirname, "..");
const read = (p: string) => readFileSync(resolve(ROOT, p), "utf8");
const CONSUMERS = [
  "api/keys/[...path].ts",
  "vite.config.ts",
  "scripts/fetch-assets.mjs",
  "src/manifest.ts",
];

describe("zkID release tag", () => {
  it("pins the v2.0.0 release", () => {
    expect(release.tag).toBe("RSA-X.509-Cert-v2.0.0");
  });

  it("is the tag in the manifest API url", () => {
    expect(KEYS_RELEASE_API.endsWith(`/tags/${release.tag}`)).toBe(true);
  });

  it.each(CONSUMERS)("%s reads the tag from zkid-release.json", (file) => {
    const src = read(file);
    expect(src).toContain("zkid-release.json");
    expect(src).not.toMatch(/RSA-X\.509-Cert-/);
  });
});
