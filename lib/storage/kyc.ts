import "server-only";
import { S3Client } from "@aws-sdk/client-s3";
import { StorageError } from "./database";

export function kycStorage() {
  const {
    KYC_S3_ENDPOINT: endpoint,
    KYC_S3_REGION: region,
    KYC_S3_BUCKET: bucket,
    KYC_S3_ACCESS_KEY_ID: accessKeyId,
    KYC_S3_SECRET_ACCESS_KEY: secretAccessKey,
  } = process.env;
  if (
    !endpoint ||
    !region ||
    !bucket ||
    !accessKeyId ||
    !secretAccessKey ||
    process.env.KYC_STORAGE_COUNTRY !== "UZ"
  )
    throw new StorageError(
      "Identity uploads are not available yet. Please try again later.",
      503,
    );
  if (new URL(endpoint).protocol !== "https:")
    throw new StorageError("Private storage is not configured", 503);
  return {
    bucket,
    client: new S3Client({
      endpoint,
      region,
      forcePathStyle: true,
      credentials: { accessKeyId, secretAccessKey },
      requestChecksumCalculation: "WHEN_REQUIRED",
      responseChecksumValidation: "WHEN_REQUIRED",
    }),
  };
}
