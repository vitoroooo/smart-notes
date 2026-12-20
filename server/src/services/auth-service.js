import { conflict, unauthorized } from '../utils/http-error.js';
import { hashPassword, verifyPassword } from '../utils/passwords.js';
import { requireNim, requirePassword, requireText } from '../utils/validators.js';

export const publicUser = ({ id, name, nim }) => ({ id, name, nim });

export function createAuthService({ users, tokens }) {
  const session = (user) => ({ token: tokens.sign(user), user: publicUser(user) });

  return {
    async register(input) {
      const name = requireText(input.name, 'Nama', { min: 3, max: 80 });
      const nim = requireNim(input.nim);
      const password = requirePassword(input.password);
      if (users.findByNimWithPassword(nim)) throw conflict('NIM sudah terdaftar');
      const passwordHash = await hashPassword(password);
      try {
        return session(users.create({ name, nim, passwordHash }));
      } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') throw conflict('NIM sudah terdaftar');
        throw error;
      }
    },

    async login(input) {
      const nim = typeof input.nim === 'string' ? input.nim.trim() : '';
      const found = users.findByNimWithPassword(nim);
      const valid = found && (await verifyPassword(String(input.password ?? ''), found.passwordHash));
      if (!valid) throw unauthorized('NIM atau kata sandi salah');
      return session(found);
    },
  };
}
