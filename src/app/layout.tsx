import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Street — climb the ladder, become the Wolf",
  description:
    "OpenTrade's ranked mode. Trade mock money, duel your friends 1v1, climb your school's leaderboard, and become the Wolf of your Street.",
  openGraph: {
    title: "The Street — climb the ladder, become the Wolf",
    description: "Trade mock money. Duel your friends. Rule your campus.",
    type: "website",
  },
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%23060807'/%3E%3Ctext x='32' y='45' font-size='34' text-anchor='middle'%3E%F0%9F%90%BA%3C/text%3E%3C/svg%3E",
  },
};

export const viewport: Viewport = {
  themeColor: "#060807",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
