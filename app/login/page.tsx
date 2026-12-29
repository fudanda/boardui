"use client";

import { LanguagePicker } from "@/components/application/app-shell/language-picker";
import { useStarterBase } from "@/components/application/app-shell/app-shell";
import { AuthCard } from "@/components/application/auth/auth-card";

/** The starter's sign-in screen, reached from the sidebar and from Log out. */
export default function LoginPage() {
  const base = useStarterBase();
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background-full px-6 py-14">
      <div className="absolute end-4 top-3"><LanguagePicker /></div>
      <AuthCard switchHref={`${base}/signup`} />
    </main>
  );
}
