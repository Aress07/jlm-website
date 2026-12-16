/**
 * Builds .env.production.local (git-ignored) from the downloaded Firebase
 * service-account JSON and the web config. Never prints a secret.
 * Usage: node scripts/make-prod-env.mjs <service-account.json> <CREDENTIALS.md>
 * Reads REVALIDATE_SECRET and the public web config from CREDENTIALS.md.
 */
import { readFileSync, writeFileSync } from "node:fs";

const [keyPath, credPath] = process.argv.slice(2);
if (!keyPath || !credPath) {
  console.error("Usage: node scripts/make-prod-env.mjs <key.json> <CREDENTIALS.md>");
  process.exit(1);
}
const key = JSON.parse(readFileSync(keyPath, "utf8"));
const cred = readFileSync(credPath, "utf8");
const pick = (name) => {
  const m = cred.match(new RegExp(`^- ${name}: (\\S+)`, "m"));
  if (!m) throw new Error(`Missing "${name}" in credentials file`);
  return m[1];
};
const lines = [
  `NEXT_PUBLIC_SITE_URL=https://jlm-website-lilac.vercel.app`,
  `NEXT_PUBLIC_FIREBASE_API_KEY=${pick("apiKey")}`,
  `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=${pick("authDomain")}`,
  `NEXT_PUBLIC_FIREBASE_PROJECT_ID=${pick("projectId")}`,
  `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=${pick("storageBucket")}`,
  `NEXT_PUBLIC_FIREBASE_APP_ID=${pick("appId")}`,
  `FIREBASE_ADMIN_PROJECT_ID=${key.project_id}`,
  `FIREBASE_ADMIN_CLIENT_EMAIL=${key.client_email}`,
  `FIREBASE_ADMIN_PRIVATE_KEY="${key.private_key.replace(/\n/g, "\\n")}"`,
  `REVALIDATE_SECRET=${pick("REVALIDATE_SECRET")}`,
  `PLEDGE_MIN_AMOUNT_MAD=10`,
  `PLEDGE_MAX_AMOUNT_MAD=50000`,
];
writeFileSync(".env.production.local", lines.join("\n") + "\n", { mode: 0o600 });
console.log("Wrote .env.production.local (values not shown)");
