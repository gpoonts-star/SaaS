"use server";

import {
  getCloudinaryCloudName,
  getCloudinaryUploadPreset,
} from "@/lib/cloudinary/config";

export type AvatarUploadResult =
  | { success: true; url: string }
  | { success: false; error: string };

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export async function uploadAvatarImage(
  formData: FormData
): Promise<AvatarUploadResult> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { success: false, error: "No image file provided." };
  }

  if (file.size > MAX_BYTES) {
    return { success: false, error: "Image must be 5 MB or smaller." };
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return {
      success: false,
      error: "Use JPEG, PNG, WebP, or GIF.",
    };
  }

  let cloudName: string;
  try {
    cloudName = getCloudinaryCloudName();
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Cloudinary not configured.",
    };
  }

  const uploadPreset = getCloudinaryUploadPreset();
  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", uploadPreset);
  body.append("folder", "avatars");

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body }
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    return {
      success: false,
      error: detail
        ? `Upload failed (${res.status}). Check Cloudinary settings.`
        : `Upload failed (${res.status}).`,
    };
  }

  const data = (await res.json()) as { secure_url?: string; error?: { message?: string } };
  if (!data.secure_url) {
    return {
      success: false,
      error: data.error?.message ?? "Upload did not return a URL.",
    };
  }

  return { success: true, url: data.secure_url };
}
