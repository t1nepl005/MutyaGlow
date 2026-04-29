import { v2 as cloudinary } from 'cloudinary';
import { config } from '../config.js';

// Configure once at module load — only if env var is set
if (config.cloudinaryUrl) {
  cloudinary.config(config.cloudinaryUrl as any);
}

const MAX_BASE64_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB limit before upload

export interface UploadResult {
  url: string;
  publicId: string;
  width: number;
  height: number;
}

/**
 * Upload a base64-encoded image to Cloudinary under the given folder.
 * Validates: Cloudinary is configured, base64 string is non-empty,
 * and the decoded size does not exceed MAX_BASE64_SIZE_BYTES.
 */
export async function uploadBase64Image(
  base64Data: string,
  folder: string = 'mutyaglow/products',
): Promise<UploadResult> {
  if (!config.cloudinaryUrl) {
    throw new Error('Cloudinary not configured. Set CLOUDINARY_URL env var.');
  }
  if (!base64Data || base64Data.trim() === '') {
    throw new Error('base64Data must be a non-empty string');
  }

  // Guard against excessively large uploads
  const approxBytes = Math.ceil((base64Data.length * 3) / 4);
  if (approxBytes > MAX_BASE64_SIZE_BYTES) {
    throw new Error(`Image too large. Maximum size is ${MAX_BASE64_SIZE_BYTES / 1024 / 1024} MB.`);
  }

  const result = await cloudinary.uploader.upload(
    `data:image/jpeg;base64,${base64Data}`,
    {
      folder,
      transformation: [
        { width: 800, height: 800, crop: 'limit' },
        { quality: 'auto' },
      ],
    },
  );

  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
  };
}
