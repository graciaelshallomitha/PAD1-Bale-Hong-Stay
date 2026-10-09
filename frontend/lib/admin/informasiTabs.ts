// The tabs of "Kelola Informasi". Shared by the page, the tab bar and the
// forms (so a form can send the admin back to the tab it came from).

export const INFO_TABS = [
  { key: "section", label: "Section Website" },
  { key: "fasilitas", label: "Fasilitas Umum" },
  { key: "peraturan", label: "Peraturan Umum" },
  { key: "kontak", label: "Kontak" },
  { key: "lokasi", label: "Lokasi" },
] as const;

export type InfoTabKey = (typeof INFO_TABS)[number]["key"];

export function isInfoTab(value: string | undefined): value is InfoTabKey {
  return INFO_TABS.some((tab) => tab.key === value);
}

// The selected tab lives in the URL, so it survives a refresh and the admin
// returns to the SAME tab after saving a form.
export function infoTabHref(key: InfoTabKey) {
  return `/admin/informasi?tab=${key}`;
}