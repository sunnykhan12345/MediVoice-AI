import crypto from "node:crypto";
import { env } from "../config/environment.js";

const ALGORITHM = "aes-256-gcm";

function resolveVaultKey() {
  const raw = env.vaultEncryptionKey;
  if (raw && /^[0-9a-fA-F]{64}$/.test(raw)) {
    return Buffer.from(raw, "hex");
  }
  return crypto
    .createHash("sha256")
    .update(raw || env.jwtSecret || "medivoice-dev-vault-key")
    .digest();
}

export function encryptBuffer(plainBuffer) {
  const key = resolveVaultKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const encryptedBuffer = Buffer.concat([
    cipher.update(plainBuffer),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  const sha256 = crypto.createHash("sha256").update(plainBuffer).digest("hex");

  return {
    algorithm: ALGORITHM,
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex"),
    sha256,
    encryptedBuffer,
  };
}

export function decryptBuffer(encryptedBuffer, { iv, authTag }) {
  const key = resolveVaultKey();
  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    key,
    Buffer.from(iv, "hex")
  );
  decipher.setAuthTag(Buffer.from(authTag, "hex"));

  return Buffer.concat([decipher.update(encryptedBuffer), decipher.final()]);
}
