import { test, expect, type Page } from "@playwright/test";

/** All JSON-LD blocks on the page, parsed. */
async function jsonLdBlocks(page: Page): Promise<Record<string, unknown>[]> {
  const raw = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  return raw.map((text) => JSON.parse(text) as Record<string, unknown>);
}

type Crumb = { position: number; name: string; item: string };

/**
 * BreadcrumbList on detail pages (master plan 7.12). Uses seed content that
 * exists in every environment: a project, a pôle and the demo campaign.
 */
const pages = [
  { path: "/fr/projects/iqraa", depth: 3, last: "/fr/projects/iqraa" },
  { path: "/ar/projects/iqraa", depth: 3, last: "/ar/projects/iqraa" },
  { path: "/fr/poles/solidarity", depth: 2, last: "/fr/poles/solidarity" },
  {
    path: "/fr/donate/ramadan-2027",
    depth: 3,
    last: "/fr/donate/ramadan-2027",
  },
];

for (const { path, depth, last } of pages) {
  test(`breadcrumb structured data on ${path}`, async ({ page }) => {
    await page.goto(path);
    const crumbs = (await jsonLdBlocks(page)).find(
      (b) => b["@type"] === "BreadcrumbList",
    );
    expect(crumbs, "BreadcrumbList present").toBeTruthy();
    const items = crumbs!.itemListElement as Crumb[];
    expect(items).toHaveLength(depth);
    expect(items.map((i) => i.position)).toEqual(
      Array.from({ length: depth }, (_, i) => i + 1),
    );
    expect(new URL(items[0].item).pathname).toBe(`/${path.split("/")[1]}`);
    expect(new URL(items[depth - 1].item).pathname).toBe(last);
    for (const item of items) expect(item.name.length).toBeGreaterThan(0);
  });
}
