import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

function getR2Client() {
  return new S3Client({
    region: "auto",
    endpoint: `https://${process.env.CLOUDFLARE_R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY!,
    },
  });
}

const CONTENT_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
};

export async function getSlipUploadUrl(userId: string, ext: string) {
  const key = `slips/${userId}/${crypto.randomUUID()}.${ext}`;
  const url = await getSignedUrl(
    getR2Client(),
    new PutObjectCommand({
      Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME!,
      Key: key,
      ContentType: CONTENT_TYPES[ext] ?? "application/octet-stream",
    }),
    { expiresIn: 600 },
  );
  return { url, key };
}

export async function getSlipViewUrl(key: string) {
  return getSignedUrl(
    getR2Client(),
    new GetObjectCommand({
      Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME!,
      Key: key,
    }),
    { expiresIn: 3600 },
  );
}

// Evidence attached to an anonymous layoff report. Uploaded server-side (the
// route has already checked type and size). Viewed by admins via getSlipViewUrl.
export async function putLayoffEvidence(body: Uint8Array, ext: "pdf" | "jpg" | "png") {
  const key = `layoff-reports/${crypto.randomUUID()}.${ext}`;
  await getR2Client().send(
    new PutObjectCommand({
      Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME!,
      Key: key,
      Body: body,
      ContentType: CONTENT_TYPES[ext],
    }),
  );
  return key;
}

export async function getLogoUploadUrl(companyId: string) {
  const key = `logos/${companyId}.svg`;
  const url = await getSignedUrl(
    getR2Client(),
    new PutObjectCommand({
      Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME!,
      Key: key,
      ContentType: "image/svg+xml",
    }),
    { expiresIn: 600 },
  );
  return { url, key };
}
