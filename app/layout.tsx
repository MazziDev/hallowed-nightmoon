import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Providers from "./providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Hallowed Nightmoon — The Lunar Experience",
  description:
    "A cinematic, emotional, and educational exploration of the Moon featuring an interactive 3D sphere, poetic storytelling, and conversations with the Nightmoon persona.",
  keywords: [
    "moon",
    "react three fiber",
    "lunar experience",
    "vercel",
    "nightmoon",
    "cloudinary",
  "groq",
  ],
  openGraph: {
    title: "Hallowed Nightmoon — The Lunar Experience",
    description:
      "Orbit the Moon in photoreal 3D, uncover myths and missions, and commune with Nightmoon, your lunar guide.",
    type: "website",
  },
  metadataBase: new URL("https://hallowed-nightmoon.vercel.app"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-night-void text-lunar-100 antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
