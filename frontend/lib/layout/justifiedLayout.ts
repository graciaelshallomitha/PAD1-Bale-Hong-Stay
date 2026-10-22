export type Sizable = { width: number; height: number };

export type JustifiedRow<T> = {
  height: number;
  items: { item: T; width: number }[];
};

type Options = {
  containerWidth: number;
  gap: number;
  targetHeight: number;
};

const FALLBACK_RATIO = 1.5; // jika API mengirim width/height tidak valid

function ratioOf(item: Sizable): number {
  return item.width > 0 && item.height > 0 ? item.width / item.height : FALLBACK_RATIO;
}

/**
 * Intuisi: dalam satu baris, jumlah lebar + jarak = lebar kontainer.
 * Karena lebar = rasio × tinggi, maka:
 *   tinggi = (lebar kontainer − jarak) ÷ jumlah rasio
 * Gambar ditambahkan sampai tinggi turun ke target, lalu baris ditutup.
 * Baris terakhir yang belum penuh memakai tinggi target (tidak ditarik).
 */
export function buildJustifiedRows<T extends Sizable>(
  items: T[],
  { containerWidth, gap, targetHeight }: Options
): JustifiedRow<T>[] {
  if (containerWidth <= 0) return [];

  const rows: JustifiedRow<T>[] = [];
  let current: T[] = [];
  let ratioSum = 0;

  const heightFor = (count: number, sum: number) =>
    (containerWidth - gap * (count - 1)) / sum;

  function closeRow(justify: boolean) {
    const height = Math.floor(justify ? heightFor(current.length, ratioSum) : targetHeight);
    const widths = current.map((it) => Math.floor(ratioOf(it) * height));

    if (justify) {
      // sisa pembulatan diberikan ke gambar terakhir agar rata kanan persis
      const others = widths.slice(0, -1).reduce((a, b) => a + b, 0);
      widths[widths.length - 1] = containerWidth - gap * (current.length - 1) - others;
    }

    rows.push({ height, items: current.map((item, i) => ({ item, width: widths[i] })) });
    current = [];
    ratioSum = 0;
  }

  for (const item of items) {
    const ratio = ratioOf(item);

    // Jika menambah gambar ini membuat baris menjauh dari target,
    // tutup baris sekarang dan mulai baris baru dengan gambar ini.
    if (current.length > 0) {
      const without = heightFor(current.length, ratioSum);
      const withItem = heightFor(current.length + 1, ratioSum + ratio);
      if (
        withItem < targetHeight &&
        Math.abs(without - targetHeight) < Math.abs(withItem - targetHeight)
      ) {
        closeRow(true);
      }
    }

    current.push(item);
    ratioSum += ratio;

    if (heightFor(current.length, ratioSum) <= targetHeight) closeRow(true);
  }

  if (current.length > 0) closeRow(false); // baris terakhir tidak ditarik

  return rows;
} 