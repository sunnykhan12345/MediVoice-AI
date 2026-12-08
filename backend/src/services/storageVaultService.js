import crypto from "node:crypto";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import {
  deleteFromCloudinary,
  uploadBufferToCloudinary,
} from "../config/cloudinary.js";
import {
  env,
  hasCloudinaryConfig,
  hasS3Config,
} from "../config/environment.js";
import { decryptBuffer, encryptBuffer } from "../utils/encryption.js";

const memoryVault = new Map();

function buildS3Client() {
  return new S3Client({
    region: env.s3.region,
    ...(env.s3.endpoint ? { endpoint: env.s3.endpoint } : {}),
    forcePathStyle: env.s3.forcePathStyle,
    credentials: {
      accessKeyId: env.s3.accessKeyId,
      secretAccessKey: env.s3.secretAccessKey,
    },
  });
}

export function getActiveStorageProvider() {
  if (hasS3Config()) return "s3";
  if (hasCloudinaryConfig()) return "cloudinary";
  return "memory";
}

export async function uploadEncryptedFile(
  plainBuffer,
  { category = "documents", originalName = "file.bin", mimeType = "application/octet-stream" } = {}
) {
  const { algorithm, iv, authTag, sha256, encryptedBuffer } =
    encryptBuffer(plainBuffer);

  const objectId = `${category}-${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
  const provider = getActiveStorageProvider();

  if (provider === "s3") {
    const client = buildS3Client();
    const key = `${env.cloudinary.uploadFolder}/${category}/${objectId}.enc`;
    await client.send(
      new PutObjectCommand({
        Bucket: env.s3.bucket,
        Key: key,
        Body: encryptedBuffer,
        ContentType: "application/octet-stream",
        Metadata: {
          "original-mime": mimeType,
          "encryption-alg": algorithm,
          sha256,
        },
      })
    );

    return {
      storageProvider: "s3",
      objectKey: key,
      encryptedUrl: `s3://${env.s3.bucket}/${key}`,
      mimeType,
      originalName,
      sizeBytes: plainBuffer.length,
      encryption: { algorithm, iv, authTag, sha256 },
    };
  }

  if (provider === "cloudinary") {
    const uploaded = await uploadBufferToCloudinary(encryptedBuffer, {
      folder: `${env.cloudinary.uploadFolder}/vault/${category}`,
      resourceType: "raw",
      publicId: `${objectId}.enc`,
    });

    return {
      storageProvider: "cloudinary",
      objectKey: uploaded.publicId,
      encryptedUrl: uploaded.url,
      mimeType,
      originalName,
      sizeBytes: plainBuffer.length,
      encryption: { algorithm, iv, authTag, sha256 },
    };
  }

  const key = `memory/${category}/${objectId}.enc`;
  memoryVault.set(key, encryptedBuffer);
  return {
    storageProvider: "memory",
    objectKey: key,
    encryptedUrl: `memory://${key}`,
    mimeType,
    originalName,
    sizeBytes: plainBuffer.length,
    encryption: { algorithm, iv, authTag, sha256 },
  };
}

export async function downloadDecryptedFile(record) {
  const { storageProvider, objectKey, encryptedUrl, encryption } = record;
  let encryptedBuffer;

  if (storageProvider === "s3") {
    const client = buildS3Client();
    const resp = await client.send(
      new GetObjectCommand({ Bucket: env.s3.bucket, Key: objectKey })
    );
    const chunks = [];
    for await (const chunk of resp.Body) {
      chunks.push(chunk);
    }
    encryptedBuffer = Buffer.concat(chunks);
  } else if (storageProvider === "cloudinary") {
    let response = await fetch(encryptedUrl);
    if (!response.ok) {
      await new Promise((r) => setTimeout(r, 400));
      response = await fetch(encryptedUrl);
    }
    if (!response.ok) {
      throw new Error(`Failed to fetch encrypted vault object (${response.status})`);
    }
    encryptedBuffer = Buffer.from(await response.arrayBuffer());
  } else {
    encryptedBuffer = memoryVault.get(objectKey);
    if (!encryptedBuffer) {
      throw new Error("Encrypted vault object not found in memory vault");
    }
  }

  return decryptBuffer(encryptedBuffer, {
    iv: encryption.iv,
    authTag: encryption.authTag,
  });
}

export async function deleteVaultFile(record) {
  if (!record?.objectKey) return;

  if (record.storageProvider === "s3" && hasS3Config()) {
    const client = buildS3Client();
    await client
      .send(new DeleteObjectCommand({ Bucket: env.s3.bucket, Key: record.objectKey }))
      .catch(() => null);
  } else if (record.storageProvider === "cloudinary" && hasCloudinaryConfig()) {
    await deleteFromCloudinary(record.objectKey, "raw").catch(() => null);
  } else if (record.storageProvider === "memory") {
    memoryVault.delete(record.objectKey);
  }
}
