import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from '../lib/firebase';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;

export interface UploadedImageResult {
  url: string;
  originalBytes: number;
  optimizedBytes: number;
  width: number;
  height: number;
  fileName: string;
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_MIME_TYPES.has(file.type) && !ALLOWED_EXTENSIONS.test(file.name)) {
    return `"${file.name}" is not a supported format. Allowed formats: JPG, JPEG, PNG, and WebP.`;
  }
  if (file.size > 15 * 1024 * 1024) {
    return `"${file.name}" exceeds the 15 MB upload limit.`;
  }
  return null;
}

export async function optimizeImageForWeb(
  file: File,
  maxDimension = 1400,
  quality = 0.85
): Promise<{ blob: Blob; width: number; height: number; ext: string }> {
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Unable to decode image "${file.name}".`));
      el.src = bitmapUrl;
    });

    let targetWidth = img.naturalWidth || img.width;
    let targetHeight = img.naturalHeight || img.height;

    if (targetWidth > maxDimension || targetHeight > maxDimension) {
      if (targetWidth >= targetHeight) {
        targetHeight = Math.round((targetHeight / targetWidth) * maxDimension);
        targetWidth = maxDimension;
      } else {
        targetWidth = Math.round((targetWidth / targetHeight) * maxDimension);
        targetHeight = maxDimension;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context is unavailable for image optimization.');
    }

    // Preserve white background if PNG has transparency turned into JPEG, or keep alpha for WebP
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const webpBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/webp', quality)
    );

    if (webpBlob && webpBlob.type === 'image/webp') {
      return { blob: webpBlob, width: targetWidth, height: targetHeight, ext: 'webp' };
    }

    const jpegBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', quality)
    );

    if (!jpegBlob) {
      throw new Error('Image compression failed.');
    }

    return { blob: jpegBlob, width: targetWidth, height: targetHeight, ext: 'jpg' };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export async function uploadOptimizedImageToCloud(
  file: File,
  folder: 'products' | 'posts',
  entityId: string
): Promise<UploadedImageResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const { blob, width, height, ext } = await optimizeImageForWeb(file);
  const safeBase = file.name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'image';

  const safeFolderId = entityId.replace(/[^a-zA-Z0-9_-]+/g, '-') || 'general';
  const fileName = `${Date.now()}-${safeBase}.${ext}`;
  const storagePath = `${folder}/${safeFolderId}/${fileName}`;
  const storageRef = ref(storage, storagePath);

  try {
    await uploadBytes(storageRef, blob, {
      contentType: ext === 'webp' ? 'image/webp' : 'image/jpeg',
      cacheControl: 'public,max-age=31536000',
    });
    const url = await getDownloadURL(storageRef);
    return {
      url,
      originalBytes: file.size,
      optimizedBytes: blob.size,
      width,
      height,
      fileName,
    };
  } catch (error) {
    const code = (error as { code?: string })?.code || '';
    if (code === 'storage/unauthorized' || code === 'storage/unauthenticated') {
      throw new Error(
        'Cloud Storage upload denied. Verify you are signed in as the verified admin and that Firebase Storage rules allow admin writes.'
      );
    }
    throw new Error(
      error instanceof Error
        ? `Cloud Storage upload failed: ${error.message}`
        : 'Cloud Storage upload failed. Check Firebase Storage configuration.'
    );
  }
}

export async function deleteCloudImageIfOwned(imageUrl: string): Promise<void> {
  if (!imageUrl || !imageUrl.includes('firebasestorage.googleapis.com')) {
    return;
  }
  try {
    const storageRef = ref(storage, imageUrl);
    await deleteObject(storageRef);
  } catch {
    // Ignore missing object or external asset errors during cleanup
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
