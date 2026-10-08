"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import Icon from "@/components/admin/ui/Icon";
import { GALLERY_CATEGORIES } from "@/lib/admin/gallery";
import type { GalleryImage } from "@/lib/admin/gallery";
import { buildJustifiedRows } from "@/lib/admin/justifiedLayout";

const GAP = 16; // the same gap between ALL images, horizontally and vertically
const TARGET_ROW_HEIGHT = 207; // from the design (landscape tile 341 x 207)
const FALLBACK_ASPECT = 1.5;

type GalleryGridProps = {
  images: GalleryImage[];
  onDelete: (image: GalleryImage) => void; // parent shows the confirm popup
};

const actionButton =
  "flex size-[43px] items-center justify-center rounded-[6px] border border-forest bg-cream/90 text-forest transition hover:bg-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2";

export default function GalleryGrid({ images, onDelete }: GalleryGridProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  // The layout depends on the container's pixel width, so we measure it
  // (and re-measure whenever it changes, e.g. when the window is resized).
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      setContainerWidth(Math.floor(entry.contentRect.width));
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  const imagesById = useMemo(
    () => new Map(images.map((image) => [image.id, image])),
    [images],
  );

  const rows = useMemo(() => {
    if (containerWidth <= 0) return [];

    return buildJustifiedRows(
      images.map((image) => ({
        id: image.id,
        aspect: image.height > 0 ? image.width / image.height : FALLBACK_ASPECT,
      })),
      containerWidth,
      TARGET_ROW_HEIGHT,
      GAP,
    );
  }, [images, containerWidth]);

  return (
    <div
      ref={containerRef}
      className="flex w-full max-w-[1057px] flex-col"
      style={{ gap: GAP }}
    >
      {rows.map((row) => (
        <div key={row.items[0].id} className="flex" style={{ gap: GAP, height: row.height }}>
          {row.items.map(({ id, width }) => {
            const image = imagesById.get(id);
            if (!image) return null;

            const label =
              GALLERY_CATEGORIES.find((c) => c.value === image.category)?.label ?? "Gambar";
            // Very narrow tiles (portrait on a phone): stack the two buttons.
            const isCompact = width < 170;

            return (
              <div
                key={id}
                className="relative shrink-0 overflow-hidden rounded-[18px] bg-[#DADADA] shadow-[0_2px_6px_rgba(0,0,0,0.25)]"
                style={{ width, height: row.height }}
              >
                {image.url && (
                  <Image
                    src={image.url}
                    alt={`Gambar galeri: ${label}`}
                    fill
                    unoptimized
                    sizes={`${Math.round(width)}px`}
                    className="object-cover"
                  />
                )}

                <div
                  className={`absolute right-4 bottom-4 flex gap-3 ${isCompact ? "flex-col" : ""}`}
                >
                  <Link
                    href={`/admin/gallery/${image.id}/edit`}
                    aria-label={`Edit gambar (${label})`}
                    className={actionButton}
                  >
                    <Icon name="edit" className="size-7" /> 
                  </Link>

                  <button
                    type="button"
                    onClick={() => onDelete(image)}
                    aria-label={`Hapus gambar (${label})`}
                    aria-haspopup="dialog"
                    className={actionButton}
                  >
                    <Icon name="trash" className="size-7" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}