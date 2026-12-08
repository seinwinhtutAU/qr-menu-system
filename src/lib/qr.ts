import QRCode from "qrcode";

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function truncateText(text: string, maxLen: number): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxLen) return trimmed;
  return `${trimmed.slice(0, maxLen - 1)}…`;
}

export async function generateLabeledQrSvg({
  url,
  title,
  subtitle = "",
}: {
  url: string;
  title: string;
  subtitle?: string;
}): Promise<string> {
  const rawSvg = await QRCode.toString(url, {
    type: "svg",
    margin: 1,
    color: {
      dark: "#163A2B",
      light: "#FFFFFF",
    },
  });

  const viewBoxMatch = rawSvg.match(/viewBox="([^"]+)"/);
  const viewBox = viewBoxMatch ? viewBoxMatch[1] : "0 0 33 33";
  const innerContent = rawSvg
    .replace(/^<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "");

  const safeTitle = escapeXml(truncateText(title, 28));
  const safeSubtitle = escapeXml(truncateText(subtitle, 38));

  const cardWidth = 320;
  const cardHeight = subtitle ? 372 : 350;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${cardWidth}" height="${cardHeight}" viewBox="0 0 ${cardWidth} ${cardHeight}">
  <rect width="${cardWidth}" height="${cardHeight}" rx="20" fill="#FFFFFF" />
  <rect x="0.5" y="0.5" width="${cardWidth - 1}" height="${cardHeight - 1}" rx="19.5" fill="none" stroke="#E7ECE9" />
  <svg x="32" y="22" width="256" height="256" viewBox="${viewBox}" shape-rendering="crispEdges">
    ${innerContent}
  </svg>
  <line x1="24" y1="294" x2="${cardWidth - 24}" y2="294" stroke="#E7ECE9" stroke-width="1" />
  <text x="${cardWidth / 2}" y="324" text-anchor="middle" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="18" font-weight="700" fill="#163A2B">${safeTitle}</text>
  ${
    safeSubtitle
      ? `<text x="${cardWidth / 2}" y="348" text-anchor="middle" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" font-size="13" font-weight="500" fill="#5A6560">${safeSubtitle}</text>`
      : ""
  }
</svg>`;
}
