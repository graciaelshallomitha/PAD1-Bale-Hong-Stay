"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { changePassword } from "@/lib/auth/auth";

// Our own rule, NOT from the design. Laravel must enforce it again (never trust the client).
const MIN_PASSWORD_LENGTH = 8;

type PasswordFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  error?: string;
};

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  error,
}: PasswordFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-[18px] leading-[30px] font-light text-[#222222]"
      >
        {label}
      </label>

      <input
        id={id}
        name={id}
        type="password"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`h-[58px] w-full rounded-[7px] border bg-white px-4 text-[18px] leading-[30px] font-light text-[#222222] outline-none transition focus:ring-2 ${
          error
            ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
            : "border-[#405247] focus:border-[#4F7060] focus:ring-[#4F7060]/20"
        }`}
      />

      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-2 text-[16px] leading-[24px] font-light text-red-500"
        >
          * {error}
        </p>
      )}
    </div>
  );
}

export default function ChangePasswordForm() {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [oldError, setOldError] = useState("");
  const [newError, setNewError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setOldError("");
    setNewError("");
    setSuccessMessage("");

    // Client-side validation = better UX only, not security.
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setNewError(`Password baru minimal ${MIN_PASSWORD_LENGTH} karakter.`);
      return;
    }

    if (newPassword === oldPassword) {
      setNewError("Password baru tidak boleh sama dengan password lama.");
      return;
    }

    setIsLoading(true);

    try {
      await changePassword(oldPassword, newPassword);

      setOldPassword("");
      setNewPassword("");
      setSuccessMessage("Password berhasil diganti.");
    } catch (error) {
      setOldError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan. Silakan coba lagi.",
      );
      setOldPassword("");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-dvh bg-cream px-6 py-6 sm:px-8 sm:py-8"> 
      <div className="flex min-h-[calc(100dvh-3rem)] items-center justify-center sm:min-h-[calc(100dvh-4rem)]">
        <section className="w-full max-w-[752px] rounded-[24px] bg-white px-6 py-9 shadow-[0_4px_14px_rgba(0,0,0,0.30)] sm:px-10 sm:py-11 md:px-[64px] md:py-[56px]">
          <div className="mx-auto w-full max-w-[622px]">
            <h1 className="mb-6 font-heading text-[32px] leading-[1.1] font-normal tracking-normal text-forest sm:text-[40px]">
              Ganti Password
            </h1>

            <form onSubmit={handleSubmit}>
              <div className="space-y-5">
                <PasswordField
                  id="old-password"
                  label="Password lama"
                  value={oldPassword}
                  onChange={(value) => {
                    setOldPassword(value);
                    setOldError("");
                  }}
                  autoComplete="current-password"
                  error={oldError}
                />

                <PasswordField
                  id="new-password"
                  label="Password baru"
                  value={newPassword}
                  onChange={(value) => {
                    setNewPassword(value);
                    setNewError("");
                  }}
                  autoComplete="new-password"
                  error={newError}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="mt-10 h-[50px] w-full rounded-full bg-[#4F7060] px-4 text-[18px] leading-[30px] font-medium text-white transition hover:bg-[#405C4E] focus:outline-none focus:ring-2 focus:ring-[#4F7060]/30 focus:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:mt-14"
              >
                {isLoading ? "Menyimpan..." : "Ganti Password"}
              </button>

              {successMessage && (
                <p
                  role="status"
                  className="mt-4 text-center text-[16px] leading-[24px] font-light text-[#4F7060]"
                >
                  {successMessage}
                </p>
              )}
            </form>
          </div>
        </section>
      </div>
    </main>
  );
} 