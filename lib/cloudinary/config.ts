/** Cloudinary unsigned upload — set CLOUDINARY_CLOUD_NAME in .env.local */
export function getCloudinaryCloudName(): string {
  const name =
    process.env.CLOUDINARY_CLOUD_NAME ??
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (!name?.trim()) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME in .env.local."
    );
  }
  return name.trim();
}

export function getCloudinaryUploadPreset(): string {
  return (
    process.env.CLOUDINARY_UPLOAD_PRESET ??
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ??
    "ml_default"
  );
}

export function getCloudinaryApiKey(): string | undefined {
  return process.env.CLOUDINARY_API_KEY?.trim() || undefined;
}
