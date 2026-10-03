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