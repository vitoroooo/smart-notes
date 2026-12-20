import jwt from 'jsonwebtoken';

export function createTokenService({ jwtSecret, jwtExpiresIn }) {
  return {
    sign: (user) => jwt.sign({ sub: String(user.id), nim: user.nim, name: user.name }, jwtSecret, {
      algorithm: 'HS256',
      expiresIn: jwtExpiresIn,
    }),
    verify: (token) => jwt.verify(token, jwtSecret, { algorithms: ['HS256'] }),
  };
}
