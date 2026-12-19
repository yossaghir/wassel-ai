import type { Metadata, Viewport } from "next";
import "./globals.css";
import { WasselProvider } from "@/components/providers/WasselProvider";

export const metadata: Metadata = {
  title: "WASSEL AI — ONE ASSISTANT. YOUR ENTIRE LIFE.",
  description:
    "Personal life operating system: personal AI assistant, family & pet organizer, finances, health reminders, calendar, and offline-first smart action center.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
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
