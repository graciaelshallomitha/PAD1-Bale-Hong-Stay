import Link from "next/link";

import Icon from "@/components/admin/ui/Icon";
import type { Faq } from "@/lib/admin/faq";

type FaqCardProps = {
  faq: Faq;
  onDelete: (faq: Faq) => void; // parent shows the confirm popup
};

const actionButton =
  "flex size-[43px] shrink-0 items-center justify-center rounded-[6px] border border-forest text-forest transition hover:bg-forest/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2";

const textBox =
  "min-h-[43px] break-words rounded-[6px] border border-forest px-4 py-[9px] text-[18px] leading-6 font-light text-[#222222]";

export default function FaqCard({ faq, onDelete }: FaqCardProps) {
  return (
    <article className="rounded-[16px] border border-forest bg-cream px-5 pt-4 pb-7 shadow-[0_2px_6px_rgba(0,0,0,0.2)]">
      <p className="mb-0.5 text-[18px] leading-6 font-medium text-[#4F7060]">Pertanyaan</p>
      {/* Plain text (React escapes it). Boxes grow with long text instead of cutting it off. */}
      <div className={textBox}>{faq.question}</div>

      <p className="mt-2 mb-0.5 text-[18px] leading-6 font-medium text-[#4F7060]">Jawaban</p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-[29px]">
        <div className={`${textBox} sm:flex-1`}>{faq.answer}</div>

        <div className="flex shrink-0 justify-end gap-[11px]">
          <Link
            href={`/admin/faq/${faq.id}/edit`}
            aria-label={`Edit FAQ: ${faq.question}`}
            title="Edit FAQ"
            className={actionButton}
          >
            <Icon name="edit" className="size-7" />
          </Link>

          <button
            type="button"
            onClick={() => onDelete(faq)}
            aria-label={`Hapus FAQ: ${faq.question}`}
            aria-haspopup="dialog"
            title="Hapus FAQ"
            className={actionButton}
          >
            <Icon name="trash" className="size-7" />
          </button>
        </div>
      </div>
    </article>
  );
}