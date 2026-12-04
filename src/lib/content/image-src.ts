/**
 * True when an image field holds something renderable: a site path
 * (`/images/...`) or an absolute http(s) URL. Seed and admin data may still
 * hold `TODO(board): …` placeholders, which must never reach an <img>.
 */
export function isImageSrc(value: string | undefined | null): value is string {
  if (!value) return false;
  const v = value.trim();
  return v.startsWith("/") || /^https?:\/\//i.test(v);
}

/**
 * True for an image hosted elsewhere (a link pasted in the admin). Such
 * images are rendered with next/image's `unoptimized`: the optimizer only
 * accepts hosts listed in next.config.ts, and listing every https host would
 * let anyone push arbitrary images through it (and use up the hosting plan's
 * image quota). Site files under /images stay optimized.
 */
export function isExternalImage(src: string): boolean {
  return /^https?:\/\//i.test(src.trim());
}

/** The official JLM logo (from JLM's annual-report site), in /public. */
export const JLM_LOGO_SRC = "/images/brand/jlm-logo.webp";
export const JLM_LOGO_PNG = "/images/brand/jlm-logo.png";
