/**
 * Fills missing `ar` / `en` values in Firestore content from the
 * translations in content/seed/*.json, matched on the French text.
 *
 * Only empty `ar` / `en` values are written: anything an admin already
 * typed is left alone, and a field whose French was changed in the admin
 * (so it no longer matches the seed) is reported, not touched.
 *
 *   tsx --env-file=.env.production.local scripts/translate-content.ts          # dry run
 *   tsx --env-file=.env.production.local scripts/translate-content.ts --apply  # write
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { getAdminDb } from "@/lib/firebase/admin";

type Pair = { ar: string; en: string };
type Json = unknown;

const SEED_DIR = "content/seed";
const COLLECTIONS = [
  "poles",
  "projects",
  "platforms",
  "stats",
  "flagshipActions",
  "campaigns",
  "posts",
  "partners",
];

function isLocalized(
  x: unknown,
): x is Record<string, unknown> & { fr: string } {
  return (
    typeof x === "object" &&
    x !== null &&
    !Array.isArray(x) &&
    typeof (x as { fr?: unknown }).fr === "string"
  );
}

function isEmpty(v: unknown): boolean {
  return typeof v !== "string" || v.trim() === "";
}

function buildDictionary(): Map<string, Pair> {
  const dict = new Map<string, Pair>();
  const walk = (x: Json) => {
    if (Array.isArray(x)) return x.forEach(walk);
    if (typeof x !== "object" || x === null) return;
    if (isLocalized(x)) {
      const { ar, en } = x;
      if (typeof ar === "string" && typeof en === "string" && ar && en) {
        dict.set(x.fr, { ar, en });
      }
      return;
    }
    Object.values(x).forEach(walk);
  };
  for (const file of readdirSync(SEED_DIR)) {
    if (file.endsWith(".json")) {
      walk(JSON.parse(readFileSync(path.join(SEED_DIR, file), "utf8")));
    }
  }
  return dict;
}

async function main() {
  const apply = process.argv.includes("--apply");
  if (process.env.FIRESTORE_EMULATOR_HOST) {
    console.log(`Target: emulator ${process.env.FIRESTORE_EMULATOR_HOST}`);
  } else {
    console.log(`Target: project ${process.env.FIREBASE_ADMIN_PROJECT_ID}`);
  }
  const dict = buildDictionary();
  const db = getAdminDb();
  let filled = 0;
  const unmatched: string[] = [];

  for (const name of COLLECTIONS) {
    const snap = await db.collection(name).get();
    for (const doc of snap.docs) {
      const data = doc.data();
      const changed: Record<string, unknown> = {};
      const fill = (x: Json, where: string): boolean => {
        if (Array.isArray(x)) {
          return x.map((v, i) => fill(v, `${where}[${i}]`)).some(Boolean);
        }
        if (typeof x !== "object" || x === null) return false;
        if (isLocalized(x)) {
          if (x.fr.trim() === "" || (!isEmpty(x.ar) && !isEmpty(x.en))) {
            return false;
          }
          const t = dict.get(x.fr);
          if (!t) {
            unmatched.push(`${where}: ${x.fr.slice(0, 70)}`);
            return false;
          }
          let hit = false;
          if (isEmpty(x.ar)) {
            x.ar = t.ar;
            hit = true;
          }
          if (isEmpty(x.en)) {
            x.en = t.en;
            hit = true;
          }
          if (hit) filled++;
          return hit;
        }
        return Object.entries(x)
          .map(([k, v]) => fill(v, `${where}.${k}`))
          .some(Boolean);
      };
      for (const [field, value] of Object.entries(data)) {
        if (fill(value, `${name}/${doc.id}.${field}`)) changed[field] = value;
      }
      if (Object.keys(changed).length > 0) {
        console.log(`${name}/${doc.id}: ${Object.keys(changed).join(", ")}`);
        if (apply) await doc.ref.update(changed);
      }
    }
  }

  console.log(`\n${filled} field(s) ${apply ? "filled" : "to fill"}.`);
  if (unmatched.length > 0) {
    console.log(
      `\n${unmatched.length} French-only field(s) with no seed translation:`,
    );
    for (const u of unmatched) console.log(`  ${u}`);
  }
  if (!apply) console.log("\nDry run. Pass --apply to write.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
