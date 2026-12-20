import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const target = new URL('../.env', import.meta.url);
const template = new URL('../.env.example', import.meta.url);

if (existsSync(target)) {
  console.log('server/.env sudah ada, tidak diubah.');
} else {
  const secret = randomBytes(48).toString('hex');
  const content = readFileSync(template, 'utf8').replace(/^JWT_SECRET=.*$/m, `JWT_SECRET=${secret}`);
  writeFileSync(target, content);
  console.log('server/.env dibuat dengan JWT_SECRET acak.');
}
