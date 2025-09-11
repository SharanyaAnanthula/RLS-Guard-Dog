import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "RLS Guard Dog",
  description: "Secure and reliable Next.js app with Supabase + Tailwind",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-100 text-gray-900">
        {children}
      </body>
    </html>
  );
}
