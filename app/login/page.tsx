"use client";

import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { ThemeSelector } from "@/components/app-theme";

export default function LoginPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const { data: session, isPending } = authClient.useSession();

  const label = isSignUp ? "Đăng ký" : "Đăng nhập";

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const name = String(formData.get("name") ?? "").trim();

    setError("");
    setPending(true);

    try {
      const result = isSignUp
        ? await authClient.signUp.email({
            name,
            email,
            password,
          })
        : await authClient.signIn.email({
            email,
            password,
          });

      if (result.error) {
        setError(
          isSignUp
            ? "Không thể đăng ký. Vui lòng kiểm tra thông tin."
            : "Email hoặc mật khẩu không chính xác.",
        );
        return;
      }

      window.location.replace("/dashboard");
    } catch {
      setError("Không thể kết nối. Vui lòng thử lại.");
    } finally {
      setPending(false);
    }
  }

  async function handleSignOut() {
    setPending(true);
    setError("");

    try {
      const result = await authClient.signOut();

      if (result.error) {
        setError("Không thể đăng xuất.");
        return;
      }

      window.location.replace("/login");
    } catch {
      setError("Không thể đăng xuất. Vui lòng thử lại.");
    } finally {
      setPending(false);
    }
  }

  async function handleGitHubSignIn() {
  setError("");
  setPending(true);

  try {
    const result = await authClient.signIn.social({
      provider: "github",
      callbackURL: "/dashboard",
    });

    if (result.error) {
      setError("Không thể đăng nhập bằng GitHub.");
    }
  } catch {
    setError("Không thể kết nối với GitHub. Vui lòng thử lại.");
  } finally {
    setPending(false);
  }
}

async function handleLinkGitHub() {
  setError("");
  setPending(true);

  try {
    const result = await authClient.linkSocial({
      provider: "github",
      callbackURL: "/login",
    });

    if (result.error) {
      setError("Không thể liên kết tài khoản GitHub.");
    }
  } catch {
    setError("Liên kết GitHub thất bại. Vui lòng thử lại.");
  } finally {
    setPending(false);
  }
}

  if (isPending) {
    return (
      <main id="main-content" tabIndex={-1} className="p-8">
        <p role="status">Đang kiểm tra phiên đăng nhập...</p>
      </main>
    );
  }

  const content = (
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-md p-6 sm:p-8">
      {!session && (
      <div className="mb-6">
        <ThemeSelector />
      </div>
    )}
      <h1 className="mb-6 text-3xl font-bold">
        Finance Planner
      </h1>

      {session ? (
        <section className="space-y-4 rounded-2xl bg-card p-6 text-card-foreground">
          <h2 className="text-xl font-semibold">
            Xin chào, {session.user.name}
          </h2>

          <p>{session.user.email}</p>

          <p role="status">
            Bạn đã đăng nhập thành công.
          </p>

          <p className="text-sm">
            <Link
              href="/dashboard"
              className="block rounded-lg bg-primary p-3 text-center text-primary-foreground"
            >
              Về Dashboard
            </Link>
          </p>

          <button
            type="button"
            onClick={handleLinkGitHub}
            disabled={pending}
            className="rounded-lg border border-input px-4 py-2"
          >
            Liên kết tài khoản GitHub
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={pending}
            className="rounded-lg border border-input px-4 py-2"
          >
            {pending ? "Đang xử lý..." : "Đăng xuất"}
          </button>
        </section>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-4 rounded-2xl bg-card p-6 text-card-foreground">
          <h2 className="text-xl font-semibold">
            {label}
          </h2>

          {isSignUp && (
            <label className="grid gap-1">
              Họ và tên
              <input
                name="name"
                autoComplete="name"
                required
                className="rounded-lg border border-input bg-background p-2 text-foreground"
              />
            </label>
          )}

          <label className="grid gap-1">
            Email
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              className="rounded-lg border border-input bg-background p-2 text-foreground"
            />
          </label>

          <label className="grid gap-1">
            Mật khẩu
            <input
              name="password"
              type="password"
              autoComplete={
                isSignUp ? "new-password" : "current-password"
              }
              minLength={isSignUp ? 8 : undefined}
              maxLength={128}
              required
              className="rounded-lg border border-input bg-background p-2 text-foreground"
            />
          </label>

          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-primary p-3 text-primary-foreground"
          >
            {pending ? "Đang xử lý..." : label}
          </button>

          <button
            type="button"
            disabled={pending}
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError("");
            }}
            className="underline"
          >
            {isSignUp
              ? "Đã có tài khoản? Đăng nhập"
              : "Chưa có tài khoản? Đăng ký"}
          </button>
                    <div className="border-t pt-4">
            <button
                type="button"
                onClick={handleGitHubSignIn}
                disabled={pending}
                className="w-full rounded-lg border border-input p-3 font-medium"
            >
                Đăng nhập với GitHub
            </button>
            </div>
        </form>
      )}

      {error && (
        <p role="alert" className="mt-4 text-status-error">
          {error}
        </p>
      )}
    </main>
  );
  return session ? <AppShell>{content}</AppShell> : content;
}