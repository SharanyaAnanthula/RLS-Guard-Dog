"use client";

import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-6">
      <h1 className="text-4xl font-bold mb-6">🚀 Welcome to RLS Guard Dog</h1>
      <p className="text-lg text-gray-600 mb-4">
        A secure Next.js + Supabase + Tailwind starter.
      </p>
      <Link
        href="/dashboard"
        className="px-6 py-3 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition"
      >
        Go to Dashboard
      </Link>
    </main>
  );
}
