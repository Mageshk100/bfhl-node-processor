// app/layout.tsx — Root layout with metadata and Tailwind dark background
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BFHL Node Processor",
  description: "REST API + frontend challenge for processing hierarchical node strings",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-950 text-gray-100 antialiased">
        {children}
      </body>
    </html>
  );
}
