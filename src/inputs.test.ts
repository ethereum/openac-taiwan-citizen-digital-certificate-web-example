import { beforeEach, describe, expect, it, vi } from "vitest";

const buildSplitInputs = vi.fn();
vi.mock("openac-rsa-x509", () => ({
  init: vi.fn(async () => undefined),
  build_split_inputs: (...args: unknown[]) => buildSplitInputs(...args),
}));

import { buildInputs, currentTimeUtc } from "./inputs";
import type { CardContext } from "./pipeline";

describe("currentTimeUtc", () => {
  it("formats a date as 12 UTC digits", () => {
    expect(currentTimeUtc(new Date(Date.UTC(2026, 10, 30, 9, 5, 7)))).toBe(
      "261130090507",
    );
  });

  it("accepts the range edges", () => {
    expect(currentTimeUtc(new Date(Date.UTC(2000, 0, 1, 0, 0, 0)))).toBe(
      "000101000000",
    );
    expect(currentTimeUtc(new Date(Date.UTC(2049, 11, 31, 23, 59, 59)))).toBe(
      "491231235959",
    );
  });

  it("rejects years outside 2000..2049", () => {
    expect(() => currentTimeUtc(new Date(Date.UTC(1999, 11, 31)))).toThrow();
    expect(() => currentTimeUtc(new Date(Date.UTC(2050, 0, 1)))).toThrow();
  });
});

describe("buildInputs", () => {
  beforeEach(() => {
    buildSplitInputs.mockReset();
    buildSplitInputs.mockReturnValue({ cert_chain: {}, user_sig: {} });
  });

  it("passes currentTime as the 10th build_split_inputs argument", async () => {
    const card = {
      userCertDer: new Uint8Array(),
      issuerCertDer: new Uint8Array(),
      serialHex: "00",
      kIssuer: 1,
    } as unknown as CardContext;
    await buildInputs({
      card,
      userSignatureB64: "sig",
      appIdBytes: new Uint8Array(),
      smtInputs: null,
      challenge: "42",
    });
    const args = buildSplitInputs.mock.calls[0];
    expect(args).toHaveLength(10);
    expect(args[8]).toBe("42");
    expect(args[9]).toMatch(/^\d{12}$/);
  });
});
