import { el } from '../ui/dom.js';

const LABELS = ['Sudut kiri atas', 'Sudut kanan atas', 'Sudut kanan bawah', 'Sudut kiri bawah'];
const KEY_DIRECTIONS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const STEP = 0.005;
const BIG_STEP = 0.02;
const SVG_NS = 'http://www.w3.org/2000/svg';

const clamp = (value) => Math.min(1, Math.max(0, value));
const round = (value) => Math.round(value * 10000) / 10000;

function outline() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('class', 'corner-outline');
  svg.setAttribute('aria-hidden', 'true');
  const polygon = document.createElementNS(SVG_NS, 'polygon');
  svg.append(polygon);
  return { svg, polygon };
}

// Foto + 4 titik sudut yang bisa diseret (pointer) atau digeser dengan tombol panah.
export function createCornerStage(photoUrl, initialCorners, describedBy) {
  let points = initialCorners.map(([x, y]) => [x, y]);
  const image = el('img', { className: 'corner-photo', src: photoUrl, alt: 'Foto asli yang akan dipotong', draggable: false });
  const { svg, polygon } = outline();
  const handles = LABELS.map((label) => el('button', {
    className: 'corner-handle', type: 'button', 'aria-label': label, 'aria-describedby': describedBy,
  }));

  function draw() {
    polygon.setAttribute('points', points.map(([x, y]) => `${x * 100},${y * 100}`).join(' '));
    handles.forEach((handle, index) => {
      handle.style.left = `${points[index][0] * 100}%`;
      handle.style.top = `${points[index][1] * 100}%`;
    });
  }

  function move(index, x, y) {
    points[index] = [clamp(x), clamp(y)];
    draw();
  }

  handles.forEach((handle, index) => {
    handle.addEventListener('pointerdown', (event) => {
      handle.setPointerCapture(event.pointerId);
      handle.focus();
    });
    handle.addEventListener('pointermove', (event) => {
      if (!handle.hasPointerCapture(event.pointerId)) return;
      const box = image.getBoundingClientRect();
      move(index, (event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
    });
    handle.addEventListener('keydown', (event) => {
      const direction = KEY_DIRECTIONS[event.key];
      if (!direction) return;
      event.preventDefault();
      const step = event.shiftKey ? BIG_STEP : STEP;
      move(index, points[index][0] + direction[0] * step, points[index][1] + direction[1] * step);
    });
  });

  draw();
  return {
    element: el('div', { className: 'corner-stage' }, el('div', { className: 'corner-frame' }, [image, svg, ...handles])),
    corners: () => points.map(([x, y]) => [round(x), round(y)]),
    setCorners(next) {
      points = next.map(([x, y]) => [x, y]);
      draw();
    },
  };
}
