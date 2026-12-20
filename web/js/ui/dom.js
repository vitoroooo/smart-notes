// Membuat elemen tanpa innerHTML: semua teks masuk sebagai text node (aman dari XSS).
export function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'text') node.textContent = value;
    else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2), value);
    else if (key in node && !key.includes('-')) node[key] = value;
    else node.setAttribute(key, value === true ? '' : String(value));
  }
  const items = [children].flat().filter((child) => child !== null && child !== undefined && child !== false);
  node.append(...items);
  return node;
}
