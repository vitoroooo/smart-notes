import { el } from '../../ui/dom.js';
import { copyText } from '../../ui/clipboard.js';
import { showToast } from '../../ui/toast.js';

export function classroomCard(classroom) {
  const details = [classroom.courseCode, classroom.className].filter(Boolean).join(' · ');
  const copyButton = el('button', {
    className: 'button button-secondary button-small',
    type: 'button',
    text: 'Salin kode',
    'aria-label': `Salin kode gabung ${classroom.courseName}`,
    onclick: () => copyJoinCode(classroom.joinCode),
  });
  return el('li', { className: 'card classroom-card' }, [
    el('div', { className: 'classroom-head' }, [
      el('div', {}, [
        el('h3', { className: 'classroom-name', text: classroom.courseName }),
        details ? el('p', { className: 'muted', text: details }) : null,
      ]),
      classroom.role === 'owner' ? el('span', { className: 'role-label', text: 'Pemilik' }) : null,
    ]),
    el('div', { className: 'join-code-row on-board' }, [
      el('span', { text: 'Kode gabung' }),
      el('strong', { className: 'join-code', text: classroom.joinCode }),
      copyButton,
    ]),
    el('div', { className: 'classroom-links' }, [
      el('a', { href: `#/?kelas=${classroom.id}`, text: `Lihat catatan (${classroom.noteCount})` }),
      el('span', { className: 'muted', text: `${classroom.memberCount} anggota` }),
    ]),
  ]);
}

async function copyJoinCode(code) {
  try {
    await copyText(code);
    showToast(`Kode ${code} disalin. Bagikan ke teman sekelas.`);
  } catch {
    showToast(`Salin manual kode ini: ${code}`, { tone: 'error' });
  }
}
