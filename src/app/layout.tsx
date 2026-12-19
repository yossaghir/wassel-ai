import type { Metadata, Viewport } from "next";
import "./globals.css";
import { WasselProvider } from "@/components/providers/WasselProvider";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  title: "WASSEL AI — ONE ASSISTANT. YOUR ENTIRE LIFE.",
  description:
    "Personal life operating system: personal AI assistant, family & pet organizer, finances, health reminders, calendar, and offline-first smart action center.",
  manifest: `${basePath}/manifest.webmanifest`,
  icons: {
    icon: `${basePath}/icon.svg`,
    apple: `${basePath}/icon.svg`,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "WASSEL AI",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#090F14",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased selection:bg-[#103C32] selection:text-white">
        <WasselProvider>{children}</WasselProvider>
      </body>
    </html>
  );
}
