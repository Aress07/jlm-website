import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useParams: () => ({ locale: "ar" }),
  usePathname: () => "/ar/projects/iqraa",
  useRouter: () => ({}),
}));

import { localizeHref } from "@/lib/i18n/navigation";

describe("localizeHref", () => {
  it("prefixes app paths with the locale", () => {
    expect(localizeHref("/", "ar")).toBe("/ar");
    expect(localizeHref("/projects", "fr")).toBe("/fr/projects");
    expect(localizeHref("/news/a?x=1#top", "en")).toBe("/en/news/a?x=1#top");
  });

  it("leaves external, protocol-relative, hash and prefixed links alone", () => {
    expect(localizeHref("https://example.org", "fr")).toBe(
      "https://example.org",
    );
    expect(localizeHref("//cdn.example.org/a.js", "fr")).toBe(
      "//cdn.example.org/a.js",
    );
    expect(localizeHref("#main-content", "fr")).toBe("#main-content");
    expect(localizeHref("mailto:a@b.c", "fr")).toBe("mailto:a@b.c");
    expect(localizeHref("/ar/projects", "fr")).toBe("/ar/projects");
    expect(localizeHref("/en", "fr")).toBe("/en");
  });

  it("does not mistake a path that merely starts with a locale code", () => {
    expect(localizeHref("/français", "fr")).toBe("/fr/français");
    expect(localizeHref("/english-courses", "ar")).toBe("/ar/english-courses");
  });
});
