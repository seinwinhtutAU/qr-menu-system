import crypto from "crypto";

export function generateOpaqueToken(bytes = 12): string {
  return crypto.randomBytes(bytes).toString("base64url");
}
