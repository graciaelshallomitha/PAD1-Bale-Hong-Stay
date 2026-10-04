"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import Icon from "@/components/admin/ui/Icon";
import { ADMIN_NAV } from "@/lib/admin/navigation";
import { logout } from "@/lib/auth/auth";

type AdminSidebarProps = {
  onNavigate?: () => void; // used by the mobile drawer to close itself
};

export default function AdminSidebar({ onNavigate }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.replace("/admin/login");
  }

  return (
    <div className="flex h-full flex-col bg-forest px-4 pb-6 pt-8 text-white">
      <div className="flex justify-center">
        <Image
          src="/images/bale-hong-logo-white.png"
          alt="Bale Hong Stay"
          width={150}
          height={100}
          priority
          className="h-auto w-[130px]"
        />
      </div>

      <nav aria-label="Menu admin" className="mt-8 flex-1 overflow-y-auto">
        <ul className="space-y-3">
          {ADMIN_NAV.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex h-[52px] items-center gap-3 rounded-[8px] px-5 text-[20px] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    isActive
                      ? "bg-gold font-medium text-forest"
                      : "font-light text-white hover:bg-white/10"
                  }`}
                >
                  <Icon name={item.icon} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <button
        type="button"
        onClick={handleLogout}
        aria-label="Keluar dari admin"
        className="ml-auto flex size-11 items-center justify-center rounded-lg transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <Icon name="logout" />
      </button>
    </div>
  );
} 