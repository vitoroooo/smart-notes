import { renderLogin } from './views/auth/login-view.js';
import { renderRegister } from './views/auth/register-view.js';
import { renderClasses } from './views/classes/classes-view.js';
import { renderFeed } from './views/feed/feed-view.js';
import { renderNoteDetail } from './views/notes/note-detail-view.js';
import { renderScan } from './views/scan/scan-view.js';

export const routes = [
  { pattern: /^\/masuk$/, render: renderLogin },
  { pattern: /^\/daftar$/, render: renderRegister },
  { pattern: /^\/$/, auth: true, nav: 'feed', render: renderFeed },
  { pattern: /^\/pindai$/, auth: true, nav: 'scan', render: renderScan },
  { pattern: /^\/kelas$/, auth: true, nav: 'classes', render: renderClasses },
  { pattern: /^\/catatan\/(?<id>\d+)$/, auth: true, nav: 'feed', render: renderNoteDetail },
];
