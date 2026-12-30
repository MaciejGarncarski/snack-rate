import { logger } from "#/observability/logger/logger";
import { send } from "#/server/lib/queue.server";

/**
 * Queues dominant-color detection for a snack's main image.
 *
 * Detection is eventual: the UI shows a default gray until the worker writes
 * `primary_color`, so a failed enqueue must never fail the request that
 * triggered it — the backfill script can re-queue NULL colors later.
 */
export async function enqueuePrimaryColorDetection(snackItemId: string): Promise<void> {
  try {
    await send("detectPrimaryColor", { snackItemId });
  } catch (err) {
    logger.error({ err, snackItemId }, "Failed to enqueue primary color detection");
  }
}
