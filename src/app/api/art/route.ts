import { NextRequest } from "next/server";

function sanitizeColor(hex: string | null, fallback: string): string {
  if (!hex) return fallback;
  return /^#[0-9a-fA-F]{3,8}$/.test(hex) ? hex : fallback;
}

function escapeXml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const brand = escapeXml((searchParams.get("brand") || "THINH SHOP").slice(0, 18));
  const primary = sanitizeColor(searchParams.get("primary"), "#111827");
  const accent = sanitizeColor(searchParams.get("accent"), "#ef4444");
  const sole = escapeXml((searchParams.get("sole") || "TF").slice(0, 6));
  const label = escapeXml((searchParams.get("label") || "PRO EDITION").slice(0, 22));

  const isLightPrimary =
    primary.toLowerCase().startsWith("#f") || primary.toLowerCase().startsWith("#e");
  const strokeColor = isLightPrimary ? "#1e293b" : "#f8fafc";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 480" width="600" height="480">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#e2e8f0"/>
    </linearGradient>
    <linearGradient id="shoeGrad" x1="0%" y1="0%" x2="100%" y2="85%">
      <stop offset="0%" stop-color="${primary}"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="18" stdDeviation="14" flood-color="#0f172a" flood-opacity="0.22"/>
    </filter>
  </defs>
  <rect width="600" height="480" fill="url(#bg)"/>
  <circle cx="480" cy="110" r="160" fill="${accent}" opacity="0.12"/>
  <circle cx="120" cy="390" r="130" fill="${primary}" opacity="0.08"/>
  <text x="36" y="54" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="800" letter-spacing="3" fill="#0f172a" opacity="0.78">${brand}</text>
  <rect x="498" y="28" width="68" height="32" rx="6" fill="#0f172a"/>
  <text x="532" y="50" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" fill="${accent}">${sole}</text>

  <g filter="url(#shadow)" transform="translate(55, 115) rotate(-8 245 140)">
    <path d="M40,185 C35,140 55,95 95,88 L155,78 C178,74 195,98 220,104 C275,118 355,112 425,135 C462,147 485,172 480,196 C475,216 440,224 385,225 L95,225 C58,225 43,208 40,185 Z" fill="url(#shoeGrad)" stroke="${strokeColor}" stroke-width="2.5" stroke-opacity="0.28"/>
    <path d="M52,208 L472,202 C466,220 432,228 380,228 L92,228 C66,228 54,218 52,208 Z" fill="${accent}"/>
    <path d="M165,122 C230,136 310,138 405,155 C350,170 250,174 155,158 Z" fill="${accent}" opacity="0.92"/>
    <path d="M185,88 L228,105 M208,95 L252,110 M232,102 L276,115" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
    <g fill="#1e293b">
      <rect x="85" y="226" width="14" height="10" rx="3"/>
      <rect x="125" y="226" width="14" height="10" rx="3"/>
      <rect x="165" y="226" width="14" height="10" rx="3"/>
      <rect x="295" y="225" width="14" height="10" rx="3"/>
      <rect x="338" y="224" width="14" height="10" rx="3"/>
      <rect x="382" y="222" width="14" height="10" rx="3"/>
      <rect x="424" y="218" width="14" height="10" rx="3"/>
    </g>
  </g>

  <text x="300" y="438" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="800" letter-spacing="2.5" fill="#334155">${label}</text>
</svg>`;

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
