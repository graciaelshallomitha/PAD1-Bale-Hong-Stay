import InformasiView from "@/components/admin/informasi/InformasiView";
import { isInfoTab } from "@/lib/admin/informasiTabs";

export const metadata = {
  title: "Kelola Informasi | Bale Hong Stay",
};

// In Next.js 15+ `searchParams` is a Promise, so the page is async.
// /admin/informasi?tab=kontak  ->  tab = "kontak"
export default async function AdminInformasiPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;

  return <InformasiView tab={isInfoTab(tab) ? tab : "section"} />;
}