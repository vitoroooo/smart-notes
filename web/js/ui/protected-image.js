import { getBlob } from '../api/http.js';
import { el } from './dom.js';

// <img src> tidak bisa membawa header JWT, jadi gambar diambil lewat fetch lalu dijadikan blob URL.
export function protectedImage(path, attributes) {
  const image = el('img', { ...attributes, decoding: 'async' });
  image.dataset.state = 'loading';
  getBlob(path)
    .then(({ blob }) => {
      const url = URL.createObjectURL(blob);
      image.addEventListener('load', () => URL.revokeObjectURL(url), { once: true });
      image.src = url;
      image.dataset.state = 'ready';
    })
    .catch(() => {
      image.dataset.state = 'error';
      image.alt = `${attributes.alt || 'Gambar'} gagal dimuat`;
    });
  return image;
}
