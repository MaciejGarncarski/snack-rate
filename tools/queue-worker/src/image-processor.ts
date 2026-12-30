import { PutObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";

import { bucket, downloadObject, s3 } from "./s3.ts";
const THUMB_WIDTH = 300;

interface ImageJob {
  key: string;
}

export async function handleImageProcessing(job: ImageJob): Promise<{ thumbnailKey: string }> {
  const buffer = await downloadObject(job.key);

  const thumbnail = await sharp(buffer).resize(THUMB_WIDTH).webp({ quality: 80 }).toBuffer();

  const thumbnailKey = `thumbnails/${job.key}`.replace(/\.\w+$/u, ".webp");

  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: thumbnailKey,
      Body: thumbnail,
      ContentType: "image/webp",
    }),
  );

  return { thumbnailKey };
}
