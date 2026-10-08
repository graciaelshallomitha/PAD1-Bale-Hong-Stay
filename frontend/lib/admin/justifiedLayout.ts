// Pure function (no React, no DOM): easy to reason about and to unit-test.
//
// "Justified rows": every row has ONE height, and each image gets a width
// proportional to its aspect ratio, so the row exactly fills the container.
// Portrait and landscape images mix freely, gaps stay equal, nothing is cropped.
//
// Idea: for a row with aspect ratios a1..an and gaps between them,
//   a1*h + a2*h + ... + an*h + gaps = containerWidth
//   =>  h = (containerWidth - gaps) / (a1 + ... + an)

export type LayoutItem = { id: string; aspect: number }; // aspect = width / height

export type LayoutRow = {
  height: number;
  items: { id: string; width: number }[];
};

export function buildJustifiedRows(
  items: LayoutItem[],
  containerWidth: number,
  targetHeight: number,
  gap: number,
): LayoutRow[] {
  const rows: LayoutRow[] = [];
  let current: LayoutItem[] = [];
  let aspectSum = 0;

  const toRow = (list: LayoutItem[], height: number): LayoutRow => ({
    height,
    items: list.map((item) => ({
      id: item.id,
      width: Math.floor(item.aspect * height),
    })),
  });

  for (const item of items) {
    current.push(item);
    aspectSum += item.aspect;

    const available = containerWidth - gap * (current.length - 1);
    const fittedHeight = available / aspectSum;

    // Once the row would be at most `targetHeight` tall, it is "full":
    // close it and let it stretch to fill the container exactly.
    if (fittedHeight <= targetHeight) {
      rows.push(toRow(current, fittedHeight));
      current = [];
      aspectSum = 0;
    }
  }

  // Last, incomplete row: keep the target height instead of stretching it
  // (otherwise 1 or 2 leftover images would become huge).
  if (current.length > 0) {
    const available = containerWidth - gap * (current.length - 1);
    rows.push(toRow(current, Math.min(targetHeight, available / aspectSum)));
  }

  return rows;
}