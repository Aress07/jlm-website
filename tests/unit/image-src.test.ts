import { describe, expect, it } from "vitest";
import { isExternalImage, isImageSrc } from "@/lib/content/image-src";

describe("image sources", () => {
  it("accepts site paths and http(s) links, rejects placeholders", () => {
    expect(isImageSrc("/images/projects/iqraa.webp")).toBe(true);
    expect(isImageSrc("https://example.org/logo.png")).toBe(true);
    expect(isImageSrc("TODO(board): logo")).toBe(false);
    expect(isImageSrc("")).toBe(false);
  });

  it("treats only absolute links as external", () => {
    expect(isExternalImage("https://example.org/logo.png")).toBe(true);
    expect(isExternalImage(" HTTP://example.org/a.jpg")).toBe(true);
    expect(isExternalImage("/images/projects/iqraa.webp")).toBe(false);
  });
});
