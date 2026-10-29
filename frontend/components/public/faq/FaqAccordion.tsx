"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Faq } from "@/lib/data/public";

type FaqAccordionProps = {
  items: Faq[];
};

export default function FaqAccordion({ items }: FaqAccordionProps) {
  // Simpan id item yang terbuka (bukan boolean per item) -> otomatis hanya 1 terbuka
  const [openId, setOpenId] = useState<Faq["id"] | null>(items[0]?.id ?? null);
  const baseId = useId(); // id unik untuk menghubungkan tombol <-> panel (aksesibilitas)

  const toggle = (id: Faq["id"]) => {
    setOpenId((current) => (current === id ? null : id));
  };

  if (items.length === 0) {
    return (
      <p className="py-10 text-center font-body text-[18px] font-light text-brand">
        Belum ada pertanyaan yang tersedia.
      </p>
    );
  }

  return (
    <div>
      {items.map((item) => {
        const isOpen = openId === item.id;
        const buttonId = `${baseId}-button-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;

        return (
          <div key={item.id} className="border-b border-forest/80">  
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="flex w-full items-center justify-between gap-4 py-6 text-left md:py-8"
              >
                <span className="font-heading text-[22px] font-normal text-forest md:text-[30px]"> 
                  {item.question}
                </span>
                <ChevronDown
                  strokeWidth={1.25}
                  className={`h-7 w-7 shrink-0 text-forest transition-transform duration-300 md:h-9 md:w-9 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
            </h3>

            {/* Trik animasi tinggi: grid-rows 0fr -> 1fr (tanpa hitung tinggi lewat JS) */}
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="min-h-0 overflow-hidden">
                <p className="whitespace-pre-line pb-8 pr-10 font-body text-[16px] font-light leading-[30px] text-forest md:pr-24 md:text-[20px]">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
} 