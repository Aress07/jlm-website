/**
 * QR codes for the launch kit (T4.7), pointing to the digital ID card.
 * Usage: node scripts/make-qr.mjs [siteUrl]
 * Writes docs/launch-kit/qr-id-card.svg (print) and .png (1024 px, social).
 * Regenerate whenever the site address changes (e.g. a domain is bought).
 */
import QRCode from "qrcode";

const site = (process.argv[2] ?? "https://jlm-website-lilac.vercel.app").replace(/\/$/, "");
const target = `${site}/fr/id`;
const options = {
  errorCorrectionLevel: "M",
  margin: 2,
  color: { dark: "#282830", light: "#ffffff" },
};

await QRCode.toFile("docs/launch-kit/qr-id-card.svg", target, { ...options, type: "svg" });
await QRCode.toFile("docs/launch-kit/qr-id-card.png", target, { ...options, type: "png", width: 1024 });
console.log(`QR codes for ${target} written to docs/launch-kit/`);
