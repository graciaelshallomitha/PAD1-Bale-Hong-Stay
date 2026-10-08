import FaqForm from "@/components/admin/faq/FaqForm";

export const metadata = {
  title: "Edit FAQ | Bale Hong Stay",
};

// In Next.js 15+ `params` is a Promise, so the page must be async and await it.
export default async function EditFaqPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <FaqForm mode="edit" faqId={id} />;
}