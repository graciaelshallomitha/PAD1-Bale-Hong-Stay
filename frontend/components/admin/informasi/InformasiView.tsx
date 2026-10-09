import ContactsTab from "@/components/admin/informasi/ContactsTab";
import FacilitiesTab from "@/components/admin/informasi/FacilitiesTab";
import LocationTab from "@/components/admin/informasi/LocationTab";
import SectionsTab from "@/components/admin/informasi/SectionsTab";
import { PageContent, PageHeader } from "@/components/admin/layout/PageHeader";
import { Pill, PillRow } from "@/components/admin/ui/Pill";
import { INFO_TABS, infoTabHref } from "@/lib/admin/informasiTabs";
import type { InfoTabKey } from "@/lib/admin/informasiTabs";

// Server component: it only decides WHICH tab to show. Each tab loads its
// own data in the browser (the dummy data lives there).
export default function InformasiView({ tab }: { tab: InfoTabKey }) {
  return (
    <>
      <PageHeader title="Kelola Informasi">
        <PillRow label="Jenis informasi">
          {INFO_TABS.map(({ key, label }) => (
            <Pill key={key} href={infoTabHref(key)} active={tab === key}>
              {label}
            </Pill>
          ))}
        </PillRow>
      </PageHeader>

      <PageContent>
        {tab === "section" && <SectionsTab />}
        {tab === "fasilitas" && <FacilitiesTab />}
        {tab === "kontak" && <ContactsTab />}
        {tab === "lokasi" && <LocationTab />}

        {/* No design yet: add the tab content here once the designer delivers it. */}
        {tab === "peraturan" && (
          <p className="text-[16px] font-light text-[#222222]">
            Peraturan Umum belum tersedia.
          </p>
        )}
      </PageContent>
    </>
  );
}