import { snackItemImages, snackItems } from "@snack-rate/db-schema/schema";
import { and, asc, eq, isNull } from "drizzle-orm";
import pino from "pino";

import { extractPrimaryColor } from "./color-extractor.ts";
import { db } from "./db.ts";
import { downloadObject } from "./s3.ts";

const logger = pino({ name: "primary-color" });

interface PrimaryColorJob {
  snackItemId: string;
}

/**
 * Detects the dominant color of a snack's main image and stores it on the
 * snack item. Snacks without a usable image keep `primary_color = NULL`;
 * the UI renders a default gray until a color is detected.
 */
export async function handleDetectPrimaryColor(
  job: PrimaryColorJob,
): Promise<{ primaryColor: string | null }> {
  const [mainImage] = await db
    .select({ storageKey: snackItemImages.storageKey })
    .from(snackItemImages)
    .where(
      and(
        eq(snackItemImages.snackItemId, job.snackItemId),
        eq(snackItemImages.type, "default"),
        isNull(snackItemImages.deletedAt),
      ),
    )
    .orderBy(asc(snackItemImages.sortOrder))
    .limit(1);

  if (!mainImage) {
    logger.warn({ snackItemId: job.snackItemId }, "no main image, clearing primary color");
    await db
      .update(snackItems)
      .set({ primaryColor: null, updatedAt: new Date() })
      .where(eq(snackItems.id, job.snackItemId));
    return { primaryColor: null };
  }

  let imageBuffer: Buffer;
  try {
    imageBuffer = await downloadObject(mainImage.storageKey);
  } catch (err) {
    // A missing object will never appear by retrying; transient S3/network
    // errors still throw so pg-boss retries the job.
    if (err instanceof Error && err.name === "NoSuchKey") {
      logger.warn(
        { snackItemId: job.snackItemId, storageKey: mainImage.storageKey },
        "main image file missing from storage",
      );
      return { primaryColor: null };
    }
    throw err;
  }
  const primaryColor = await extractPrimaryColor(imageBuffer);

  if (!primaryColor) {
    logger.warn({ snackItemId: job.snackItemId }, "no color swatch extracted");
    return { primaryColor: null };
  }

  await db
    .update(snackItems)
    .set({ primaryColor, updatedAt: new Date() })
    .where(eq(snackItems.id, job.snackItemId));

  logger.info({ snackItemId: job.snackItemId, primaryColor }, "primary color detected");
  return { primaryColor };
}
