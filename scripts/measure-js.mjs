/**
 * JS budget check (master plan 7.11: 150 KB gzipped per page). Counts the
 * scripts a real browser downloads before the `load` event, i.e. what the
 * page itself needs. Next's link prefetching starts after load and is not
 * counted; neither are `nomodule` polyfills, which modern browsers skip.
 *
 * Usage: pnpm build && pnpm start, then `pnpm measure:js [baseUrl]`.
 * Exits with 1 when a page is over budget.
 */
import { chromium } from "@playwright/test";
import zlib from "node:zlib";

const BUDGET_KB = 150;
const base = process.argv[2] ?? "http://localhost:3000";
const paths = [
  "fr",
  "ar",
  "en",
  "fr/about",
  "fr/projects",
  "fr/projects/iqraa",
  "fr/poles/solidarity",
  "fr/platforms",
  "fr/news",
  "fr/impact",
  "fr/donate",
  "fr/donate/ramadan-2027",
  "fr/contact",
  "fr/join",
  "fr/partners",
  "fr/id",
];

const browser = await chromium.launch();
let over = 0;
for (const path of paths) {
  const page = await browser.newPage();
  const urls = new Set();
  let loaded = false;
  page.on("load", () => (loaded = true));
  page.on("request", (req) => {
    if (
      !loaded &&
      req.resourceType() === "script" &&
      req.url().startsWith(base)
    ) {
      urls.add(req.url());
    }
  });
  const res = await page.goto(`${base}/${path}`, { waitUntil: "load" });
  let gz = 0;
  for (const url of urls) {
    gz += zlib.gzipSync(
      Buffer.from(await (await fetch(url)).arrayBuffer()),
    ).length;
  }
  const kb = gz / 1024;
  if (kb > BUDGET_KB) over++;
  console.log(
    `/${path.padEnd(24)} ${String(res?.status()).padEnd(4)} ${kb.toFixed(1).padStart(6)} KB gz${kb > BUDGET_KB ? "  OVER BUDGET" : ""}`,
  );
  await page.close();
}
await browser.close();
console.log(
  over
    ? `\n${over} page(s) over ${BUDGET_KB} KB`
    : `\nAll pages within ${BUDGET_KB} KB`,
);
process.exit(over ? 1 : 0);
