export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const badRequest = (message) => new HttpError(400, message);
export const unauthorized = (message = 'Silakan masuk terlebih dahulu') => new HttpError(401, message);
export const forbidden = (message = 'Kamu tidak punya akses ke data ini') => new HttpError(403, message);
export const notFound = (message = 'Data tidak ditemukan') => new HttpError(404, message);
export const conflict = (message) => new HttpError(409, message);
export const unprocessable = (message) => new HttpError(422, message);
