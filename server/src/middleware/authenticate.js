import { unauthorized } from '../utils/http-error.js';

export function createAuthenticate({ tokens, users }) {
  return (req, _res, next) => {
    const [scheme, token] = (req.get('authorization') ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) return next(unauthorized());
    let payload;
    try {
      payload = tokens.verify(token);
    } catch {
      return next(unauthorized('Sesi berakhir, silakan masuk lagi'));
    }
    const user = users.findById(Number(payload.sub));
    if (!user) return next(unauthorized('Akun tidak ditemukan, silakan masuk lagi'));
    req.user = user;
    return next();
  };
}
