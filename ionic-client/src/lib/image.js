// Phone photos are 3–12 MB; PHP's default upload limit is 2 MB.
// Shrink to at most 1024 px on the long side, JPEG quality 0.8, before upload.
export const MAX_IMAGE_SIDE = 1024;
export const JPEG_QUALITY = 0.8;

export function fitWithin(width, height, max = MAX_IMAGE_SIDE) {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

export const UNREADABLE_PHOTO = 'Could not read this photo. Try a JPG or PNG.';

export async function resizeImage(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(UNREADABLE_PHOTO); // e.g. HEIC photos the WebView cannot decode
  }
  const { width, height } = fitWithin(bitmap.width, bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff'; // transparent PNGs become white, not black, as JPEG
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Could not process this photo'))),
      'image/jpeg',
      JPEG_QUALITY,
    );
  });
}
