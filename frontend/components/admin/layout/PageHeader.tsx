import type { ReactNode } from "react";

// Every admin page renders its own header (title + optional extras such as
// filter buttons), because the header height differs per page in the design.
export function PageHeader({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="flex min-h-[72px] flex-col justify-center gap-3 border-b-2 border-[#BDBDBD] bg-cream px-6 py-4 sm:px-8 lg:px-[60px]">
      <h1 className="font-heading text-[28px] leading-tight text-gold-text italic sm:text-[36px]">
        {title}
      </h1>
      {children}
    </header>
  );
}

// Single place for the content spacing (px-6 / sm:px-8 / lg:px-[60px]).
export function PageContent({ children }: { children: ReactNode }) {
  return <div className="px-6 py-8 sm:px-8 lg:px-[60px]">{children}</div>;
} 