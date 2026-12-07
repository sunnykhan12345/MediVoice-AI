import { v2 as cloudinary } from "cloudinary";
import { env, hasCloudinaryConfig } from "./environment.js";

let configured = false;

export function configureCloudinary() {
  if (!hasCloudinaryConfig()) {
    configured = false;
    return false;
  }

  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
  configured = true;
  return true;
}

export function getCloudinaryStatus() {
  return {
    configured: configured || hasCloudinaryConfig(),
    cloudName: hasCloudinaryConfig() ? env.cloudinary.cloudName : null,
    uploadFolder: env.cloudinary.uploadFolder,
  };
}

export async function pingCloudinary() {
  if (!configureCloudinary()) {
    throw new Error("Cloudinary credentials are not configured");
  }
  return cloudinary.api.ping();
}

export function uploadBufferToCloudinary(
  buffer,
  { folder = env.cloudinary.uploadFolder, resourceType = "auto", publicId } = {}
) {
  if (!configureCloudinary()) {
    throw new Error("Cloudinary credentials are not configured");
  }

  return new Promise((resolve, reject) => {
    const options = { folder, resource_type: resourceType };
    if (publicId) options.public_id = publicId;

    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      return resolve({
        url: result.secure_url,
        publicId: result.public_id,
        format: result.format,
        bytes: result.bytes,
        resourceType: result.resource_type,
      });
    });

    stream.end(buffer);
  });
}

export async function deleteFromCloudinary(publicId, resourceType = "image") {
  if (!publicId || !configureCloudinary()) return null;
  return cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
}
