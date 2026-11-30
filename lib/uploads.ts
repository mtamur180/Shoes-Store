// Image uploads. Files are stored in UPLOAD_DIR (default: ./uploads) and served at /media/<file>.
// On Hostinger set UPLOAD_DIR to a folder OUTSIDE the app folder (e.g. /home/<user>/lumzae-uploads)
// so redeploys don't delete uploaded photos.
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads"));
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

const SIGNATURES: { type: string; ext: string; test: (b: Buffer) => boolean }[] = [
  { type: "image/jpeg", ext: "jpg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { type: "image/png", ext: "png", test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { type: "image/webp", ext: "webp", test: (b) => b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP" },
];

/** Detects the real image type from the file's bytes (never trusts the name). */
export function detectImage(buffer: Buffer) {
  return SIGNATURES.find((s) => s.test(buffer)) ?? null;
}

/** Saves an uploaded image (resized + converted to WebP when possible). Returns its public URL. */
export async function saveImage(buffer: Buffer) {
  const kind = detectImage(buffer);
  if (!kind) throw new Error("Only JPG, PNG or WebP images are allowed.");
  let output = buffer;
  let ext = kind.ext;
  try {
    const sharp = (await import("sharp")).default;
    output = await sharp(buffer).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    ext = "webp";
  } catch {
    // sharp unavailable — keep the original (already validated) file
  }
  const name = `${new Date().toISOString().slice(0, 7)}-${crypto.randomBytes(12).toString("hex")}.${ext}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), output);
  return `/media/${name}`;
}

const CONTENT_TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** Reads a stored upload. Only plain file names are accepted (no folders / "..") */
export async function readUpload(name: string) {
  if (!/^[a-z0-9-]+\.(jpg|png|webp)$/i.test(name)) return null;
  try {
    const data = await fs.readFile(path.join(UPLOAD_DIR, name));
    return { data, type: CONTENT_TYPES[name.split(".").pop()!.toLowerCase()] };
  } catch {
    return null;
  }
}
