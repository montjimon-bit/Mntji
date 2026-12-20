/** Resizes an image file in the browser and returns a JPEG data URL. */
export function compressImage(file: File, maxSide: number, quality: number): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type)) return reject(new Error('type'));
    if (file.size > 15 * 1024 * 1024) return reject(new Error('size'));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('decode'));
    };
    img.src = url;
  });
}

/** Shrinks until the data URL fits `limit` characters (the Firestore rule limits). */
async function fit(file: File, maxSide: number, limit: number) {
  for (let side = maxSide; side >= 240; side = Math.round(side * 0.8)) {
    for (const q of [0.8, 0.7, 0.6]) {
      const url = await compressImage(file, side, q);
      if (url.length <= limit) return url;
    }
  }
  throw new Error('size');
}

export const makeThumb = (f: File) => fit(f, 480, 60000);
export const makePhoto = (f: File) => fit(f, 1200, 300000);
