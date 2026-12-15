import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { LAYOFFS } from "@/lib/layoffs-data";
import { SITE_NAME } from "@/lib/brand";

export const alt = "Pakistan tech and startup layoffs tracker";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function firstYear(): number | null {
  const years = LAYOFFS.map((l) => Number(l.date?.match(/\d{4}/)?.[0])).filter(Boolean);
  return years.length ? Math.min(...years) : null;
}

export default async function Image() {
  const [regular, bold] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/BricolageGrotesque-400.ttf")),
    readFile(join(process.cwd(), "assets/fonts/BricolageGrotesque-700.ttf")),
  ]);
  const since = firstYear();
  const recent = LAYOFFS.slice(0, 4).map((l) => l.company);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f5f4ed",
          padding: "64px 72px",
          fontFamily: "Bricolage",
          color: "#171717",
        }}
      >
        {/* Brand row */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                background: "#171717",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#E4FF70",
                fontSize: 44,
                fontWeight: 700,
              }}
            >
              T.
            </div>
            <div style={{ fontSize: 34, fontWeight: 700 }}>{SITE_NAME}</div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "10px 22px",
              borderRadius: 999,
              border: "2px solid #e5e5e5",
              background: "#ffffff",
              fontSize: 26,
            }}
          >
            <div style={{ width: 14, height: 14, borderRadius: 999, background: "#ef4444" }} />
            layoffs tracker
          </div>
        </div>

        {/* Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
            Pakistan tech &amp; startup layoffs
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 32, color: "#525252" }}>
            <div
              style={{
                display: "flex",
                padding: "6px 18px",
                borderRadius: 12,
                background: "#E4FF70",
                border: "2px solid #b3c953",
                color: "#171717",
                fontWeight: 700,
              }}
            >
              {LAYOFFS.length} events
            </div>
            {since ? `tracked since ${since} · community sourced` : "community sourced"}
          </div>
        </div>

        {/* Recent companies */}
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 26, color: "#737373" }}>
          latest:
          {recent.map((name) => (
            <div
              key={name}
              style={{
                display: "flex",
                padding: "8px 18px",
                borderRadius: 12,
                background: "#ffffff",
                border: "2px solid #e5e5e5",
                color: "#171717",
              }}
            >
              {name}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Bricolage", data: regular, weight: 400, style: "normal" },
        { name: "Bricolage", data: bold, weight: 700, style: "normal" },
      ],
    },
  );
}
