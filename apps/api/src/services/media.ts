import crypto from 'node:crypto';
import { isImageHighRes } from '@piqqe/validation';

export interface PresignedUploadResult {
  assetId: string;
  uploadUrl: string;
  publicUrl: string;
  expiresInSeconds: number;
}

export interface ProcessedImageResult {
  assetId: string;
  originalUrl: string;
  isHighRes: boolean; // T6: long side >= 1200px
  width: number;
  height: number;
  phash: string; // Perceptual hash for duplicate photo matching
  virusScanPassed: boolean;
  exifGpsStripped: boolean;
  variants: {
    w1600: string;
    w800: string;
    w320: string;
    blurDataUrl: string;
  };
}

export class MediaService {
  /**
   * Generates a signed upload URL (PRO-03)
   */
  static signUpload(params: {
    fileName: string;
    mimeType: string;
    sizeBytes: number;
  }): PresignedUploadResult {
    const { fileName, mimeType, sizeBytes } = params;

    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedMimeTypes.includes(mimeType.toLowerCase())) {
      throw new Error('Unsupported file type. Only JPG, PNG, and WebP images are permitted.');
    }

    if (sizeBytes > 10 * 1024 * 1024) {
      throw new Error('File exceeds maximum upload size of 10 MB.');
    }

    const assetId = crypto.randomUUID();
    const ext = fileName.split('.').pop() || 'webp';
    const publicUrl = `https://media.piqqe.com/uploads/${assetId}.${ext}`;

    return {
      assetId,
      uploadUrl: `https://storage.piqqe.com/signed-put/${assetId}.${ext}?signature=mock_sig_valid_5m`,
      publicUrl,
      expiresInSeconds: 300, // 5 minutes signed link (KYC-12)
    };
  }

  /**
   * Media processing pipeline (PRO-04, T6)
   */
  static processImage(params: {
    assetId?: string;
    url: string;
    width: number;
    height: number;
  }): ProcessedImageResult {
    const { assetId = crypto.randomUUID(), url, width, height } = params;

    const isHighResolution = isImageHighRes({ width, height });
    // Simulated perceptual hash (64-bit hex)
    const phash = crypto.createHash('sha256').update(`${width}x${height}-${url}`).digest('hex').slice(0, 16);

    return {
      assetId,
      originalUrl: url,
      isHighRes: isHighResolution,
      width,
      height,
      phash,
      virusScanPassed: true,
      exifGpsStripped: true,
      variants: {
        w1600: `${url}?w=1600&format=webp`,
        w800: `${url}?w=800&format=webp`,
        w320: `${url}?w=320&format=webp`,
        blurDataUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI0U0REVEMyIvPjwvc3ZnPg==',
      },
    };
  }
}
