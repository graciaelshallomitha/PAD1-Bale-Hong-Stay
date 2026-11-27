import { API_URL, PUBLIC_REVALIDATE_SECONDS } from "@/lib/api/config";
import { ApiError } from "@/lib/api/errors";
import { clearToken, getToken } from "@/lib/api/token"; 

type Method = "GET" | "POST" | "PUT" | "DELETE";

type ApiOptions = {
  method?: Method;
  /** Objek biasa dikirim sebagai JSON, FormData dikirim sebagai multipart. */
  body?: Record<string, unknown> | FormData;
  /** true = endpoint admin: kirim header Authorization dan tangani 401. */
  auth?: boolean;
  signal?: AbortSignal;
};

const LOGIN_PATH = "/admin/login";

const FALLBACK_MESSAGE: Record<number, string> = {
  400: "Permintaan tidak dapat diproses.",
  401: "Sesi Anda berakhir. Silakan login kembali.",
  403: "Anda tidak memiliki akses.",
  404: "Data tidak ditemukan.",
  429: "Terlalu banyak percobaan. Silakan coba lagi beberapa saat lagi.",
};

function messageFor(status: number, body: unknown): { message: string; fieldErrors: Record<string, string[]> } {
  const data = (body && typeof body === "object" ? body : {}) as {
    message?: unknown;
    errors?: unknown;
  };

  const fieldErrors: Record<string, string[]> = {};
  if (data.errors && typeof data.errors === "object") {
    for (const [field, messages] of Object.entries(data.errors as Record<string, unknown>)) {
      if (Array.isArray(messages)) fieldErrors[field] = messages.map(String);
    }
  }

  // 429 dan 5xx: pesan bawaan Laravel berbahasa Inggris/teknis, pakai pesan kita.
  if (status === 429) return { message: FALLBACK_MESSAGE[429], fieldErrors };
  if (status >= 500) return { message: "Terjadi kesalahan pada server. Silakan coba lagi.", fieldErrors };

  // 422: pesan pertama dari field lebih berguna daripada "The given data was invalid."
  const firstFieldMessage = Object.values(fieldErrors)[0]?.[0];
  if (status === 422 && firstFieldMessage) return { message: firstFieldMessage, fieldErrors };

  const fromServer = typeof data.message === "string" && data.message.trim() ? data.message : null;
  return { message: fromServer ?? FALLBACK_MESSAGE[status] ?? "Terjadi kesalahan. Silakan coba lagi.", fieldErrors };
}

function redirectToLogin(): void {
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith(LOGIN_PATH)) return;
  // Navigasi penuh disengaja: membuang seluruh state klien setelah sesi admin tidak sah.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(LOGIN_PATH);
}

/**
 * Satu-satunya pintu keluar ke backend Laravel.
 * - Menambahkan header, token, dan membaca JSON dengan aman.
 * - Membungkus semua kegagalan menjadi ApiError.
 * - 401 pada endpoint admin: hapus token lalu arahkan ke halaman login.
 */
export async function apiFetch<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { method = "GET", body, auth = false, signal } = options;

  const headers: Record<string, string> = { Accept: "application/json" };

  if (auth) {
    const token = getToken();
    if (!token) {
      redirectToLogin();
      throw new ApiError(FALLBACK_MESSAGE[401], 401);
    }
    headers.Authorization = `Bearer ${token}`;
  }

  let httpMethod: Method = method;
  let payload: BodyInit | undefined;

  if (body instanceof FormData) {
    // PHP tidak membaca multipart pada PUT, jadi Laravel memakai "method spoofing".
    if (method === "PUT") {
      body.append("_method", "PUT");
      httpMethod = "POST";
    }
    payload = body;
  } else if (body) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  // Server Component boleh memakai cache singkat untuk GET publik.
  // Panggilan admin dan panggilan dari browser tidak di-cache.
  const isServer = typeof window === "undefined";
  const cacheInit: RequestInit =
    isServer && !auth && httpMethod === "GET"
      ? { next: { revalidate: PUBLIC_REVALIDATE_SECONDS } }
      : { cache: "no-store" };

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: httpMethod,
      headers,
      body: payload,
      signal,
      ...cacheInit,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError("Tidak dapat terhubung ke server. Periksa koneksi Anda.", 0);
  }

  let parsed: unknown = null;
  try {
    parsed = await response.json();
  } catch {
    parsed = null; // body kosong atau bukan JSON
  }

  if (!response.ok) {
    if (auth && response.status === 401) {
      clearToken();
      redirectToLogin();
    }
    const { message, fieldErrors } = messageFor(response.status, parsed);
    throw new ApiError(message, response.status, fieldErrors);
  }

  return parsed as T;
}