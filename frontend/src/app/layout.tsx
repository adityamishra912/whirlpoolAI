
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Whirlpool AI",
  description: "Chat with Qwen3.5-2B",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
