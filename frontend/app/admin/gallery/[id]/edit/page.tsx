import GalleryImageForm from "@/components/admin/gallery/GalleryImageForm";

export const metadata = {
  title: "Edit Gambar | Bale Hong Stay",
};

// In Next.js 15+ `params` is a Promise, so the page must be async and await it.
export default async function EditGalleryImagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <GalleryImageForm mode="edit" imageId={id} />;
}