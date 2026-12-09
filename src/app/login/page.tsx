"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UtensilsCrossed, ArrowLeft, Lock } from "lucide-react";
import { LanguageSwitcher, useLanguage } from "@/components/LanguageProvider";

export default function LoginPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function performLogin(loginUser: string, loginPass: string) {
    setError("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUser, password: loginPass }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(t.login.signInFailed);
        setIsLoading(false);
        return;
      }

      if (data.user.role === "OWNER") {
        router.push("/owner");
      } else {
        router.push("/staff");
      }
      router.refresh();
    } catch {
      setError(t.login.networkError);
      setIsLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await performLogin(username, password);
  }

  async function handleDemoLogin(demoUser: string, demoPass: string) {
    setUsername(demoUser);
    setPassword(demoPass);
    await performLogin(demoUser, demoPass);
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAFBF9] px-4 py-8 sm:py-12">
      <div className="w-full max-w-md">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 py-2 text-sm font-medium text-[#5A6560] transition hover:text-[#163A2B]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>{t.common.backToHome}</span>
          </Link>
          <LanguageSwitcher compact />
        </div>

        <div className="rounded-2xl border border-[#E7ECE9] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#163A2B] text-white">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-semibold text-[#1D2422]">
                {t.login.title}
              </h1>
              <p className="text-xs text-[#5A6560]">{t.login.subtitle}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="username"
                className="mb-1.5 block text-sm font-medium text-[#1D2422]"
              >
                {t.login.username}
              </label>
              <input
                id="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t.login.usernamePlaceholder}
                className="min-h-[44px] w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3.5 py-2.5 text-sm text-[#1D2422] outline-none transition focus:border-[#163A2B] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-[#1D2422]"
              >
                {t.login.password}
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.login.passwordPlaceholder}
                className="min-h-[44px] w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3.5 py-2.5 text-sm text-[#1D2422] outline-none transition focus:border-[#163A2B] focus:bg-white"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#163A2B] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#1E4D39] disabled:opacity-60"
            >
              <Lock className="h-4 w-4 shrink-0" />
              <span>{isLoading ? t.login.signingIn : t.common.signIn}</span>
            </button>
          </form>

          <div className="mt-6 border-t border-[#E7ECE9] pt-5">
            <p className="mb-2.5 text-xs font-medium text-[#5A6560]">
              {t.login.demoTitle}
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleDemoLogin("staff", "staff123")}
                className="min-h-[48px] cursor-pointer rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3.5 py-2.5 text-left text-xs transition hover:border-[#163A2B] hover:bg-[#EEF4F0] disabled:opacity-60"
              >
                <span className="block font-semibold text-[#1D2422]">
                  {t.login.demoStaff}
                </span>
                <span className="text-[#5A6560]">staff / staff123</span>
              </button>
              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleDemoLogin("owner", "owner123")}
                className="min-h-[48px] cursor-pointer rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3.5 py-2.5 text-left text-xs transition hover:border-[#163A2B] hover:bg-[#EEF4F0] disabled:opacity-60"
              >
                <span className="block font-semibold text-[#1D2422]">
                  {t.login.demoOwner}
                </span>
                <span className="text-[#5A6560]">owner / owner123</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
