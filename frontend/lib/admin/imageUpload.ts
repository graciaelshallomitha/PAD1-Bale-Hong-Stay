// Shared rules for image uploads in the admin panel.
// These checks are for UX only. Laravel MUST validate type and size again.

export const MAX_IMAGE_SIZE_MB = 10;

// SVG is excluded on purpose: it can contain scripts.
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const IMAGE_HINT = `Format JPG, PNG, atau WebP. Maksimal ${MAX_IMAGE_SIZE_MB} MB per gambar.`;

// Returns an error message, or null when the file is acceptable.
export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return "Format gambar harus JPG, PNG, atau WebP.";
  }
  if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
    return `Ukuran gambar maksimal ${MAX_IMAGE_SIZE_MB} MB.`;
  }
  return null;
}

// Reads the real pixel size of an image file (needed for the gallery layout).
// The backend should compute and store width/height itself; never trust the client.
export function readImageSize(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();

    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      reject(new Error("File tidak dapat dibaca sebagai gambar."));
      URL.revokeObjectURL(url);
    };

    img.src = url;
  });
}