"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/auth/auth";

export default function LoginForm() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setIsLoading(true);

    try {
      await login(username, password);

      // Untuk sementara dashboard belum dibuat.
      // Setelah dashboard tersedia, ini akan bekerja sebagai redirect.
      router.push("/admin/dashboard");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Username atau password salah."
      );

      // Password dikosongkan setelah login gagal
      setPassword("");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-dvh bg-[#F8F6ED] px-4 py-8 sm:px-6">
      <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center">
        <section className="w-full max-w-[752px] rounded-[24px] bg-white px-6 py-10 shadow-[0_4px_14px_rgba(0,0,0,0.35)] sm:px-10 sm:py-12 md:px-16 md:py-14">
          <div className="mx-auto w-full max-w-[622px]">

            {/* Logo */}
            <div className="mb-7 flex justify-center">
              <Image
                src="/images/bale-hong-logo.png"
                alt="Bale Hong Stay"
                width={150}
                height={50}
                priority
                className="h-auto w-[120px] sm:w-[140px]"
              />
            </div>

            {/* Heading */}
            <h1 className="mb-8 text-center font-serif text-4xl text-[#33463C] sm:text-5xl">
              Login Admin
            </h1>

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Username */}
              <div>
                <label
                  htmlFor="username"
                  className="mb-2 block text-lg text-[#222222]"
                >
                  Username
                </label>

                <input
                  id="username"
                  name="username"
                  type="text"
                  value={username}
                  onChange={(event) => {
                    setUsername(event.target.value);
                    setError("");
                  }}
                  autoComplete="username"
                  required
                  className="h-[58px] w-full rounded-[7px] border border-[#405247] bg-white px-4 text-base text-[#222222] outline-none transition focus:ring-2 focus:ring-[#4F7060] sm:text-lg"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-lg text-[#222222]"
                >
                  Password
                </label>

                <input
                  id="password"
                  name="password"
                  type="password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError("");
                  }}
                  autoComplete="current-password"
                  required
                  aria-invalid={Boolean(error)}
                  className={`h-[58px] w-full rounded-[7px] border bg-white px-4 text-base text-[#222222] outline-none transition focus:ring-2 sm:text-lg ${
                    error
                      ? "border-red-500 focus:ring-red-200"
                      : "border-[#405247] focus:ring-[#4F7060]"
                  }`}
                />

                {/* Error message */}
                {error && (
                  <p
                    className="mt-2 text-sm text-red-500"
                    role="alert"
                  >
                    * {error}
                  </p>
                )}
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="mt-3 h-[50px] w-full rounded-full bg-[#4F7060] text-base font-semibold text-white transition hover:bg-[#405C4E] focus:outline-none focus:ring-2 focus:ring-[#4F7060] focus:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:text-lg"
              >
                {isLoading ? "Logging in..." : "Log In"}
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
} 