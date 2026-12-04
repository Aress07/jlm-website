/**
 * Target of the no-database rewrite in src/proxy.ts. The admin root layout
 * shows the "prévue en phase 4" explanation in that mode; this page only
 * exists so the rewrite has a route that reads nothing.
 */
export default function AdminUnavailablePage() {
  return null;
}
