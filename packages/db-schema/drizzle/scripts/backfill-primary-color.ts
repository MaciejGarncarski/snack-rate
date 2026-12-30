// oxlint-disable no-console
import { and, eq, exists, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { PgBoss } from "pg-boss";

import { snackItemImages, snackItems } from "../../src/schema.ts";

const DRY_RUN = process.argv.includes("--dry-run");
const FORCE = process.argv.includes("--force");

/**
 * Enqueues primary-color detection for snack items that don't have one yet.
 *
 * Detection itself runs in the queue worker (`detectPrimaryColor` queue), so
 * this script only finds candidates and queues jobs — no image decoding here.
 * Pass --force to re-detect colors for every snack with a main image.
 */
async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  const queueDbUrl = process.env.PG_BOSS_DB_URL ?? process.env.PG_BOSS_DB_URL_INTERNAL;

  if (!databaseUrl) {
    console.error("DATABASE_URL is not set. Run with --env-file=.env.*");
    process.exit(1);
  }
  if (!queueDbUrl) {
    console.error("PG_BOSS_DB_URL is not set. Run with --env-file=.env.*");
    process.exit(1);
  }

  const db = drizzle(databaseUrl);

  const hasMainImage = exists(
    db
      .select({ id: snackItemImages.id })
      .from(snackItemImages)
      .where(
        and(
          eq(snackItemImages.snackItemId, snackItems.id),
          eq(snackItemImages.type, "default"),
          isNull(snackItemImages.deletedAt),
        ),
      ),
  );

  const candidates = FORCE
    ? await db
        .select({ id: snackItems.id, slug: snackItems.slug })
        .from(snackItems)
        .where(and(isNull(snackItems.deletedAt), hasMainImage))
    : await db
        .select({ id: snackItems.id, slug: snackItems.slug })
        .from(snackItems)
        .where(
          and(
            isNull(snackItems.deletedAt),
            isNull(snackItems.primaryColor),
            hasMainImage,
          ),
        );

  console.log(
    `Found ${candidates.length} snack_items ${FORCE ? "to re-detect" : "without a primary color"}.`,
  );
  for (const snack of candidates.slice(0, 20)) {
    console.log(`  - ${snack.slug} (${snack.id.slice(0, 8)})`);
  }
  if (candidates.length > 20) {
    console.log(`  ... and ${candidates.length - 20} more`);
  }

  if (candidates.length === 0) {
    console.log("Nothing to backfill.");
    return;
  }

  if (DRY_RUN) {
    console.log("Dry-run: no jobs enqueued. Re-run without --dry-run to apply.");
    return;
  }

  const boss = new PgBoss({ connectionString: queueDbUrl, schema: "pgboss" });
  await boss.start();
  try {
    await boss.createQueue("detectPrimaryColor");
    for (const snack of candidates) {
      await boss.send("detectPrimaryColor", { snackItemId: snack.id });
    }
    console.log(`Enqueued ${candidates.length} detectPrimaryColor jobs.`);
  } finally {
    await boss.stop({ graceful: true, timeout: 30000 });
  }
}

try {
  await main();
  process.exit(0);
} catch (err) {
  console.error("Backfill failed:", err);
  process.exit(1);
}
