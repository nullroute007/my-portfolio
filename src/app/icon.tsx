import { ImageResponse } from "next/og";
import { IconArt } from "@/lib/icon-art";

// Google requires a favicon whose size is a multiple of 48px (48, 96, 144, 192...).
export const size = { width: 192, height: 192 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<IconArt size={192} radius={42} />, size);
}