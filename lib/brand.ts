export const SITE_NAME = "Takhleeq";
export const SITE_TAGLINE = "Navigate salary negotiations with confidence";
export const SITE_DESCRIPTION =
  "Verified salary data for the Pakistani tech market. Know what you're worth before your next negotiation.";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** Site-wide share image (app/opengraph-image.png). Pages that set their own
 * openGraph/twitter metadata must include it, or Next drops the image. */
export const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image.png",
  width: 3456,
  height: 1864,
  alt: SITE_NAME,
};
