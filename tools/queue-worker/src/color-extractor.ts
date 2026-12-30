import { Vibrant } from "node-vibrant/node";
import sharp from "sharp";

const SAMPLE_SIZE_PX = 128;

const SWATCH_PRIORITY = ["Vibrant", "Muted", "LightVibrant", "DarkVibrant", "LightMuted", "DarkMuted"] as const;

/**
 * Extracts the dominant color of an image as a `#rrggbb` hex string.
 *
 * Uploaded product images are WebP, which node-vibrant's decoder cannot read,
 * so the image is first downscaled to a small PNG with sharp.
 * Returns null when no swatch passes vibrant's filters.
 */
export async function extractPrimaryColor(imageBuffer: Buffer): Promise<string | null> {
  const sample = await sharp(imageBuffer)
    .resize(SAMPLE_SIZE_PX, SAMPLE_SIZE_PX, { fit: "inside" })
    .png()
    .toBuffer();

  const palette = await Vibrant.from(sample).getPalette();

  for (const swatchName of SWATCH_PRIORITY) {
    const swatch = palette[swatchName];
    if (swatch) {
      return swatch.hex;
    }
  }

  return null;
}
