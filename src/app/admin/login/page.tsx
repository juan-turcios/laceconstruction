import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Admin - LACE Construction", robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-light px-4">
      <div className="w-full max-w-sm rounded-lg bg-white p-8 shadow-card">
        <Image src="/images/brand/logo.png" alt="LACE Construction" width={140} height={95} className="mx-auto h-auto w-[140px]" />
        <h1 className="mt-4 text-center font-inter text-xl font-semibold text-heading">Panel de administración</h1>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
