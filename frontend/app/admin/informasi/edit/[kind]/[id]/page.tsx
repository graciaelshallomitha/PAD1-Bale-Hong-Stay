import { notFound } from "next/navigation";

import InfoEntryForm from "@/components/admin/informasi/InfoEntryForm";
import { isEntryKind } from "@/lib/admin/informasiForms";

export const metadata = {
  title: "Edit Informasi | Bale Hong Stay",
};

export default async function EditInfoEntryPage({
  params,
}: {
  params: Promise<{ kind: string; id: string }>;
}) {
  const { kind, id } = await params;

  if (!isEntryKind(kind)) notFound();

  return <InfoEntryForm kind={kind} id={id} />;
}