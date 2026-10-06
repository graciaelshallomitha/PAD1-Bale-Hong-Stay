import Link from "next/link";

import { PageContent, PageHeader } from "@/components/admin/layout/PageHeader";
import Icon from "@/components/admin/ui/Icon";
import { ADMIN_NAV, CHANGE_PASSWORD_ITEM } from "@/lib/admin/navigation";

export const metadata = {
  title: "Dashboard Admin | Bale Hong Stay",
};

export default function AdminDashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard Admin" />

      <PageContent>
        <section className="max-w-[458px]">
          <h2 className="font-heading text-[32px] leading-[1.2] text-forest sm:text-[40px]">
            Selamat Datang <em className="text-gold-text">Admin!</em>
          </h2>

          <p className="mt-4 text-[18px] font-light leading-[1.4] text-[#222222] sm:text-[20px]">
            Kelola dan perbarui informasi Website Bale Hong dengan mudah
            melalui dashboard ini.
          </p>

          <ul className="mt-6 space-y-4">
            {ADMIN_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex h-[52px] w-full items-center gap-3 rounded-[8px] bg-forest px-4 text-[20px] font-light text-white transition hover:bg-[#2A3A32] focus:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2"
                >
                  <Icon name={item.icon} />
                  {item.label}
                </Link>
              </li>
            ))}

            <li>
              <Link
                href={CHANGE_PASSWORD_ITEM.href}
                className="flex h-[52px] w-full items-center gap-3 rounded-[8px] border border-forest bg-transparent px-4 text-[20px] font-medium text-forest transition hover:bg-forest/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2"
              >
                <Icon name={CHANGE_PASSWORD_ITEM.icon} />
                {CHANGE_PASSWORD_ITEM.label}
              </Link>
            </li>
          </ul>
        </section>
      </PageContent>
    </>
  );
} 