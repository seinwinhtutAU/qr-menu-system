"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UtensilsCrossed, ArrowLeft, Lock } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed");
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
      setError("Network error. Please try again.");
      setIsLoading(false);
    }
  }

  function fillDemo(user: string, pass: string) {
    setUsername(user);
    setPassword(pass);
    setError("");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAFBF9] px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#5A6560] transition hover:text-[#163A2B]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>

        <div className="rounded-2xl border border-[#E7ECE9] bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#163A2B] text-white">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-semibold text-[#1D2422]">
                Team Sign In
              </h1>
              <p className="text-xs text-[#5A6560]">
                Access Staff Workbench or Owner Console
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="username"
                className="mb-1.5 block text-sm font-medium text-[#1D2422]"
              >
                Username
              </label>
              <input
                id="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3.5 py-2.5 text-sm text-[#1D2422] outline-none transition focus:border-[#163A2B] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-[#1D2422]"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3.5 py-2.5 text-sm text-[#1D2422] outline-none transition focus:border-[#163A2B] focus:bg-white"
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
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#163A2B] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#1E4D39] disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              <span>{isLoading ? "Signing in..." : "Sign In"}</span>
            </button>
          </form>

          <div className="mt-6 border-t border-[#E7ECE9] pt-5">
            <p className="mb-2.5 text-xs font-medium text-[#5A6560]">
              Quick fill demo credentials:
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => fillDemo("staff", "staff123")}
                className="rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-left text-xs transition hover:border-[#163A2B]"
              >
                <span className="block font-semibold text-[#1D2422]">Staff</span>
                <span className="text-[#5A6560]">staff / staff123</span>
              </button>
              <button
                type="button"
                onClick={() => fillDemo("owner", "owner123")}
                className="rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-left text-xs transition hover:border-[#163A2B]"
              >
                <span className="block font-semibold text-[#1D2422]">Owner</span>
                <span className="text-[#5A6560]">owner / owner123</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
