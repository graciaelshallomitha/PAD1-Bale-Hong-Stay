"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { galleryFilters, type GalleryImage } from "@/lib/data/gallery";
import { buildJustifiedRows } from "@/lib/layout/justifiedLayout";
import { useContainerWidth } from "@/hooks/useContainerWidth";
import GalleryPagination from "./GalleryPagination";
import { isLocalImageUrl } from "@/lib/api/assets";

const PAGE_SIZE = 12;

/** Tinggi target baris mengikuti lebar layar: foto tetap besar di desktop, tidak sesak di HP */
function targetHeightFor(width: number) {
  if (width < 640) return 170;
  if (width < 1024) return 230;
  return 300;
}

function gapFor(width: number) {
  return width < 640 ? 12 : 20;
}

type Props = { images: GalleryImage[] };

export default function GalleryBrowser({ images }: Props) {
  const [filter, setFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [gridRef, gridWidth] = useContainerWidth<HTMLDivElement>();

  const filtered = useMemo(
    () => (filter === "all" ? images : images.filter((img) => img.category === filter)),
    [images, filter]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page]
  );

  const gap = gapFor(gridWidth);
  const rows = useMemo(
    () =>
      buildJustifiedRows(visible, {
        containerWidth: gridWidth,
        gap,
        targetHeight: targetHeightFor(gridWidth),
      }),
    [visible, gridWidth, gap]
  );

  function handleFilter(value: string) {
    setFilter(value);
    setPage(1); // reset agar tidak berada di halaman yang tidak ada
  }

  function handlePage(next: number) {
    setPage(next);
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      {/* Filter */}
      <div
        className="mt-10 flex flex-wrap justify-center gap-3 md:mt-[60px] md:gap-5"
        role="group"
        aria-label="Filter galeri"
      >
        {galleryFilters.map(({ label, value }) => {
          const active = filter === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => handleFilter(value)}
              aria-pressed={active}
              className={`h-[38px] w-[136px] rounded-[35px] border-2 border-brand text-[18px] font-light transition-shadow hover:shadow-md ${
                active ? "bg-brand text-white" : "bg-transparent text-brand"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Grid: wrapper ini yang diukur, jadi harus selalu ada di DOM */}
      <div ref={gridRef} className="mt-8 w-full scroll-mt-24">
        {filtered.length === 0 ? (
          <p className="py-20 text-center text-[18px] font-light text-brand">
            Belum ada foto pada kategori ini.
          </p>
        ) : (
          <div className="flex flex-col" style={{ gap }}>
            {rows.map((row, rowIndex) => (
              <div key={rowIndex} className="flex" style={{ gap, height: row.height }}>
                {row.items.map(({ item, width }) => (
                  <figure
                    key={item.id}
                    className="relative shrink-0 overflow-hidden rounded-[20px] bg-[#d9d9d9]"
                    style={{ width, height: row.height }}
                  >
                    {item.src && (
                      <Image
                        src={item.src}
                        unoptimized={isLocalImageUrl(item.src)}
                        alt={item.alt}
                        fill
                        sizes={`${width}px`}
                        className="object-cover"
                      />
                    )}
                  </figure>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      {filtered.length > 0 && (
        <GalleryPagination page={page} totalPages={totalPages} onChange={handlePage} />
      )}
    </>
  );
} 