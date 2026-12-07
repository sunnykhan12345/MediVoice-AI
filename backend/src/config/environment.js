import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || "development",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",
  aiEngineUrl: process.env.AI_ENGINE_URL || "http://localhost:8000",
  mongoUri: process.env.MONGO_URI || "",
  jwtSecret: process.env.JWT_SECRET || "dev-insecure-change-me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  vaultEncryptionKey: process.env.VAULT_ENCRYPTION_KEY || "",
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
    uploadFolder: process.env.CLOUDINARY_UPLOAD_FOLDER || "medivoice-ai",
  },
  s3: {
    endpoint: process.env.S3_ENDPOINT || "",
    region: process.env.S3_REGION || "us-east-1",
    bucket: process.env.S3_BUCKET || "",
    accessKeyId: process.env.S3_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "",
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
  },
};

export function hasMongoConfig() {
  return Boolean(
    env.mongoUri &&
      !env.mongoUri.includes("<username>") &&
      !env.mongoUri.includes("<password>")
  );
}

export function hasCloudinaryConfig() {
  const { cloudName, apiKey, apiSecret } = env.cloudinary;
  return Boolean(
    cloudName &&
      apiKey &&
      apiSecret &&
      cloudName !== "your_cloud_name" &&
      apiKey !== "your_api_key" &&
      apiSecret !== "your_api_secret"
  );
}

export function hasS3Config() {
  const { bucket, accessKeyId, secretAccessKey } = env.s3;
  return Boolean(bucket && accessKeyId && secretAccessKey);
}
