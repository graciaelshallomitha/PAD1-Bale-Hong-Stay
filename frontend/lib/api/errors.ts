// Semua kegagalan API dibungkus menjadi ApiError supaya komponen cukup
// menampilkan error.message, dan form bisa membaca fieldErrors bila perlu.
export class ApiError extends Error {
  readonly status: number; // 0 = gagal terhubung ke server
  readonly fieldErrors: Record<string, string[]>;

  constructor(message: string, status: number, fieldErrors: Record<string, string[]> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}