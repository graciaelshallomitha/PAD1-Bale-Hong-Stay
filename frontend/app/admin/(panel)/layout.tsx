import type { ReactNode } from "react";

import AdminShell from "@/components/admin/layout/AdminShell";

// "(panel)" is a route group: it does NOT appear in the URL.
// Every page inside it gets the sidebar + top bar; /admin/login stays outside.
export default function AdminPanelLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
} 