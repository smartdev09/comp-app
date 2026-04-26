import type { NextConfig } from "next";

const r2PublicUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;
const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [];

if (r2PublicUrl) {
  try {
    const { hostname } = new URL(r2PublicUrl);
    remotePatterns.push({ protocol: "https", hostname });
  } catch {
    // malformed URL — skip; next/image will reject external images at runtime
  }
}

const nextConfig: NextConfig = {
  images: { remotePatterns },
};

export default nextConfig;
