// Prints docs/handover/guide.html to docs/handover/JLM_Guide_Equipe.pdf (A4, page numbers).
import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";
import path from "node:path";
const dir = path.resolve("docs/handover");
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(path.join(dir, "guide.html")).href);
await page.pdf({
  path: path.join(dir, "JLM_Guide_Equipe.pdf"), format: "A4", printBackground: true,
  displayHeaderFooter: true, headerTemplate: "<span></span>",
  footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#666">Guide JLM · page <span class="pageNumber"></span> / <span class="totalPages"></span></div>',
  margin: { top: "18mm", bottom: "18mm", left: "16mm", right: "16mm" },
});
await browser.close();
console.log("ok");
