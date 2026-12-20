const MAX_SIDE = 2000;
const JPEG_QUALITY = 0.85;

// Tahap kompresi pertama di HP: perkecil foto kamera sebelum dikirim ke server.
export async function precompress(file) {
  const image = await decode(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const width = Math.round(image.width * scale);
  const height = Math.round(image.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d').drawImage(image, 0, 0, width, height);
  image.close?.();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY));
  if (!blob) throw new Error('Foto gagal dikompresi di perangkat.');
  return { blob, width, height };
}

async function decode(file) {
  if (!file.type.startsWith('image/')) throw new Error('File yang dipilih bukan gambar.');
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    return loadImageElement(file);
  }
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Foto tidak bisa dibaca. Coba ambil ulang atau pakai JPG/PNG.'));
    };
    image.src = url;
  });
}
