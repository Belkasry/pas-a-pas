import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  const svg = readFileSync(join(process.cwd(), "app/icon.svg"), "utf8").replace('rx="24"', 'rx="0"');
  return new ImageResponse(<img alt="" width={180} height={180} src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`} />, size);
}
