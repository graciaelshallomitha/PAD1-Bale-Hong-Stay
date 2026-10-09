import { notFound } from "next/navigation";

import InfoEntryForm from "@/components/admin/informasi/InfoEntryForm";
import { ENTRY_FORMS, isEntryKind } from "@/lib/admin/informasiForms";

export const metadata = {
  title: "Tambah Informasi | Bale Hong Stay",
};

export default async function AddInfoEntryPage({
  params,
}: {
  params: Promise<{ kind: string }>;
}) {
  const { kind } = await params;

  // Unknown kind, or a kind that cannot be added (e.g. "section"): 404.
  if (!isEntryKind(kind) || !("create" in ENTRY_FORMS[kind])) notFound();

  return <InfoEntryForm kind={kind} />;
}