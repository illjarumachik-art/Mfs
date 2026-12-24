"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { APP_NAME, LOCAL_LOGIN_EMAIL, LOCAL_LOGIN_PASSWORD } from "@/lib/constants";
import { Suspense } from "react";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState(LOCAL_LOGIN_EMAIL);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(data.error || "Не удалось войти");
      return;
    }
    router.push(params.get("next") || "/dashboard");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f3f5f8] px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center justify-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900 text-sm font-semibold text-white">
            my
          </div>
          <div className="text-lg font-semibold">{APP_NAME}</div>
        </div>
        <form onSubmit={onSubmit} className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-semibold">Вход</h1>
          <p className="mt-1 text-sm text-zinc-500">Email и пароль локальной копии магазина</p>
          <label className="mt-5 block text-sm font-medium">Email</label>
          <input
            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 outline-none focus:border-zinc-400"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="shop@email.by"
            autoComplete="username"
          />
          <label className="mt-4 block text-sm font-medium">Пароль</label>
          <input
            type="password"
            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 outline-none focus:border-zinc-400"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Пароль"
            autoComplete="current-password"
          />
          {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
          <button
            type="submit"
            disabled={loading}
            className="mt-5 w-full rounded-full bg-zinc-900 py-2.5 text-sm font-medium text-white"
          >
            {loading ? "Входим…" : "Войти →"}
          </button>
        </form>
        <p className="mt-4 text-center text-xs text-zinc-500">
          Локальный вход: {LOCAL_LOGIN_EMAIL} / {LOCAL_LOGIN_PASSWORD}
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
