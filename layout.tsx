import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Local VCF — Community Contact Directory",
  description:
    "Local VCF lets your community add themselves to a shared contact directory and export it as a VCF.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col text-gray-900">
        <div className="flex-1">{children}</div>
        <footer className="border-t border-gray-200 py-6 text-center text-sm text-gray-500">
          Local VCF — created by{" "}
          <span className="font-semibold text-brand-700">Symoh</span>
        </footer>
      </body>
    </html>
  );
}
