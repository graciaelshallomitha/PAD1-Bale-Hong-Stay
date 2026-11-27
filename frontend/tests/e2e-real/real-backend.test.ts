/* eslint-disable @typescript-eslint/no-explicit-any */
// ============================================================================
// Uji end-to-end terhadap backend Laravel SUNGGUHAN (bukan server tiruan).
// Menjalankan modul API frontend yang asli (lib/admin/*, lib/api/*) dan memeriksa
// kontraknya: payload, respons, validasi server, dan penyimpanan di database.
//
// PERINGATAN: skrip ini MEMBUAT, MENGUBAH, dan MENGHAPUS data di database tujuan
// (kamar, galeri, FAQ, ulasan, fasilitas, dll.). Semua data buatannya dibersihkan di
// akhir dan profil brand dikembalikan ke nilai awal, tetapi JANGAN jalankan pada
// database produksi. Gunakan database uji/lokal.
//
// Pemakaian:
//   E2E_CONFIRM=yes E2E_USERNAME=admin E2E_PASSWORD=... npm run test:e2e
// Opsional: E2E_API_URL (default http://127.0.0.1:8000/api)
// ============================================================================
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const API = process.env.E2E_API_URL ?? "http://127.0.0.1:8000/api";
const USERNAME = process.env.E2E_USERNAME;
const PASSWORD = process.env.E2E_PASSWORD;

if (process.env.E2E_CONFIRM !== "yes" || !USERNAME || !PASSWORD) {
  console.error("Skrip ini menulis data ke database tujuan.\nSet E2E_CONFIRM=yes, E2E_USERNAME, dan E2E_PASSWORD (database uji saja).");
  process.exit(2);
}

process.env.NEXT_PUBLIC_API_URL = API;
const store = new Map<string, string>();
(globalThis as any).window = {
  localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) },
  location: { pathname: "/admin", assign() {} },
};

const IMG = (n: string) => new File([fs.readFileSync(path.join("public/images", n))], n, { type: "image/jpeg" });
const results: { name: string; ok: boolean; note: string }[] = [];

async function step(name: string, fn: () => Promise<string | void>) {
  try {
    const note = (await fn()) || "";
    results.push({ name, ok: true, note });
    console.log(`PASS  ${name}${note ? "  -> " + note : ""}`);
  } catch (e: any) {
    const msg = String(e?.message ?? e).split("\n")[0].slice(0, 240);
    results.push({ name, ok: false, note: msg });
    console.log(`FAIL  ${name}  -> ${msg}`);
  }
}

const rejects422 = (field?: string) => (e: any) => {
  assert.equal(e.status, 422, `status ${e.status}: ${e.message}`);
  if (field) assert.ok(e.fieldErrors?.[field] || JSON.stringify(e.fieldErrors ?? {}).includes(field), `tidak ada error untuk ${field}`);
  return true;
};

async function main() {
  const { login } = await import("@/lib/auth/auth");
  const { apiFetch } = await import("@/lib/api/client");
  const R = await import("@/lib/admin/rooms");
  const G = await import("@/lib/admin/gallery");
  const F = await import("@/lib/admin/faq");
  const REV = await import("@/lib/admin/reviews");
  const PUB = await import("@/lib/api/reviews");
  const I = await import("@/lib/admin/informasi");
  const K = await import("@/lib/admin/konten");
  const { getProfile, updateProfile } = await import("@/lib/api/profile");

  const cleanup: (() => Promise<unknown>)[] = [];
  const tag = `e2e-${Date.now().toString(36)}`;

  // ---- Auth ----------------------------------------------------------------
  await step("login lewat lib/auth/auth.ts menyimpan token", async () => {
    await login(USERNAME!, PASSWORD!);
    assert.ok(store.get("bh_admin_token"), "token tidak tersimpan");
    const me: any = await apiFetch("/admin/me", { auth: true });
    assert.equal(me.user?.username, USERNAME, "/admin/me harus mengembalikan admin yang login");
  });
  if (!store.get("bh_admin_token")) { console.error("Login gagal, uji dihentikan."); process.exit(1); }

  await step("rute admin tanpa token ditolak 401", async () => {
    for (const [m, p] of [["GET", "/admin/me"], ["POST", "/admin/kamar"], ["DELETE", "/admin/kamar/1"], ["PUT", "/admin/profil-brand"]]) {
      const res = await fetch(API + p, { method: m, headers: { Accept: "application/json" } });
      assert.equal(res.status, 401, `${m} ${p} -> ${res.status}`);
    }
  });

  const originalProfile = await getProfile();

  // ---- Kamar ---------------------------------------------------------------
  let room: any;
  await step("kamar: buat dengan 2 gambar + fasilitas (dedupe nama)", async () => {
    const draft = { ...R.createEmptyRoom(), name: `Kamar ${tag}`, bedType: "Queen", capacity: "2", pricePerDay: "250000", pricePerWeek: "1500000", pricePerMonth: "5000000",
      linkTraveloka: "https://www.traveloka.com/uji",
      facilities: [{ id: "u1", label: "AC" }, { id: "u2", label: "Kipas Angin " }, { id: "u3", label: "kipas angin" }],
      images: [{ id: "n1", url: null, file: IMG("room-1.jpg") }, { id: "n2", url: null, file: IMG("room-2.jpg") }] };
    assert.deepEqual(R.validateRoom(draft), {});
    room = await R.saveRoom(draft, null);
    cleanup.push(() => apiFetch(`/admin/kamar/${room.id}`, { method: "DELETE", auth: true }));
    assert.equal(room.images.length, 2);
    assert.equal(room.facilities.length, 2);
    return `id=${room.id}`;
  });

  await step("kamar: ubah harga, tambah 1 gambar, hapus 1 gambar lama", async () => {
    const before = room;
    room = await R.saveRoom({ ...before, pricePerDay: "275000", images: [...before.images.slice(1), { id: "n3", url: null, file: IMG("room-3.jpg") }] }, before);
    assert.equal(room.pricePerDay, "275000");
    assert.equal(room.images.length, 2);
  });

  await step("kamar: hapus gambar sampul lama", async () => {
    const before = room;
    room = await R.saveRoom({ ...before, images: before.images.slice(1).concat([{ id: "n4", url: null, file: IMG("room-1.jpg") }]) }, before);
    assert.ok(room.images.length >= 1);
  });

  await step("kamar: ganti SEMUA gambar tidak error (alur H-02)", async () => {
    const before = room;
    room = await R.saveRoom({ ...before, images: [{ id: "n5", url: null, file: IMG("room-2.jpg") }] }, before);
    assert.equal(room.images.length, 1);
  });

  await step("kamar: sampul publik bisa diunduh", async () => {
    const d = (await (await fetch(`${API}/kamar/${room.id}`)).json()).data;
    const img = await fetch(d.gambar_url);
    assert.equal(img.status, 200, `gambar_url -> HTTP ${img.status}`);
    assert.equal(d.gambar_kamar.filter((g: any) => g.is_cover).length, 1, "harus tepat satu sampul");
  });

  await step("kamar: BE menolak menghapus gambar TERAKHIR (422) dan data utuh", async () => {
    const d = (await (await fetch(`${API}/kamar/${room.id}`)).json()).data;
    assert.equal(d.gambar_kamar.length, 1);
    await assert.rejects(apiFetch(`/admin/kamar/${room.id}/gambar/${d.gambar_kamar[0].id}`, { method: "DELETE", auth: true }), rejects422());
    const after = (await (await fetch(`${API}/kamar/${room.id}`)).json()).data;
    assert.equal(after.gambar_kamar.length, 1);
    assert.equal((await fetch(after.gambar_url)).status, 200);
  });

  await step("kamar: BE menolak harga negatif, kapasitas 0, dan link javascript (422)", async () => {
    await assert.rejects(R.saveRoom({ ...room, pricePerDay: "-5000" }, room), rejects422("harga_harian"));
    await assert.rejects(R.saveRoom({ ...room, capacity: "0" }, room), rejects422("kapasitas"));
    await assert.rejects(apiFetch(`/admin/kamar/${room.id}`, { method: "PUT", auth: true, body: { link_agoda: "javascript:alert(1)" } }), rejects422("link_agoda"));
  });

  await step("kamar: hapus kamar menghapus data dan file", async () => {
    const url = (await (await fetch(`${API}/kamar/${room.id}`)).json()).data.gambar_url;
    await apiFetch(`/admin/kamar/${room.id}`, { method: "DELETE", auth: true });
    assert.equal((await fetch(`${API}/kamar/${room.id}`)).status, 404);
    assert.notEqual((await fetch(url)).status, 200, "file gambar harus ikut terhapus");
  });

  // ---- Galeri --------------------------------------------------------------
  await step("galeri: unggah ke setiap kategori, ubah kategori, hapus", async () => {
    const made: string[] = [];
    for (const category of ["room", "facility", "ambience", "visitor"] as const) {
      const item: any = await G.addGalleryImage({ file: IMG("room-1.jpg"), category });
      made.push(item.id);
      cleanup.push(() => G.deleteGalleryImage(item.id).catch(() => undefined));
    }
    assert.equal(made.length, 4);
    const moved: any = await G.updateGalleryImage(made[0], { category: "visitor", file: IMG("room-2.jpg") });
    assert.equal(moved.category, "visitor");
    for (const id of made) await G.deleteGalleryImage(id);
    const left = (await G.getGalleryImages()).filter((g: any) => made.includes(g.id));
    assert.equal(left.length, 0);
  });

  await step("galeri: BE menolak kategori di luar daftar (422)", async () => {
    const body = new FormData();
    body.append("foto", IMG("room-1.jpg"));
    body.append("kategori", "Bebas");
    await assert.rejects(apiFetch("/admin/galeri", { method: "POST", auth: true, body }), rejects422("kategori"));
  });

  // ---- FAQ -----------------------------------------------------------------
  await step("FAQ: tambah, ubah, hapus", async () => {
    const created: any = await F.addFaq({ question: `Tanya ${tag}?`, answer: "Jawab" });
    cleanup.push(() => F.deleteFaq(created.id).catch(() => undefined));
    const updated: any = await F.updateFaq(created.id, { question: `Tanya ${tag}?`, answer: "Jawab baru" });
    assert.equal(updated.answer, "Jawab baru");
    await F.deleteFaq(created.id);
    assert.equal((await F.getFaqs()).some((f: any) => f.id === created.id), false);
  });

  // ---- Ulasan --------------------------------------------------------------
  await step("ulasan: kirim publik, arsipkan oleh admin, tampil/hilang di publik", async () => {
    await PUB.submitReview({ name: `Tamu ${tag}`, isAnonymous: false, rating: 5, content: `Ulasan uji ${tag}` } as any);
    const all: any[] = await REV.getReviews();
    const mine = all.find((r) => String(r.content).includes(tag));
    assert.ok(mine, "ulasan tidak ditemukan di admin");
    cleanup.push(() => apiFetch(`/admin/ulasan/${mine.id}`, { method: "DELETE", auth: true }).catch(() => undefined));
    await REV.setReviewArchived(String(mine.id), true);
    const publicList = await PUB.getApprovedReviews(1, 100 as any).catch(() => null);
    assert.ok(!JSON.stringify(publicList).includes(tag), "ulasan terarsip masih tampil di publik");
  });

  await step("ulasan: BE menolak teks 1001 karakter (422), menerima 1000", async () => {
    await assert.rejects(PUB.submitReview({ name: "Tamu", isAnonymous: false, rating: 4, content: "x".repeat(1001) } as any), rejects422("teks"));
    await PUB.submitReview({ name: `Tamu ${tag}`, isAnonymous: false, rating: 4, content: "y".repeat(1000) } as any);
    const mine = (await REV.getReviews() as any[]).filter((r) => String(r.content).startsWith("yyyy"));
    for (const r of mine) await apiFetch(`/admin/ulasan/${r.id}`, { method: "DELETE", auth: true }).catch(() => undefined);
  });

  // ---- Kelola Informasi ----------------------------------------------------
  await step("fasilitas umum: tambah, ubah, hapus", async () => {
    const created: any = await I.facilities.add({ name: `Fasilitas ${tag}` });
    cleanup.push(() => I.facilities.remove(created.id).catch(() => undefined));
    const updated: any = await I.facilities.update(created.id, { name: `Fasilitas ${tag} v2` });
    assert.equal(updated.name, `Fasilitas ${tag} v2`);
    await I.facilities.remove(created.id);
    assert.equal((await I.facilities.list()).some((f: any) => f.id === created.id), false);
  });

  await step("peraturan: tambah, ubah, hapus", async () => {
    const created: any = await I.rules.add({ title: `Aturan ${tag}`, description: "Deskripsi" });
    cleanup.push(() => I.rules.remove(created.id).catch(() => undefined));
    const updated: any = await I.rules.update(created.id, { description: "Deskripsi baru" });
    assert.equal(updated.description, "Deskripsi baru");
    await I.rules.remove(created.id);
  });

  await step("tempat terdekat: tambah, ubah, hapus, dan BE menolak bulk tak valid", async () => {
    const created: any = await I.nearbyPlaces.add({ name: `Tempat ${tag}`, distance: "1 km" });
    cleanup.push(() => I.nearbyPlaces.remove(created.id).catch(() => undefined));
    const updated: any = await I.nearbyPlaces.update(created.id, { distance: "2 km" });
    assert.equal(updated.distance, "2 km");
    await assert.rejects(apiFetch("/admin/tempat-terdekat/bulk", { method: "PUT", auth: true, body: { places: ["bukan-objek"] } }), rejects422());
    await I.nearbyPlaces.remove(created.id);
  });

  await step("kontak: simpan link http(s), BE menolak non-URL (422)", async () => {
    const before = await I.contacts.list();
    const withUrl = before.map((c: any) => (c.id === "instagram" ? { ...c, url: "https://instagram.com/e2e.uji" } : c));
    const saved: any[] = await I.contacts.saveAll(withUrl);
    assert.equal(saved.find((c) => c.id === "instagram")?.url, "https://instagram.com/e2e.uji");
    await assert.rejects(updateProfile({ instagram: "bukan url" }), rejects422("instagram"));
    await assert.rejects(updateProfile({ tiktok: "javascript:alert(1)" }), rejects422("tiktok"));
  });

  await step("lokasi: simpan alamat dan link maps, BE menolak maps javascript (422)", async () => {
    const saved = await I.locationInfo.update({ address: `Alamat ${tag}`, mapsUrl: "https://maps.google.com/?q=e2e" });
    assert.equal(saved.address, `Alamat ${tag}`);
    await assert.rejects(I.locationInfo.update({ mapsUrl: "javascript:alert(1)" }), rejects422("maps_url"));
  });

  await step("section: ubah judul dan deskripsi", async () => {
    const list = await I.sections.list();
    assert.ok(list.length >= 1);
    const first: any = list[0];
    const updated: any = await I.sections.update(first.id, { title: `Judul ${tag}`, description: "Deskripsi uji" });
    assert.equal(updated.title, `Judul ${tag}`);
  });

  await step("konten TikTok: simpan tiga slot, kosongkan satu, BE menolak javascript (422)", async () => {
    const slots = await K.contentLinks.list();
    const next = slots.map((s: any, i: number) => ({ ...s, url: i === 2 ? "" : `https://www.tiktok.com/@balehong.stay/video/71234567890123456${i}${i}` }));
    const saved: any[] = await K.contentLinks.saveAll(next);
    assert.equal(saved[2].url, "");
    assert.ok(saved[0].url.includes("tiktok.com"));
    await assert.rejects(updateProfile({ video_1: "javascript:alert(1)" }), rejects422("video_1"));
  });

  // ---- Pembersihan ---------------------------------------------------------
  for (const fn of cleanup.reverse()) await fn().catch(() => undefined);
  if (originalProfile) {
    const original: Record<string, unknown> = { ...(originalProfile as any) };
    delete original.id;
    await updateProfile(Object.fromEntries(Object.entries(original).map(([k, v]) => [k, v ?? ""])) as any).catch((e: any) => console.log("(catatan) profil tidak dapat dipulihkan penuh:", e.message));
  } else {
    console.log("(catatan) profil brand awalnya kosong; satu baris profil bawaan dibuat oleh pengujian ini.");
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`\nRINGKASAN: ${results.length - failed.length} PASS, ${failed.length} FAIL dari ${results.length} skenario`);
  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => { console.error("FATAL", e); process.exit(2); });