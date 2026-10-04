const DUMMY_USERNAME = "admin123";
const DUMMY_PASSWORD = "admin123";

export async function login(username: string, password: string) {
  // Simulasi request ke backend
  await new Promise((resolve) => setTimeout(resolve, 500));

  if (username !== DUMMY_USERNAME) {
    throw new Error("Username yang Anda masukkan salah.");
  }

  if (password !== DUMMY_PASSWORD) {
    throw new Error("Password yang Anda masukkan salah.");
  }

  return {
    success: true,
    user: {
      username: DUMMY_USERNAME,
      role: "admin",
    },
  };
}  

export async function logout() {
  // TODO: panggil endpoint logout Laravel saat API contract sudah ada
  await new Promise((resolve) => setTimeout(resolve, 200));
} 

export async function changePassword(oldPassword: string, newPassword: string) {
  await new Promise((resolve) => setTimeout(resolve, 500));

  if (oldPassword !== DUMMY_PASSWORD) {
    throw new Error("Password lama yang Anda masukkan salah.");
  }

  // TODO: kirim ke Laravel saat API contract tersedia.
  // Dummy ini tidak benar-benar mengubah password.
  void newPassword;

  return { success: true };
} 