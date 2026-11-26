/* eslint-disable @typescript-eslint/no-explicit-any */
// Skrip uji lapisan API (bukan bagian aplikasi). Memakai server tiruan yang meniru
// respons backend Laravel, jadi bisa dijalankan tanpa BE: npx tsx tests/api/integration.test.ts
import http from "node:http";
import assert from "node:assert/strict";

type Call = { method: string; url: string; auth: string | undefined; body: any };
const calls: Call[] = [];
let nearby = [
  { id: 1, nama_tempat: "Malioboro", jarak: "16 Menit" },
  { id: 2, nama_tempat: "Alfamart", jarak: "350 Meter" },
  { id: 3, nama_tempat: "Galaxy", jarak: "550 Meter" },
];
let nextId = 10;
const rejectToken = false;

const server = http.createServer((req, res) => {
  let raw = "";
  req.on("data", (c) => (raw += c));
  req.on("end", () => {
    const body = raw ? JSON.parse(raw) : null;
    const url = req.url ?? "";
    calls.push({ method: req.method ?? "", url, auth: req.headers.authorization, body });
    const send = (code: number, json: unknown) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(json)); };

    if (url.startsWith("/api/admin/") && (rejectToken || req.headers.authorization !== "Bearer TOKEN123")) return send(401, { message: "Unauthenticated." });

    if (url === "/api/login" && req.method === "POST") {
      if (body.username === "limit") return send(429, { message: "Too Many Attempts." });
      if (body.username === "admin_balehong" && body.password === "ok") return send(200, { message: "Login Berhasil!", admin: { id: 1, username: "admin_balehong" }, token: "TOKEN123" });
      return send(401, { message: "Username atau password salah." });
    }
    if (url === "/api/admin/logout") return send(200, { message: "Logout Berhasil!" });
    if (url === "/api/admin/ganti-password") {
      if (body.password_lama !== "lama") return send(400, { status: "error", message: "Password lama salah" });
      if (body.password_baru.length < 8) return send(422, { message: "The password baru field must be at least 8 characters.", errors: { password_baru: ["The password baru field must be at least 8 characters."] } });
      return send(200, { status: "success", message: "Password berhasil diubah" });
    }
    if (url === "/api/admin/ulasan" && req.method === "GET") return send(200, { status: "success", data: [
      { id: 3, nama_pengunjung: "Anonim", rating: 5, teks: "Bagus", status: "publish", created_at: "2026-11-10T08:00:00.000000Z", id_admin: null, deleted_at: null },
      { id: 2, nama_pengunjung: "Dewi", rating: 4, teks: "Oke", status: "arsip", created_at: "2026-11-09T08:00:00.000000Z" } ] });
    if (url === "/api/admin/ulasan/3/status") return send(200, { status: "success", data: {} });
    if (url === "/api/ulasan" && req.method === "GET") return send(200, { status: "success", data: Array.from({ length: 8 }, (_, i) => ({ id: 8 - i, nama_pengunjung: i % 2 ? "Budi" : "Anonim", rating: 5, teks: `t${i}`, status: "publish", created_at: `2026-11-0${8 - i}T00:00:00Z` })) });
    if (url === "/api/ulasan" && req.method === "POST") {
      if (!body.teks) return send(422, { message: "The teks field is required.", errors: { teks: ["The teks field is required."] } });
      return send(201, { status: "success", data: {} });
    }
    if (url === "/api/faq") return send(200, { status: "success", data: [{ id: 1, pertanyaan: "P1", jawaban: "J1" }] });
    if (url === "/api/admin/faq/1" && req.method === "GET") return send(200, { status: "success", data: { id: 1, pertanyaan: "P1", jawaban: "J1" } });
    if (url === "/api/admin/faq/99") return send(404, { status: "error", message: "FAQ tidak ditemukan" });
    if (url === "/api/admin/faq" && req.method === "POST") return send(201, { status: "success", data: { id: 5, ...{ pertanyaan: body.pertanyaan, jawaban: body.jawaban } } });
    if (url === "/api/tempat-terdekat") return send(200, { status: "success", data: nearby });
    if (url === "/api/admin/tempat-terdekat" && req.method === "POST") { const row = { id: nextId++, nama_tempat: body.nama_tempat, jarak: body.jarak }; nearby.push(row); return send(201, { status: "success", data: row }); }
    const m = url.match(/^\/api\/admin\/tempat-terdekat\/(\d+)$/);
    if (m) {
      const id = Number(m[1]);
      if (req.method === "DELETE") { nearby = nearby.filter((r) => r.id !== id); return send(200, { status: "success" }); }
      if (req.method === "PUT") { nearby = nearby.map((r) => r.id === id ? { ...r, ...body } : r); return send(200, { status: "success", data: nearby.find((r) => r.id === id) }); }
    }
    if (url === "/api/profil-brand") return send(200, { status: "success", data: { id: 1, nama_brand: "Bale Hong", no_telp: "62", alamat: "Jl. Tegalsari", maps_url: null, instagram: null, tiktok: null, hero_title: null, hero_description: null, cerita_title: null, cerita_description: null, visi: null, misi: null } });
    if (url === "/api/admin/profil-brand" && req.method === "PUT") return send(200, { status: "success", data: { id: 1, nama_brand: "Bale Hong", no_telp: "62", alamat: body.alamat ?? "Jl. Tegalsari", maps_url: body.maps_url ?? null } });
    send(404, { message: "not found" });
  });
});

async function main() {
  await new Promise<void>((r) => server.listen(0, r));
  const port = (server.address() as any).port;
  process.env.NEXT_PUBLIC_API_URL = `http://127.0.0.1:${port}/api`;

  // Shim browser: localStorage + location.assign
  const store = new Map<string, string>(); let redirected: string[] = [];
  (globalThis as any).window = { localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) }, location: { pathname: "/admin/review", assign: (u: string) => redirected.push(u) } };

  const { login, logout, changePassword } = await import("@/lib/auth/auth");
  const { getReviews, setReviewArchived } = await import("@/lib/admin/reviews");
  const { getApprovedReviews, submitReview } = await import("@/lib/api/reviews");
  const { getFaqs, getFaq, addFaq } = await import("@/lib/admin/faq");
  const { nearbyPlaces, locationInfo } = await import("@/lib/admin/informasi");
  const { isApiError } = await import("@/lib/api/errors");
  let n = 0; const ok = (name: string) => console.log(`  ok ${++n}. ${name}`);

  // 1-3 auth
  await assert.rejects(login("x", "y"), (e: any) => isApiError(e) && e.status === 401 && e.message === "Username atau password salah."); ok("login salah -> 401 + pesan BE");
  await assert.rejects(login("limit", "y"), (e: any) => e.status === 429 && e.message.startsWith("Terlalu banyak")); ok("login 429 -> pesan Indonesia");
  const r = await login("admin_balehong", "ok");
  assert.deepEqual(r, { success: true, user: { username: "admin_balehong", role: "admin" } });
  assert.equal(store.get("bh_admin_token"), "TOKEN123"); ok("login benar -> token tersimpan, bentuk return sama seperti dummy lama");

  // 4 change password
  await assert.rejects(changePassword("salah", "baru12345"), (e: any) => e.status === 400 && e.message === "Password lama salah"); ok("ganti password: 400 password lama salah");
  await changePassword("lama", "baru12345");
  const cp = calls.filter((c) => c.url === "/api/admin/ganti-password").at(-1)!;
  assert.deepEqual(cp.body, { password_lama: "lama", password_baru: "baru12345", password_baru_confirmation: "baru12345" });
  assert.equal(cp.auth, "Bearer TOKEN123"); ok("ganti password: kirim field konfirmasi + header Bearer");

  // 5 admin reviews
  const reviews = await getReviews();
  assert.deepEqual(reviews[0], { id: "3", rating: 5, content: "Bagus", author: null, createdAt: "2026-11-10T08:00:00.000000Z", isArchived: false });
  assert.equal(reviews[1].author, "Dewi"); assert.equal(reviews[1].isArchived, true); ok("review admin: Anonim->null, id string, arsip->isArchived");
  await setReviewArchived("3", true);
  assert.deepEqual(calls.at(-1)!.body, { status: "arsip" }); ok("arsipkan -> PUT status=arsip");
  await setReviewArchived("3", false);
  assert.deepEqual(calls.at(-1)!.body, { status: "publish" }); ok("batal arsip -> status=publish");

  // 6 public reviews paging
  const p1 = await getApprovedReviews(1, 6); const p2 = await getApprovedReviews(2, 6); const p9 = await getApprovedReviews(9, 6);
  assert.equal(p1.data.length, 6); assert.equal(p2.data.length, 2); assert.deepEqual(p1.meta, { currentPage: 1, lastPage: 2, perPage: 6, total: 8 }); assert.equal(p9.meta.currentPage, 2);
  assert.equal(p1.data[0].name, "Anonim"); ok("review publik: paging sisi klien + clamp halaman");
  await submitReview({ rating: 5, name: "Budi", isAnonymous: true, content: " enak " });
  assert.deepEqual(calls.at(-1)!.body, { rating: 5, teks: "enak" }); ok("kirim review anonim -> tanpa nama_pengunjung");
  await submitReview({ rating: 4, name: " Sari ", isAnonymous: false, content: "oke" });
  assert.deepEqual(calls.at(-1)!.body, { rating: 4, teks: "oke", nama_pengunjung: "Sari" }); ok("kirim review bernama -> nama_pengunjung ter-trim");
  await assert.rejects(submitReview({ rating: 4, name: "", isAnonymous: true, content: "" }), (e: any) => e.status === 422 && e.message === "The teks field is required." && e.fieldErrors.teks.length === 1); ok("422 -> message dari field + fieldErrors");

  // 7 FAQ
  assert.deepEqual(await getFaqs(), [{ id: "1", question: "P1", answer: "J1" }]);
  assert.equal(await getFaq("99"), null); assert.deepEqual(await getFaq("1"), { id: "1", question: "P1", answer: "J1" });
  assert.deepEqual(await addFaq({ question: "Q", answer: "A" }), { id: "5", question: "Q", answer: "A" }); ok("FAQ admin: list/get(404->null)/add");

  // 8 nearby saveAll diff
  calls.length = 0;
  const before = await nearbyPlaces.list();
  const result = await nearbyPlaces.saveAll([
    { ...before[0], distance: "20 Menit" },           // update
    // before[1] dihapus
    before[2],                                         // tidak berubah
    { id: "near-temp-uuid", name: "Pasar", distance: "1 km" }, // baru
  ]);
  const writes = calls.filter((c) => c.method !== "GET").map((c) => `${c.method} ${c.url}`);
  assert.deepEqual(writes, ["DELETE /api/admin/tempat-terdekat/2", "PUT /api/admin/tempat-terdekat/1", "POST /api/admin/tempat-terdekat"]); 
  assert.deepEqual(result.map((x) => [x.name, x.distance]), [["Malioboro", "20 Menit"], ["Galaxy", "550 Meter"], ["Pasar", "1 km"]]);
  assert.ok(result.every((x) => /^\d+$/.test(x.id))); ok("tempat terdekat saveAll: hapus+ubah+tambah, item tak berubah tidak dikirim, id nyata kembali");

  // 9 location
  assert.deepEqual(await locationInfo.get(), { address: "Jl. Tegalsari", mapsUrl: "" });
  assert.deepEqual(await locationInfo.update({ mapsUrl: "https://maps.app/x" }), { address: "Jl. Tegalsari", mapsUrl: "https://maps.app/x" });
  assert.deepEqual(calls.at(-1)!.body, { maps_url: "https://maps.app/x" }); ok("lokasi: PUT /admin/profil-brand tanpa id, hanya field yang berubah dikirim");

  // 9b Home reviews + About map
  const { getHomeReviews } = await import("@/lib/data/reviews");
  const { getMapInfo } = await import("@/lib/data/info");
  const home = await getHomeReviews();
  assert.deepEqual(home.map((r) => r.id), [8, 7, 6]); assert.equal(home[0].text, "t0"); ok("Home: 3 review TERBARU, diurutkan baru -> lama, field sesuai tipe Review");
  const mapInfo = await getMapInfo();
  assert.ok(mapInfo.embedUrl?.includes(encodeURIComponent("Bale Hong, Jl. Tegalsari"))); assert.equal(mapInfo.mapsUrl, null); ok("About: peta dari nama brand + alamat; maps_url kosong -> null (pakai cadangan)");

  // 10 logout & 401 handling
  await logout(); assert.equal(store.get("bh_admin_token"), undefined); ok("logout menghapus token");
  await assert.rejects(getReviews(), (e: any) => e.status === 401); assert.deepEqual(redirected, ["/admin/login"]); ok("tanpa token -> 401 + redirect ke /admin/login");
  store.set("bh_admin_token", "EXPIRED"); redirected = [];
  await assert.rejects(getReviews(), (e: any) => e.status === 401); assert.equal(store.get("bh_admin_token"), undefined); assert.deepEqual(redirected, ["/admin/login"]); ok("token ditolak server -> token dihapus + redirect");

  // 11 network failure
  const { apiFetch } = await import("@/lib/api/client");
  const prev = process.env.NEXT_PUBLIC_API_URL;
  server.close();
  await assert.rejects(apiFetch("/faq"), (e: any) => isApiError(e) && e.status === 0 && e.message.startsWith("Tidak dapat terhubung")); ok("server mati -> ApiError status 0 dengan pesan ramah");
  console.log(`\nSEMUA ${n} PENGUJIAN LULUS`);
}
main().catch((e) => { console.error("GAGAL:", e); process.exit(1); });