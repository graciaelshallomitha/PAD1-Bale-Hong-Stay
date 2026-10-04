"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";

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

      router.push("/admin/dashboard");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Username atau password yang Anda masukkan salah.",
      );

      setPassword("");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-dvh bg-[#F8F6ED] px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex min-h-[calc(100dvh-3rem)] items-center justify-center sm:min-h-[calc(100dvh-4rem)]">
        <section className="w-full max-w-[752px] rounded-[24px] bg-white px-6 py-9 shadow-[0_4px_14px_rgba(0,0,0,0.30)] sm:px-10 sm:py-11 md:px-[64px] md:py-[56px]">
          <div className="mx-auto w-full max-w-[622px]">

            {/* Logo */}
            <div className="mb-6 flex justify-center sm:mb-7">
              <Image
                src="/images/bale-hong-logo.png"
                alt="Bale Hong Stay"
                width={150}
                height={50}
                priority
                className="h-auto w-[120px] sm:w-[140px]"
              />
            </div>

            {/* Page title */}
            <h1
              className="mb-8 text-center text-[40px] leading-[1.1] font-normal tracking-normal text-[#33463C]"
              style={{
                fontFamily: "var(--font-crimson-pro)",
              }}
            >
              Login Admin
            </h1>

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Username */}
              <div>
                <label
                  htmlFor="username"
                  className="mb-2 block text-[18px] leading-[30px] font-light text-[#222222]"
                  style={{
                    fontFamily: "var(--font-jost)",
                  }}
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
                  className="h-[58px] w-full rounded-[7px] border border-[#405247] bg-white px-4 text-[18px] leading-[30px] font-light text-[#222222] outline-none transition focus:border-[#4F7060] focus:ring-2 focus:ring-[#4F7060]/20"
                  style={{
                    fontFamily: "var(--font-jost)",
                  }}
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-[18px] leading-[30px] font-light text-[#222222]"
                  style={{
                    fontFamily: "var(--font-jost)",
                  }}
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
                  aria-describedby={error ? "login-error" : undefined}
                  className={`h-[58px] w-full rounded-[7px] bg-white px-4 text-[18px] leading-[30px] font-light text-[#222222] outline-none transition focus:ring-2 ${
                    error
                      ? "border border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border border-[#405247] focus:border-[#4F7060] focus:ring-[#4F7060]/20"
                  }`}
                  style={{
                    fontFamily: "var(--font-jost)",
                  }}
                />

                {error && (
                  <p
                    id="login-error"
                    role="alert"
                    className="mt-2 text-[16px] leading-[24px] font-light text-red-500"
                    style={{
                      fontFamily: "var(--font-jost)",
                    }}
                  >
                    * {error}
                  </p>
                )}
              </div>

              {/* Login button */}
              <button
                type="submit"
                disabled={isLoading}
                className="mt-3 h-[50px] w-full rounded-full bg-[#4F7060] px-4 text-[18px] leading-[30px] font-medium text-white transition hover:bg-[#405C4E] focus:outline-none focus:ring-2 focus:ring-[#4F7060]/30 focus:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                style={{
                  fontFamily: "var(--font-jost)",
                }}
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